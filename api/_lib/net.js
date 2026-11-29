// Network helpers shared by the scanner: URL validation, SSRF-safe HTTP fetching and
// HTML-to-text conversion. Every connection is checked against private and reserved
// address ranges at connect time, including after redirects.

import http from "node:http";
import https from "node:https";
import dns from "node:dns";
import net from "node:net";
import zlib from "node:zlib";

export const MAX_BYTES = 2_000_000;
export const TIMEOUT_MS = Number(process.env.DPDP_REQUEST_TIMEOUT_MS) || 60_000;
export const MAX_REDIRECTS = 5;
export const USER_AGENT =
  "Mozilla/5.0 (compatible; PleadlawDPDPCheck/2.0; +https://pleadlaw.vercel.app/dpdp-check)";

export function isPublicIp(ip) {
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

const blocked = () => Object.assign(new Error("BLOCKED_ADDRESS"), { code: "BLOCKED_ADDRESS" });

// Validates the address at connect time, so a DNS answer cannot change between
// the check and the connection (DNS rebinding).
function safeLookup(hostname, options, callback) {
  dns.lookup(hostname, { ...options, all: true }, (error, addresses) => {
    if (error) return callback(error);
    const list = Array.isArray(addresses) ? addresses : [{ address: addresses, family: options.family || 4 }];
    if (!list.length || list.some((a) => !isPublicIp(a.address))) return callback(blocked());
    if (options.all) return callback(null, list);
    return callback(null, list[0].address, list[0].family);
  });
}

// Resolves a hostname and confirms every address is public. Used by the browser,
// which cannot use safeLookup.
export async function hostIsPublic(hostname) {
  const host = hostname.replace(/^\[|\]$/g, "");
  if (net.isIP(host)) return isPublicIp(host);
  if (/^(localhost|.*\.localhost|.*\.local|.*\.internal)$/i.test(host)) return false;
  try {
    const addresses = await dns.promises.lookup(host, { all: true });
    return addresses.length > 0 && addresses.every((a) => isPublicIp(a.address));
  } catch {
    return false;
  }
}

export function normaliseUrl(input) {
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

export function requestOnce(url, { method = "GET", timeout = TIMEOUT_MS } = {}) {
  return new Promise((resolve, reject) => {
    const lib = url.protocol === "https:" ? https : http;
    const req = lib.request(
      url,
      {
        method,
        lookup: safeLookup,
        timeout,
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.5",
          "Accept-Encoding": "gzip, deflate, br",
          "Accept-Language": "en-IN,en;q=0.9",
        },
      },
      (res) => {
        const status = res.statusCode || 0;
        if (status >= 300 && status < 400 && res.headers.location) {
          res.resume();
          return resolve({ redirect: res.headers.location, status, headers: res.headers });
        }
        const encoding = String(res.headers["content-encoding"] || "").toLowerCase();
        let stream = res;
        if (encoding === "gzip") stream = res.pipe(zlib.createGunzip());
        else if (encoding === "deflate") stream = res.pipe(zlib.createInflate());
        else if (encoding === "br") stream = res.pipe(zlib.createBrotliDecompress());

        const chunks = [];
        let size = 0;
        let done = false;
        const finish = (truncated) => {
          if (done) return;
          done = true;
          resolve({ status, headers: res.headers, body: Buffer.concat(chunks).toString("utf8"), truncated });
        };
        stream.on("data", (chunk) => {
          size += chunk.length;
          if (size > MAX_BYTES) {
            stream.destroy();
            req.destroy();
            return finish(true);
          }
          chunks.push(chunk);
        });
        stream.on("end", () => finish(false));
        stream.on("error", (e) => (done ? null : reject(e)));
      }
    );
    req.on("timeout", () => req.destroy(Object.assign(new Error("TIMEOUT"), { code: "TIMEOUT" })));
    req.on("error", reject);
    req.end();
  });
}

// Follows redirects, re-validating each hop. Returns the redirect chain as evidence.
export async function safeFetch(startUrl, options) {
  let url = startUrl;
  const chain = [];
  for (let i = 0; i <= MAX_REDIRECTS; i += 1) {
    const result = await requestOnce(url, options);
    if (!result.redirect) return { ...result, finalUrl: url.toString(), chain };
    chain.push({ url: url.toString(), status: result.status, location: result.redirect });
    const next = normaliseUrl(new URL(result.redirect, url).toString());
    if (!next) throw blocked();
    url = next;
  }
  throw Object.assign(new Error("TOO_MANY_REDIRECTS"), { code: "TOO_MANY_REDIRECTS" });
}

const ENTITIES = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'" };

export function htmlToText(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(nbsp|amp|lt|gt|quot|apos|#39);/g, (_, e) => ENTITIES[e])
    .replace(/\s+/g, " ")
    .trim();
}

export function titleOf(html) {
  return htmlToText((String(html || "").match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "");
}

export const sameSite = (a, b) => a.replace(/^www\./, "") === b.replace(/^www\./, "");
