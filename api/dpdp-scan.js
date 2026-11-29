import crypto from "node:crypto";
import { createRequire } from "node:module";
import { sendJson, getRequestData, isSameOrigin, withinRateLimit } from "./_lib/http.js";
import { normaliseUrl, safeFetch, requestOnce, htmlToText, titleOf, TIMEOUT_MS } from "./_lib/net.js";
import { openBrowser } from "./_lib/browser.js";
import { crawlSite } from "./_lib/crawl.js";
import { runChecks, SCANNER_VERSION, DPDP_COMMENCEMENT, DPDP_PENALTIES, DPDP_SOURCES, SEVERITY_WEIGHT } from "./_lib/dpdp-checks.js";

const trackerDb = createRequire(import.meta.url)("./_data/trackers.json");

// Total time for one scan. Kept below the function's maxDuration in vercel.json.
const TOTAL_BUDGET_MS = Number(process.env.DPDP_TOTAL_BUDGET_MS) || 240_000;

const LEGAL_LINK = /privacy|cookie|terms|conditions|grievance|contact|sign ?up|register|log ?in|sign ?in|data (request|rights)|policies|legal/i;

// Hrefs of links whose text names a legal, contact or account page.
function legalLinks(html) {
  return [...String(html || "").matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)]
    .filter((m) => LEGAL_LINK.test(htmlToText(m[2])))
    .map((m) => m[1].replace(/&amp;/g, "&"));
}

function reportId(url, at) {
  const hash = crypto.createHash("sha256").update(`${url}|${at.toISOString()}`).digest("hex").slice(0, 6).toUpperCase();
  return `PL-DPDP-${at.toISOString().slice(0, 10).replace(/-/g, "")}-${hash}`;
}

async function checkHttpRedirect(url) {
  if (url.protocol !== "https:") return null;
  const httpUrl = new URL(url.toString());
  httpUrl.protocol = "http:";
  try {
    const res = await requestOnce(httpUrl, { timeout: 20_000 });
    const location = res.redirect ? new URL(res.redirect, httpUrl).toString() : "";
    return { url: httpUrl.toString(), status: res.status, location, redirects: /^https:/i.test(location) };
  } catch (error) {
    return { url: httpUrl.toString(), status: 0, location: error?.code || "", redirects: false };
  }
}

async function checkSecurityTxt(origin) {
  const target = `${origin}/.well-known/security.txt`;
  try {
    const res = await safeFetch(normaliseUrl(target), { timeout: 20_000 });
    return { url: target, status: res.status, found: res.status === 200 && /contact:/i.test(res.body) };
  } catch {
    return { url: target, status: 0, found: false };
  }
}

function fetchErrorMessage(error) {
  const code = error?.code || error?.message;
  if (code === "BLOCKED_ADDRESS") return "That address points to a private or reserved network and cannot be scanned.";
  if (code === "ENOTFOUND") return "We could not find that website. Check the address and try again.";
  if (code === "TIMEOUT") return "The website took too long to respond.";
  console.error("[dpdp-scan] fetch failed:", typeof code === "string" ? code : "unknown");
  return "We could not load that website.";
}

