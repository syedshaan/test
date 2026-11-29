// Headless-browser capture of a page on first load, before any interaction:
// network requests, cookies (first and third party, including those set by scripts),
// localStorage / sessionStorage, the rendered HTML and any visible consent banner.
//
// Runs on Vercel with @sparticuz/chromium. Locally, set CHROME_PATH to a Chrome or
// Edge executable. Every request the page makes is checked against private and
// reserved address ranges and aborted if it points at one.

import { hostIsPublic, USER_AGENT } from "./net.js";

// Extra wait after the network goes quiet, for tags that fire on a timer.
const SETTLE_MS = Number(process.env.DPDP_BROWSER_SETTLE_MS) || 2500;
// Separate clean visits to the homepage. Some trackers (data brokers, ad tags) load late,
// only on scroll, or only on some visits, so results from all passes are combined.
const PASSES = Math.max(1, Number(process.env.DPDP_BROWSER_PASSES) || 2);
const NAV_TIMEOUT_MS = Number(process.env.DPDP_BROWSER_TIMEOUT_MS) || 60_000;

async function launch() {
  const puppeteer = (await import("puppeteer-core")).default;
  if (process.env.CHROME_PATH) {
    return puppeteer.launch({
      executablePath: process.env.CHROME_PATH,
      headless: true,
      timeout: 90_000,
      args: ["--no-sandbox", "--disable-dev-shm-usage", ...(process.env.DPDP_IGNORE_TLS ? ["--ignore-certificate-errors"] : [])],
    });
  }
  const chromium = (await import("@sparticuz/chromium")).default;
  return puppeteer.launch({
    executablePath: await chromium.executablePath(),
    args: chromium.args,
    headless: true,
    timeout: 90_000,
    defaultViewport: { width: 1366, height: 900 },
  });
}

// Caches the public-address decision per host for the life of one scan.
function makeGuard() {
  const cache = new Map();
  return (url) => {
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      return Promise.resolve(false);
    }
    if (parsed.protocol === "data:" || parsed.protocol === "blob:" || parsed.protocol === "about:") return Promise.resolve(true);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return Promise.resolve(false);
    if (!cache.has(parsed.hostname)) cache.set(parsed.hostname, hostIsPublic(parsed.hostname));
    return cache.get(parsed.hostname);
  };
}

async function preparePage(target, guard, { lightweight = false } = {}) {
  const page = await target.newPage();
  await page.setUserAgent(USER_AGENT.replace("compatible; ", "Windows NT 10.0; Win64; x64; ") + " Chrome/130 Safari/537.36");
  await page.setViewport({ width: 1366, height: 900 });
  await page.setRequestInterception(true);
  const blockedRequests = [];
  page.on("request", async (request) => {
    if (request.isInterceptResolutionHandled()) return;
    const allowed = await guard(request.url());
    if (!allowed) {
      blockedRequests.push(request.url());
      return request.abort("blockedbyclient");
    }
    if (lightweight && ["image", "media", "font"].includes(request.resourceType())) return request.abort();
    return request.continue();
  });
  return { page, blockedRequests };
}

// Finds a visible cookie / consent banner and the choices it offers.
function detectBanner() {
  const visible = (el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return s.display !== "none" && s.visibility !== "hidden" && Number(s.opacity) > 0 && r.width > 0 && r.height > 0;
  };
  const textOf = (el) => (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim();
  const bannerWords = /cookie|consent|we use (cookies|technologies)|your privacy|tracking technologies/i;
  const candidates = [...document.querySelectorAll("div, section, aside, dialog, form, footer")]
    .filter((el) => visible(el) && bannerWords.test(textOf(el)) && textOf(el).length < 3000)
    .filter((el) => el.querySelector("button, a, [role=button], input[type=button], input[type=submit]"));
  // Prefer the smallest container that still holds the buttons.
  candidates.sort((a, b) => textOf(a).length - textOf(b).length);
  const banner = candidates[0];
  if (!banner) return { found: false };
  const buttons = [...banner.querySelectorAll("button, a, [role=button], input[type=button], input[type=submit]")]
    .filter(visible)
    .map((b) => textOf(b) || b.value || "")
    .filter(Boolean)
    .slice(0, 12);
  const has = (re) => buttons.some((b) => re.test(b));
  return {
    found: true,
    text: textOf(banner).slice(0, 400),
    buttons,
    accept: has(/accept|agree|allow|got it|ok\b|okay|i understand/i),
    reject: has(/reject|decline|deny|refuse|necessary only|only (necessary|essential)|disagree/i),
    settings: has(/settings|preferences|customi[sz]e|manage|options|choices/i),
  };
}

function readStorage() {
  const dump = (store) => {
    const out = [];
    try {
      for (let i = 0; i < store.length; i += 1) {
        const key = store.key(i);
        out.push({ key, size: (store.getItem(key) || "").length });
      }
    } catch {
      // storage blocked
    }
    return out;
  };
  return { localStorage: dump(window.localStorage), sessionStorage: dump(window.sessionStorage) };
}

// Scrolls down in steps without clicking, so lazy-loaded tags fire. Scrolling is not
// consent, so anything that loads is still "before consent".
async function slowScroll(page) {
  await page.evaluate(async () => {
    // Eight quick steps down the page are enough to trigger lazy-loaded tags.
    const max = Math.min(document.body?.scrollHeight || 0, 20000);
    for (let i = 1; i <= 8; i += 1) {
      window.scrollTo(0, (max * i) / 8);
      await new Promise((r) => setTimeout(r, 200));
    }
    window.scrollTo(0, 0);
  }).catch(() => {});
}

async function capturePass(browser, guard, url, pass) {
  const context = await browser.createBrowserContext();
  try {
    const { page, blockedRequests } = await preparePage(context, guard);
    const requests = [];
    const start = Date.now();
    page.on("request", (r) => requests.push({ url: r.url(), type: r.resourceType(), method: r.method(), t: Date.now() - start, pass }));
    page.on("response", (res) => {
      const entry = requests.find((r) => r.url === res.url() && r.status === undefined);
      if (entry) entry.status = res.status();
    });
    const cdp = await page.createCDPSession();
    await cdp.send("Network.enable");

    const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: NAV_TIMEOUT_MS });
    try {
      await page.waitForNetworkIdle({ idleTime: 1000, timeout: 8000 });
    } catch {
      // busy pages never go idle; carry on after the cap
    }
    // The banner is read before scrolling, as a first-time visitor would see it.
    const banner = await page.evaluate(detectBanner).catch(() => ({ found: false }));
    await slowScroll(page);
    try {
      await page.waitForNetworkIdle({ idleTime: 1000, timeout: 5000 });
    } catch {
      // continue
    }
    await new Promise((r) => setTimeout(r, SETTLE_MS));

    const { cookies } = await cdp.send("Network.getAllCookies");
    const [html, storage, finalUrl, text] = await Promise.all([
      page.content(),
      page.evaluate(readStorage).catch(() => ({ localStorage: [], sessionStorage: [] })),
      page.url(),
      page.evaluate(() => document.body?.innerText || "").catch(() => ""),
    ]);
    await page.close();
    return {
      finalUrl,
      status: response?.status() || 0,
      headers: response?.headers() || {},
      html,
      text: text.replace(/\s+/g, " ").trim(),
      requests,
      blockedRequests,
      cookies,
      storage,
      banner,
      loadMs: Date.now() - start,
    };
  } finally {
    await context.close().catch(() => {});
  }
}

