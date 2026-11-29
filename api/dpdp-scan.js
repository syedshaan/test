import http from "node:http";
import https from "node:https";
import dns from "node:dns";
import net from "node:net";
import zlib from "node:zlib";
import { sendJson, getRequestData, isSameOrigin, withinRateLimit } from "./_lib/http.js";
import { runChecks, DPDP_COMMENCEMENT, DPDP_PENALTIES, DPDP_SOURCES } from "./_lib/dpdp-checks.js";

const MAX_BYTES = 1_500_000;
const TIMEOUT_MS = 60_000;
const MAX_REDIRECTS = 4;
const PAGE_SEARCH_BUDGET_MS = 120_000;
const USER_AGENT = "PleadlawDPDPCheck/1.0 (+https://pleadlaw.vercel.app/dpdp-check)";

// ---------- SSRF protection ----------

function isPublicIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    if (a === 0 || a === 10 || a === 127) return false;
    if (a === 100 && b >= 64 && b <= 127) return false; // carrier-grade NAT
    if (a === 169 && b === 254) return false; // link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 192 && b === 168) return false;
    if (a === 192 && b === 0) return false;
    if (a === 198 && (b === 18 || b === 19)) return false;
    if (a >= 224) return false; // multicast and reserved
    return true;
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (lower === "::" || lower === "::1") return false;
    const mapped = lower.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isPublicIp(mapped[1]);
    if (/^(fc|fd)/.test(lower)) return false; // unique local
    if (/^fe[89ab]/.test(lower)) return false; // link-local
    if (/^ff/.test(lower)) return false; // multicast
    return true;
  }
  return false;
}

// Validates the address at connect time, so a DNS answer cannot change between
// the check and the connection (DNS rebinding).
function safeLookup(hostname, options, callback) {
  dns.lookup(hostname, { ...options, all: true }, (error, addresses) => {
    if (error) return callback(error);
    const list = Array.isArray(addresses) ? addresses : [{ address: addresses, family: options.family || 4 }];
    const bad = list.find((a) => !isPublicIp(a.address));
    if (!list.length || bad) {
      const err = new Error("BLOCKED_ADDRESS");
      err.code = "BLOCKED_ADDRESS";
      return callback(err);
    }
    if (options.all) return callback(null, list);
    return callback(null, list[0].address, list[0].family);
  });
}

function normaliseUrl(input) {
  let raw = String(input || "").trim();
  if (!raw || raw.length > 2048) return null;
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
  let url;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (url.username || url.password) return null;
  if (url.port && !["80", "443"].includes(url.port)) return null;
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (net.isIP(host) && !isPublicIp(host)) return null;
  if (/^(localhost|.*\.localhost|.*\.local|.*\.internal)$/i.test(host)) return null;
  if (!net.isIP(host) && !host.includes(".")) return null;
  url.hash = "";
  return url;
}

function requestOnce(url) {
  return new Promise((resolve, reject) => {
    const lib = url.protocol === "https:" ? https : http;
    const req = lib.request(
      url,
      {
        method: "GET",
        lookup: safeLookup,
        timeout: TIMEOUT_MS,
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5",
          "Accept-Encoding": "gzip, deflate, br",
          "Accept-Language": "en-IN,en;q=0.9",
        },
      },
      (res) => {
        const status = res.statusCode || 0;
        if (status >= 300 && status < 400 && res.headers.location) {
          res.resume();
          return resolve({ redirect: res.headers.location, status });
        }
        const encoding = String(res.headers["content-encoding"] || "").toLowerCase();
        let stream = res;
        if (encoding === "gzip") stream = res.pipe(zlib.createGunzip());
        else if (encoding === "deflate") stream = res.pipe(zlib.createInflate());
        else if (encoding === "br") stream = res.pipe(zlib.createBrotliDecompress());

        const chunks = [];
        let size = 0;
        stream.on("data", (chunk) => {
          size += chunk.length;
          if (size > MAX_BYTES) {
            stream.destroy();
            req.destroy();
            return resolve({ status, headers: res.headers, body: Buffer.concat(chunks).toString("utf8"), truncated: true });
          }
          chunks.push(chunk);
        });
        stream.on("end", () => resolve({ status, headers: res.headers, body: Buffer.concat(chunks).toString("utf8") }));
        stream.on("error", reject);
      }
    );
    req.on("timeout", () => req.destroy(new Error("TIMEOUT")));
    req.on("error", reject);
    req.end();
  });
}