// A scan can take a minute or more. Some networks, proxies and VPNs drop a connection
// that is silent for that long, so the response starts at once and a space is sent every
// few seconds. JSON allows leading whitespace, so the client parses the final body as usual.
// Because the status is already 200, errors after this point are sent as { error } bodies.
function startKeepAlive(res) {
  res.status(200);
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Accel-Buffering", "no");
  res.write(" ");
  const timer = setInterval(() => {
    if (!res.writableEnded) res.write(" ");
  }, 5000);
  return (body) => {
    clearInterval(timer);
    if (!res.writableEnded) res.end(JSON.stringify(body));
  };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { error: "Only POST requests are accepted." });
  }
  if (!isSameOrigin(req)) return sendJson(res, 403, { error: "Request origin is not allowed." });
  if (!(await withinRateLimit(req, "dpdp-scan", 10, 3600))) {
    return sendJson(res, 429, { error: "Scan limit reached. Please try again in an hour." });
  }

  const data = getRequestData(req);
  const url = normaliseUrl(data?.url);
  if (!url) return sendJson(res, 400, { error: "Enter a valid public website address, for example example.in." });

  const startedAt = new Date();
  const deadline = Date.now() + TOTAL_BUDGET_MS;
  const finish = startKeepAlive(res);

  let plain;
  try {
    plain = await safeFetch(url);
  } catch (error) {
    return finish({ error: fetchErrorMessage(error) });
  }
  if (plain.status >= 400) return finish({ error: `The website returned HTTP ${plain.status}, so it could not be scanned.` });
  if (!/html/i.test(String(plain.headers["content-type"] || ""))) return finish({ error: "That address did not return a web page." });

  const finalUrl = new URL(plain.finalUrl);
  const browser = await openBrowser();
  let browserError = "";
  try {
    // The browser capture, the crawl and the side checks run at the same time.
    // The crawl starts from the server HTML when it has enough links; sites built in
    // JavaScript are crawled from the rendered page once the capture finishes.
    const serverHome = { url: plain.finalUrl, html: plain.body, text: htmlToText(plain.body) };
    const serverLinks = (plain.body.match(/<a\b[^>]*href=/gi) || []).length;
    const capturePromise = browser
      ? browser.captureHome(plain.finalUrl).catch((error) => {
          browserError = error instanceof Error ? error.message.slice(0, 160) : "unknown";
          return null;
        })
      : Promise.resolve(null);
    const earlyCrawl = serverLinks >= 10 || !browser ? crawlSite(serverHome, browser, deadline - 15_000).catch(() => null) : null;
    const [capture, httpRedirect, securityTxt] = await Promise.all([capturePromise, checkHttpRedirect(finalUrl), checkSecurityTxt(finalUrl.origin)]);

    const mode = capture ? "browser" : "http";
    const setCookie = plain.headers["set-cookie"];
    const home = {
      url: plain.finalUrl,
      headers: plain.headers,
      html: capture?.html || plain.body,
      text: capture?.text || htmlToText(plain.body),
      title: titleOf(capture?.html || plain.body),
      redirectChain: plain.chain,
      setCookies: Array.isArray(setCookie) ? setCookie : setCookie ? [setCookie] : [],
    };
    // If the rendered page shows legal or contact links that the server HTML did not have
    // (footers built by JavaScript), crawl again from the rendered page.
    let crawl = earlyCrawl ? await earlyCrawl : null;
    if (!crawl || (capture && legalLinks(capture.html).some((l) => !legalLinks(plain.body).includes(l)))) {
      crawl = await crawlSite(home, capture ? browser : null, deadline - 15_000);
    }

    const result = runChecks({ home, browser: capture, pages: crawl.pages, crawl, httpRedirect, securityTxt, trackerDb, mode, scannedAt: startedAt });
    const pagesFound = Object.entries(crawl.pages).filter(([, p]) => p).map(([kind, p]) => ({ kind, url: p.url, foundVia: p.foundVia, rendered: p.rendered }));

    return finish({
      reportId: reportId(plain.finalUrl, startedAt),
      scannerVersion: SCANNER_VERSION,
      url: plain.finalUrl,
      scannedAt: startedAt.toISOString(),
      durationMs: Date.now() - startedAt.getTime(),
      mode,
      privacyNoticeUrl: result.privacyNotice.url,
      privacyNoticeLabel: result.privacyNotice.label,
      pagesFound,
      pagesChecked: crawl.log.map((l) => ({ url: l.url, status: l.status, source: l.source, accepted: l.accepted || [], result: l.result || "" })),
      ...result,
      method: {
        summary:
          mode === "browser"
            ? "The homepage was loaded several times in a headless Chromium browser, each in a clean private session, with no clicks or consent given. All network requests, cookies (first and third party), localStorage and sessionStorage were recorded, and any visible consent banner was inspected. Legal and contact pages were then located and analysed."
            : "A headless browser was not available for this scan, so pages were fetched as plain HTML. Scripts did not run, so trackers, cookies and banners added by JavaScript may be missing.",
        steps: [
          `Fetched ${plain.finalUrl} over HTTP(S) to record response headers, the redirect chain and cookies set by the server.`,
          mode === "browser"
            ? `Loaded the homepage in Chromium ${capture.passes} time(s), each in a fresh private session with no clicks or consent, scrolling slowly so lazy-loaded tags fire; recorded ${capture.requests.length} requests and ${capture.cookies.length} unique cookies across the visits.`
            : `Browser rendering unavailable${browserError ? ` (${browserError})` : ""}; analysed the server HTML only.`,
          `Collected ${crawl.candidatesConsidered} candidate links from ${crawl.homeLinkCount} homepage links (${crawl.footerLinkCount} in the footer), ${crawl.sitemapUrlCount} sitemap URLs and common legal-page paths.`,
          `Fetched ${crawl.log.length} candidate pages and confirmed page types by their content (privacy notice, cookie policy, terms, grievance/contact, sign-up, children, rights request).`,
          `Matched every third-party request against ${Object.keys(trackerDb.trackers).length} tracker domains (DuckDuckGo Tracker Radar plus Pleadlaw additions), including CNAME-cloaked subdomains.`,
          "Ran the DPDP Act, 2023 and DPDP Rules, 2025 checks, plus related CERT-In, E-Commerce and Intermediary Rules checks.",
          "Tested plain-HTTP redirection and /.well-known/security.txt.",
        ],
        scoring: `Each verified check has a severity weight (Critical ${SEVERITY_WEIGHT.critical}, High ${SEVERITY_WEIGHT.high}, Medium ${SEVERITY_WEIGHT.medium}, Low ${SEVERITY_WEIGHT.low}). Score = weight of passed checks ÷ weight of all verified checks. Items that cannot be verified from outside ('Needs your input') and notes are excluded. Risk level: Critical if any critical gap; High if two or more high gaps or score below 50; Medium if one high gap or score below 75; otherwise Low.`,
        limits: [
          "Only publicly visible pages were examined. Internal systems, contracts, consent records and processes cannot be seen.",
          "Text checks use pattern matching and may miss wording that is phrased unusually.",
          "Pages behind login, CAPTCHAs or bot protection could not be analysed.",
          `Each request had a ${Math.round(TIMEOUT_MS / 1000)}-second timeout and the scan a ${Math.round(TOTAL_BUDGET_MS / 1000)}-second budget.`,
        ],
        trackerData: trackerDb.attribution,
        trackerDataDate: trackerDb.generatedAt,
      },
      commencement: DPDP_COMMENCEMENT,
      penalties: DPDP_PENALTIES,
      sources: DPDP_SOURCES,
    });
  } catch (error) {
    console.error("[dpdp-scan] scan failed:", error instanceof Error ? error.message : "unknown");
    return finish({ error: "The scan failed unexpectedly. Please try again." });
  } finally {
    if (browser) await browser.close();
  }
}