async function captureHome(browser, guard, url) {
  // Visits run at the same time in separate private sessions.
  const settled = await Promise.allSettled(Array.from({ length: PASSES }, (_, i) => capturePass(browser, guard, url, i + 1)));
  const passes = settled.filter((r) => r.status === "fulfilled").map((r) => r.value);
  if (!passes.length) throw settled[0].reason || new Error("No browser pass completed");
  const first = passes[0];

  const cookieMap = new Map();
  for (const p of passes) {
    for (const c of p.cookies) {
      const key = `${c.name}|${c.domain}|${c.path}`;
      const prev = cookieMap.get(key);
      cookieMap.set(key, { ...c, seenIn: [...(prev?.seenIn || []), p.requests[0]?.pass || 1] });
    }
  }
  const storageKeys = (kind) => {
    const map = new Map();
    for (const p of passes) for (const s of p.storage[kind]) map.set(s.key, s);
    return [...map.values()];
  };

  return {
    finalUrl: first.finalUrl,
    status: first.status,
    headers: first.headers,
    html: passes.reduce((a, p) => (p.html.length > a.length ? p.html : a), ""),
    text: passes.reduce((a, p) => (p.text.length > a.length ? p.text : a), ""),
    requests: passes.flatMap((p) => p.requests),
    blockedRequests: passes.flatMap((p) => p.blockedRequests),
    passes: passes.length,
    cookies: [...cookieMap.values()].map((c) => ({
      name: c.name,
      domain: c.domain,
      path: c.path,
      expires: c.expires > 0 ? new Date(c.expires * 1000).toISOString() : "session",
      secure: c.secure,
      httpOnly: c.httpOnly,
      sameSite: c.sameSite || "",
      seenIn: [...new Set(c.seenIn)],
    })),
    storage: { localStorage: storageKeys("localStorage"), sessionStorage: storageKeys("sessionStorage") },
    banner: passes.find((p) => p.banner.found)?.banner || first.banner,
    loadMs: passes.reduce((a, p) => a + p.loadMs, 0),
  };
}

async function renderPage(browser, guard, url) {
  const { page } = await preparePage(browser, guard, { lightweight: true });
  try {
    const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: NAV_TIMEOUT_MS });
    try {
      await page.waitForNetworkIdle({ idleTime: 700, timeout: 5000 });
    } catch {
      // continue with what has rendered
    }
    const html = await page.content();
    const text = await page.evaluate(() => document.body?.innerText || "").catch(() => "");
    return { url: page.url(), status: response?.status() || 0, html, text: text.replace(/\s+/g, " ").trim() };
  } finally {
    await page.close();
  }
}

/**
 * Opens a browser session. Returns null if Chromium is unavailable, so the caller
 * can fall back to plain HTTP. Call close() when done.
 */
export async function openBrowser() {
  if (process.env.DPDP_DISABLE_BROWSER) return null;
  let browser;
  try {
    browser = await launch();
  } catch (error) {
    console.error("[dpdp-scan] browser launch failed:", error instanceof Error ? error.message : "unknown");
    return null;
  }
  const guard = makeGuard();
  return {
    captureHome: (url) => captureHome(browser, guard, url),
    renderPage: (url) => renderPage(browser, guard, url),
    close: () => browser.close().catch(() => {}),
  };
}