async function safeFetch(startUrl) {
  let url = startUrl;
  for (let i = 0; i <= MAX_REDIRECTS; i += 1) {
    const result = await requestOnce(url);
    if (!result.redirect) return { ...result, finalUrl: url.toString() };
    const next = normaliseUrl(new URL(result.redirect, url).toString());
    if (!next) throw Object.assign(new Error("BLOCKED_ADDRESS"), { code: "BLOCKED_ADDRESS" });
    url = next;
  }
  throw new Error("TOO_MANY_REDIRECTS");
}

// ---------- HTML helpers ----------

function htmlToText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

const PAGE_KINDS = [
  {
    kind: "privacy",
    label: /^\s*(privacy|privacy (policy|notice|statement|centre|center)|data (protection|privacy) (policy|notice)|your privacy( choices)?)\s*$/i,
    href: /\/(privacy|privacy-?(policy|notice|statement|centre|center)|data-?(protection|privacy)(-?(policy|notice))?)(\.(html?|php|aspx))?\/?$/i,
    paths: ["/privacy-policy", "/privacy", "/privacy-notice", "/privacypolicy", "/pages/privacypolicy", "/pages/privacy-policy", "/policies/privacy-policy", "/legal/privacy-policy", "/legal/privacy"],
  },
  {
    kind: "terms",
    label: /^\s*(terms( of (use|service))?|terms\s*(&|and)\s*conditions|t\s*&\s*c|user agreement)\s*$/i,
    href: /\/(terms|tos|terms-?of-?(use|service)|terms-?(and|&)-?conditions|user-?agreement)(\.html?)?\/?$/i,
    paths: ["/terms", "/terms-of-use", "/terms-and-conditions"],
  },
  {
    kind: "cookie",
    label: /cookie (policy|notice|statement|settings|preferences)/i,
    href: /\/cookies?-?(policy|notice|statement)(\.html?)?\/?$/i,
    paths: ["/cookie-policy", "/cookies-policy", "/policies/cookie-policy"],
  },
  {
    kind: "contact",
    label: /^\s*(contact( us)?|grievance( redressal| officer)?|customer (care|support)|help ?(centre|center))\s*$/i,
    href: /\/(contact(-?us)?|grievance[\w-]*|support|help(-?cent(re|er))?)(\.html?)?\/?$/i,
    paths: ["/contact", "/contact-us", "/grievance"],
  },
  {
    kind: "signup",
    label: /^\s*(sign ?up|register|create (an )?account|join( now)?)\s*$/i,
    href: /\/(sign-?up|register|join|create-?account)(\.html?)?\/?$/i,
    paths: ["/signup", "/register"],
  },
  {
    kind: "login",
    label: /^\s*(log ?in|sign ?in|my account)\s*$/i,
    href: /\/(log-?in|sign-?in|account\/login)(\.html?)?\/?$/i,
    paths: ["/login"],
  },
];

function pageLinks(html, baseUrl) {
  const base = new URL(baseUrl);
  const links = [];
  for (const match of html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    try {
      const u = new URL(match[1], baseUrl);
      if ((u.protocol === "http:" || u.protocol === "https:") && u.hostname.replace(/^www\./, "") === base.hostname.replace(/^www\./, "")) {
        links.push({ url: u.toString(), href: match[1], label: htmlToText(match[2]) });
      }
    } catch {
      // ignore malformed href
    }
  }
  return links;
}

async function fetchHtml(candidate) {
  const url = normaliseUrl(candidate);
  if (!url) return null;
  try {
    const res = await safeFetch(url);
    const type = String(res.headers["content-type"] || "");
    if (res.status !== 200 || !/html|text\/plain/i.test(type)) return null;
    return { url: res.finalUrl, html: res.body, text: htmlToText(res.body).slice(0, 200_000), headers: res.headers };
  } catch {
    return null;
  }
}

