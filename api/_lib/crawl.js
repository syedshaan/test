// Finds the site's legal and contact pages. Candidates come from header / footer links,
// all in-page links, robots.txt sitemaps and common paths. Each candidate is ranked per
// page type, fetched (plain HTTP, rendered in the browser when the HTML is too thin)
// and accepted only if its content confirms the type. Every URL tried is recorded.

import { normaliseUrl, safeFetch, htmlToText, titleOf } from "./net.js";

const MAX_PAGES = Number(process.env.DPDP_MAX_PAGES) || 25;
const MAX_SITEMAP_URLS = 3000;
const CONCURRENCY = 6;
// Legal pages and sitemaps get shorter timeouts than the homepage so one slow page
// cannot hold up the scan.
const PAGE_TIMEOUT_MS = 25_000;
const SITEMAP_TIMEOUT_MS = 20_000;

export const PAGE_TYPES = [
  {
    kind: "privacy",
    label: "Privacy notice",
    link: /privacy|data[- ]?protection|personal[- ]?data/i,
    strongLink: /^(privacy|privacy (policy|notice|statement|centre|center)|data (protection|privacy) (policy|notice)|your privacy( choices)?)$/i,
    path: /(^|\/)(privacy|privacy-?(policy|notice|statement|centre|center)|data-?(protection|privacy)(-?(policy|notice))?)(\.(html?|php|aspx))?\/?$/i,
    paths: ["/privacy-policy", "/privacy", "/privacy-notice", "/privacypolicy", "/pages/privacypolicy", "/legal/privacy-policy", "/policies/privacy-policy", "/policies", "/legal"],
    // Combined "Policies" or "Legal" pages often hold the privacy notice.
    weakLink: /^(policies|legal|legal (information|notices?)|privacy (&|and) terms)$/i,
    confirm: (p) =>
      /privacy (policy|notice|statement)|data (protection|privacy) (policy|notice)|privacy\s*$/i.test(`${p.title} ${p.h1} ${p.text.slice(0, 1500)}`) &&
      /personal (data|information)|information (we|that we) collect/i.test(p.text),
    // A combined legal page that contains a privacy section. Accepted, but marked so the
    // "standalone notice" check can flag it.
    confirmCombined: (p) => /privacy (notice|policy)/i.test(p.text) && /personal (data|information)|your (data|details)/i.test(p.text),
  },
  {
    kind: "cookie",
    label: "Cookie policy",
    link: /cookie/i,
    strongLink: /^cookie (policy|notice|statement)$/i,
    path: /(^|\/)cookies?-?(policy|notice|statement)(\.html?)?\/?$/i,
    paths: ["/cookie-policy", "/cookies-policy", "/cookies"],
    confirm: (p) => /cookie/i.test(`${p.title} ${p.h1}`) && /cookie (policy|notice|statement)|we use cookies|types of cookies/i.test(p.text),
  },
  {
    kind: "terms",
    label: "Terms of use",
    link: /terms|conditions|user agreement/i,
    strongLink: /^(terms( of (use|service))?|terms\s*(&|and)\s*conditions|t\s*&\s*c|user agreement)$/i,
    path: /(^|\/)(terms|tos|terms-?of-?(use|service)|terms-?(and|&)-?conditions|user-?agreement)(\.html?)?\/?$/i,
    paths: ["/terms", "/terms-of-use", "/terms-and-conditions"],
    weakLink: /^(policies|legal|legal (information|notices?)|privacy (&|and) terms)$/i,
    confirm: (p) => /terms|conditions|agreement/i.test(`${p.title} ${p.h1}`),
    confirmCombined: (p) => /terms of (use|service)|terms (&|and) conditions/i.test(p.text),
  },
  {
    kind: "grievance",
    label: "Grievance / contact page",
    link: /grievance|contact|support|help|customer care/i,
    strongLink: /^(contact( us)?|grievance( redressal| officer)?|customer (care|support)|help ?(centre|center))$/i,
    path: /(^|\/)(contact(-?us)?|grievance[\w-]*|support|help(-?cent(re|er))?|customer-?care)(\.html?)?\/?$/i,
    paths: ["/contact", "/contact-us", "/grievance", "/grievance-redressal"],
    confirm: (p) =>
      /contact|grievance|support|help|customer care/i.test(`${p.title} ${p.h1}`) &&
      /@[a-z0-9-]+\.|\+?\d[\d\s-]{8,}|<form|grievance officer/i.test(`${p.text} ${p.html.slice(0, 200_000)}`),
  },
  {
    kind: "signup",
    label: "Sign-up / login page",
    link: /sign ?up|register|create (an )?account|log ?in|sign ?in/i,
    strongLink: /^(sign ?up|register|create (an )?account|join( now)?|log ?in|sign ?in)$/i,
    path: /(^|\/)(sign-?up|register|join|create-?account|log-?in|sign-?in|account\/login)(\.html?)?\/?$/i,
    paths: ["/signup", "/register", "/login"],
    confirm: (p) => /<input[^>]+(type=["']?(email|tel|password)|name=["'][^"']*(email|phone|mobile)[^"']*["'])/i.test(p.html),
  },
  {
    kind: "children",
    label: "Children / parental page",
    link: /children|kids|parent|minor/i,
    strongLink: /^(children'?s privacy|parents?|for parents|kids'? privacy)$/i,
    path: /(^|\/)(child(ren)?s?-?privacy|kids-?privacy|parents?)(\.html?)?\/?$/i,
    paths: [],
    confirm: (p) =>
      /child|kid|parent|minor/i.test(`${p.title} ${p.h1}`) &&
      /(parent(al)?|guardian)('s)? consent|children'?s (privacy|data|personal)|personal data of (a )?child/i.test(p.text),
  },
  {
    kind: "rights",
    label: "Data request / rights page",
    link: /data (request|rights)|your (privacy )?rights|delete (my )?(account|data)|privacy request|data subject/i,
    strongLink: /^(data (request|rights)|privacy (request|rights)|your (privacy )?rights|delete (my )?(account|data))$/i,
    path: /(^|\/)(data-?(request|rights)|privacy-?(request|rights)|dsar|delete-?(account|data))(\.html?)?\/?$/i,
    paths: [],
    confirm: (p) => /request|rights|delete|erase/i.test(`${p.title} ${p.h1}`) && /personal (data|information)|privacy/i.test(p.text),
  },
];

// "shop.example.co.in" and "www.example.co.in" share the site "example.co.in".
export function siteOf(host) {
  const parts = host.toLowerCase().replace(/^www\./, "").split(".");
  const n = /^(co|org|net|gov|ac|edu|com|nic|res|gen|firm|ind)$/.test(parts[parts.length - 2] || "") && parts.length > 2 ? 3 : 2;
  return parts.slice(-n).join(".");
}

// Links to another domain are followed only when clearly labelled as a legal page.
const EXTERNAL_LEGAL = /^(privacy|privacy (policy|notice|statement)|cookie (policy|notice)|terms( of (use|service))?|terms\s*(&|and)\s*conditions|grievance( redressal| officer)?)$/i;

function extractLinks(html, baseUrl) {
  const out = [];
  const regions = [
    ["header", /<header[\s\S]*?<\/header>|<nav[\s\S]*?<\/nav>/gi],
    ["footer", /<footer[\s\S]*?<\/footer>/gi],
  ];
  const regionOf = new Map();
  for (const [name, re] of regions) for (const m of html.matchAll(re)) regionOf.set(m.index, [m.index + m[0].length, name]);
  const base = new URL(baseUrl);
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    let url;
    try {
      url = new URL(m[1].replace(/&amp;/g, "&"), baseUrl);
    } catch {
      continue;
    }
    if (!/^https?:$/.test(url.protocol)) continue;
    const text = htmlToText(m[2]).slice(0, 120);
    const external = siteOf(url.hostname) !== siteOf(base.hostname);
    if (external && !EXTERNAL_LEGAL.test(text.trim())) continue;
    url.hash = "";
    let region = "body";
    for (const [start, [end, name]] of regionOf) if (m.index >= start && m.index < end) region = name;
    out.push({ url: url.toString(), text, region, external, source: `${region} link${external ? " (other domain)" : ""}` });
  }
  return out;
}

async function sitemapUrls(origin, log) {
  const urls = [];
  const sitemaps = new Set([`${origin}/sitemap.xml`]);
  try {
    const robots = await safeFetch(normaliseUrl(`${origin}/robots.txt`), { timeout: SITEMAP_TIMEOUT_MS });
    log.push({ url: `${origin}/robots.txt`, status: robots.status, result: robots.status === 200 ? "read" : "not available" });
    if (robots.status === 200) for (const m of robots.body.matchAll(/^\s*sitemap:\s*(\S+)/gim)) sitemaps.add(m[1]);
  } catch {
    log.push({ url: `${origin}/robots.txt`, status: 0, result: "failed" });
  }
  const queue = [...sitemaps].slice(0, 5);
  const seen = new Set();
  const readOne = async (sm) => {
    const url = normaliseUrl(sm);
    if (!url) return [];
    try {
      const res = await safeFetch(url, { timeout: SITEMAP_TIMEOUT_MS });
      log.push({ url: sm, status: res.status, result: res.status === 200 ? "sitemap read" : "not available" });
      if (res.status !== 200) return [];
      const locs = [...res.body.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1].replace(/&amp;/g, "&"));
      if (/<sitemapindex/i.test(res.body)) {
        // Prefer child sitemaps that look like pages / legal / static content.
        locs.sort((a, b) => Number(/page|legal|static|policy|misc|main/i.test(b)) - Number(/page|legal|static|policy|misc|main/i.test(a)));
        queue.push(...locs.slice(0, 6));
        return [];
      }
      return locs;
    } catch {
      log.push({ url: sm, status: 0, result: "failed" });
      return [];
    }
  };
  // Sitemaps are read four at a time.
  while (queue.length && urls.length < MAX_SITEMAP_URLS && seen.size < 12) {
    const batch = queue.splice(0, 4).filter((sm) => !seen.has(sm));
    batch.forEach((sm) => seen.add(sm));
    for (const locs of await Promise.all(batch.map(readOne))) urls.push(...locs);
  }
  const site = siteOf(new URL(origin).hostname);
  return urls.filter((u) => {
    try {
      return siteOf(new URL(u).hostname) === site;
    } catch {
      return false;
    }
  }).slice(0, MAX_SITEMAP_URLS);
}

function rank(type, candidate) {
  let score = 0;
  const path = (() => {
    try {
      return new URL(candidate.url).pathname;
    } catch {
      return "";
    }
  })();
  if (type.strongLink.test(candidate.text.trim())) score += 6;
  else if (type.weakLink?.test(candidate.text.trim())) score += 4;
  else if (type.link.test(candidate.text)) score += 3;
  if (type.path.test(path)) score += 5;
  else if (type.link.test(path)) score += 1;
  if (score === 0) return 0; // the footer bonus only boosts links that already match
  if (candidate.region === "footer") score += 2;
  if (candidate.source === "sitemap" && type.path.test(path)) score += 1;
  if (path.split("/").filter(Boolean).length > 3) score -= 2; // deep article paths are rarely legal pages
  if (candidate.external && !type.strongLink.test(candidate.text.trim())) return 0;
  return score;
}

// Page text without the site header, menus and footer, so navigation links (product
// categories, footer link lists) are not mistaken for the page's own content.
export function mainTextOf(html) {
  const main = (String(html || "").match(/<main[\s\S]*?<\/main>|<article[\s\S]*?<\/article>/i) || [])[0];
  const source = main || String(html || "").replace(/<(header|nav|footer|aside)\b[\s\S]*?<\/\1>/gi, " ");
  const text = htmlToText(source);
  return text.length > 200 ? text.slice(0, 300_000) : htmlToText(html).slice(0, 300_000);
}

async function fetchPage(url, browser) {
  const res = await safeFetch(url, { timeout: PAGE_TIMEOUT_MS });
  const type = String(res.headers["content-type"] || "");
  let page = {
    url: res.finalUrl,
    status: res.status,
    headers: res.headers,
    html: res.body,
    text: htmlToText(res.body).slice(0, 300_000),
    rendered: false,
    contentType: type,
  };
  // Pages built in the browser have little server HTML; render them when possible.
  if (browser && res.status === 200 && /html/i.test(type) && page.text.length < 600) {
    try {
      const r = await browser.renderPage(res.finalUrl);
      page = { ...page, html: r.html, text: r.text.slice(0, 300_000), rendered: true };
    } catch {
      // keep plain HTML
    }
  }
  page.title = titleOf(page.html);
  page.h1 = htmlToText((page.html.match(/<h1[\s\S]*?<\/h1>/i) || [])[0] || "");
  page.mainText = mainTextOf(page.html);
  return page;
}

async function pool(items, worker, deadline) {
  const results = [];
  let index = 0;
  const run = async () => {
    while (index < items.length && Date.now() < deadline) {
      const i = index++;
      results[i] = await worker(items[i]);
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, run));
  return results;
}

/**
 * home: { url, html }  browser: openBrowser() session or null.
 * Returns { pages: { privacy: page|null, ... }, log: [...], candidatesConsidered }
 */
export async function crawlSite(home, browser, deadline) {
  const origin = new URL(home.url).origin;
  const log = [];
  const homeLinks = extractLinks(home.html, home.url);
  const fromSitemap = (await sitemapUrls(origin, log)).map((u) => ({ url: u, text: "", region: "sitemap", source: "sitemap" }));
  const fromPaths = PAGE_TYPES.flatMap((t) => t.paths.map((p) => ({ url: new URL(p, origin).toString(), text: "", region: "guess", source: "common path", forKind: t.kind })));

  const all = [...homeLinks, ...fromSitemap, ...fromPaths];
  // Per type, pick the best few candidates; then fetch the union.
  const plan = new Map();
  for (const type of PAGE_TYPES) {
    const ranked = all
      .map((c) => ({ c, s: c.forKind === type.kind ? 2 : rank(type, c) }))
      .filter((x) => x.s >= 2)
      .sort((a, b) => b.s - a.s);
    const picked = [];
    for (const { c } of ranked) {
      if (picked.some((p) => p.url === c.url)) continue;
      picked.push(c);
      if (picked.length >= 4) break;
    }
    plan.set(type.kind, picked);
  }
  const toFetch = [];
  for (const picks of plan.values()) for (const c of picks) if (!toFetch.some((x) => x.url === c.url)) toFetch.push(c);
  const limited = toFetch.slice(0, MAX_PAGES);

  const fetched = new Map();
  await pool(
    limited,
    async (c) => {
      const url = normaliseUrl(c.url);
      if (!url) return;
      try {
        const page = await fetchPage(url, browser);
        fetched.set(c.url, page);
        log.push({ url: c.url, finalUrl: page.url, status: page.status, source: c.source, linkText: c.text, rendered: page.rendered });
      } catch (error) {
        log.push({ url: c.url, status: 0, source: c.source, linkText: c.text, result: error?.code || "failed" });
      }
    },
    deadline
  );

  const h1Of = (html) => htmlToText((html.match(/<h1[\s\S]*?<\/h1>/i) || [])[0] || "");
  const fingerprint = (p) => `${p.title}|${p.h1 ?? h1Of(p.html)}`;
  const homeFingerprint = fingerprint({ title: titleOf(home.html), html: home.html });
  const pages = {};
  const triedByKind = {};
  const unconfirmed = {};
  for (const type of PAGE_TYPES) {
    pages[type.kind] = null;
    triedByKind[type.kind] = [];
    for (const c of plan.get(type.kind)) {
      const page = fetched.get(c.url);
      const entry = log.find((l) => l.url === c.url);
      let current = page;
      // Single-page apps answer every path with the homepage; a guessed path that returns
      // the homepage is not the page we are looking for.
      const homepageFallback = current && c.source === "common path" && fingerprint(current) === homeFingerprint;
      const ok = current && current.status === 200 && /html|text\/plain/i.test(current.contentType) && !homepageFallback;
      let combined = ok && !type.confirm(current) && Boolean(type.confirmCombined?.(current));
      let confirmed = ok && (type.confirm(current) || combined);
      // Content built by JavaScript: render in the browser and check again.
      if (ok && !confirmed && browser && !current.rendered && rank(type, c) >= 5 && Date.now() < deadline) {
        try {
          const r = await browser.renderPage(current.url);
          current = { ...current, html: r.html, text: r.text.slice(0, 300_000), rendered: true };
          current.title = titleOf(current.html);
          current.h1 = htmlToText((current.html.match(/<h1[\s\S]*?<\/h1>/i) || [])[0] || "");
          current.mainText = mainTextOf(current.html);
          fetched.set(c.url, current);
          combined = !type.confirm(current) && Boolean(type.confirmCombined?.(current));
          confirmed = type.confirm(current) || combined;
        } catch {
          // keep the unconfirmed result
        }
      }
      if (ok && !confirmed && !unconfirmed[type.kind] && rank(type, c) >= 6) {
        unconfirmed[type.kind] = {
          ...current,
          linkText: c.text,
          words: (current.mainText || current.text).split(/\s+/).filter(Boolean).length,
          foundVia: `${c.source}${c.text ? ` ("${c.text}")` : ""}`,
          viaHomeLink: c.region !== "sitemap" && c.region !== "guess",
        };
      }
      triedByKind[type.kind].push({
        url: c.url,
        status: page?.status ?? entry?.status ?? "not fetched",
        source: c.source,
        result: combined ? `accepted (${type.label.toLowerCase()} section within a combined page)` : confirmed ? `accepted${current?.rendered ? " (rendered)" : ""}` : !page ? entry?.result || "not fetched (time or page limit)" : homepageFallback ? "returned the homepage (page does not exist)" : !ok ? "not a usable page" : `content did not match${current?.rendered ? " (after rendering)" : ""}`,
      });
      if (!ok) continue;
      if (confirmed) {
        pages[type.kind] = { ...current, combined, foundVia: `${c.source}${c.text ? ` ("${c.text}")` : ""}`, viaHomeLink: c.region !== "sitemap" && c.region !== "guess" };
        if (entry) entry.accepted = [...(entry.accepted || []), type.label];
        break;
      } else if (entry) {
        entry.rejected = [...(entry.rejected || []), type.label];
      }
    }
  }

  return {
    pages,
    log,
    triedByKind,
    unconfirmed,
    candidatesConsidered: all.length,
    homeLinkCount: homeLinks.length,
    footerLinkCount: homeLinks.filter((l) => l.region === "footer").length,
    sitemapUrlCount: fromSitemap.length,
  };
}