// A page counts as the privacy notice only if its title, main heading or opening text
// names it as one, so an article that merely mentions privacy is not used.
function looksLikePrivacyNotice(page) {
  const title = (page.html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "";
  const h1 = htmlToText((page.html.match(/<h1[\s\S]*?<\/h1>/i) || [])[0] || "");
  const opening = page.text.slice(0, 1500);
  const named = /privacy (policy|notice|statement|centre|center)|data (protection|privacy) (policy|notice)|privacy\s*$/i;
  return (named.test(title) || named.test(h1) || named.test(opening)) && /personal (data|information)|information (we|that we) collect/i.test(page.text);
}

// Finds a page of the given kind: links on the homepage first, then common paths.
async function findPage(def, links, origin, deadline) {
  const linked = links
    .filter((l) => def.href.test(new URL(l.url).pathname) || def.label.test(l.label))
    .map((l) => l.url);
  const tried = new Set();
  const candidates = [...linked.slice(0, 2).map((u) => ({ u, viaHomeLink: true })), ...def.paths.map((p) => ({ u: new URL(p, origin).toString(), viaHomeLink: false }))];
  for (const { u, viaHomeLink } of candidates) {
    if (Date.now() > deadline || tried.has(u)) continue;
    tried.add(u);
    const page = await fetchHtml(u);
    if (!page || page.text.length < 200) continue;
    if (def.kind === "privacy" && !looksLikePrivacyNotice(page)) continue;
    return { kind: def.kind, viaHomeLink, ...page };
  }
  return null;
}

async function checkHttpRedirect(url) {
  if (url.protocol !== "https:") return null;
  const httpUrl = new URL(url.toString());
  httpUrl.protocol = "http:";
  try {
    const res = await requestOnce(httpUrl);
    return Boolean(res.redirect && /^https:/i.test(new URL(res.redirect, httpUrl).toString()));
  } catch {
    return null;
  }
}

async function checkSecurityTxt(origin) {
  const url = normaliseUrl(new URL("/.well-known/security.txt", origin).toString());
  try {
    const res = await safeFetch(url);
    return res.status === 200 && /contact:/i.test(res.body);
  } catch {
    return false;
  }
}

// ---------- handler ----------

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { error: "Only POST requests are accepted." });
  }
  if (!isSameOrigin(req)) {
    return sendJson(res, 403, { error: "Request origin is not allowed." });
  }
  if (!(await withinRateLimit(req, "dpdp-scan", 10, 3600))) {
    return sendJson(res, 429, { error: "Scan limit reached. Please try again in an hour." });
  }

  const data = getRequestData(req);
  const url = normaliseUrl(data?.url);
  if (!url) {
    return sendJson(res, 400, { error: "Enter a valid public website address, for example example.in." });
  }

  let page;
  try {
    page = await safeFetch(url);
  } catch (error) {
    const code = error?.code || error?.message;
    if (code === "BLOCKED_ADDRESS") {
      return sendJson(res, 400, { error: "That address points to a private or reserved network and cannot be scanned." });
    }
    if (code === "ENOTFOUND") {
      return sendJson(res, 400, { error: "We could not find that website. Check the address and try again." });
    }
    if (code === "TIMEOUT") {
      return sendJson(res, 504, { error: "The website took too long to respond." });
    }
    console.error("[dpdp-scan] fetch failed:", typeof code === "string" ? code : "unknown");
    return sendJson(res, 502, { error: "We could not load that website." });
  }

  if (page.status >= 400) {
    return sendJson(res, 502, { error: `The website returned HTTP ${page.status}, so it could not be scanned.` });
  }
  const type = String(page.headers["content-type"] || "");
  if (!/html/i.test(type)) {
    return sendJson(res, 400, { error: "That address did not return a web page." });
  }

  const deadline = Date.now() + PAGE_SEARCH_BUDGET_MS;
  const origin = new URL(page.finalUrl).origin;
  const links = pageLinks(page.body, page.finalUrl);
  const [found, httpRedirectsToHttps, securityTxt] = await Promise.all([
    Promise.all(PAGE_KINDS.map((def) => findPage(def, links, origin, deadline))),
    checkHttpRedirect(new URL(page.finalUrl)),
    checkSecurityTxt(origin),
  ]);
  const privacy = found.find((p) => p?.kind === "privacy") || null;
  const pages = found.filter((p) => p && p.kind !== "privacy");
  const setCookie = page.headers["set-cookie"];

  const result = runChecks({
    home: {
      url: page.finalUrl,
      html: page.body,
      text: htmlToText(page.body),
      headers: page.headers,
      setCookies: Array.isArray(setCookie) ? setCookie : setCookie ? [setCookie] : [],
    },
    privacy,
    pages,
    httpRedirectsToHttps,
    securityTxt,
  });

  return sendJson(res, 200, {
    url: page.finalUrl,
    scannedAt: new Date().toISOString(),
    privacyNoticeUrl: privacy?.url || null,
    ...result,
    commencement: DPDP_COMMENCEMENT,
    penalties: DPDP_PENALTIES,
    sources: DPDP_SOURCES,
  });
}
