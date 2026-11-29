// Finds the site's legal and contact pages. Candidates come from header / footer links,
// all in-page links, robots.txt sitemaps and common paths. Each candidate is ranked per
// page type, fetched (plain HTTP, rendered in the browser when the HTML is too thin)
// and accepted only if its content confirms the type. Every URL tried is recorded.

import { normaliseUrl, safeFetch, htmlToText, titleOf, sameSite } from "./net.js";

const MAX_PAGES = Number(process.env.DPDP_MAX_PAGES) || 25;
const MAX_SITEMAP_URLS = 3000;
const CONCURRENCY = 5;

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
    confirm: (p) => /cookie (policy|notice|statement)/i.test(`${p.title} ${p.h1} ${p.text.slice(0, 1500)}`) && /cookie/i.test(p.text),
  },
  {
    kind: "terms",
    label: "Terms of use",
    link: /terms|conditions|user agreement/i,
    strongLink: /^(terms( of (use|service))?|terms\s*(&|and)\s*conditions|t\s*&\s*c|user agreement)$/i,
    path: /(^|\/)(terms|tos|terms-?of-?(use|service)|terms-?(and|&)-?conditions|user-?agreement)(\.html?)?\/?$/i,
    paths: ["/terms", "/terms-of-use", "/terms-and-conditions"],
    confirm: (p) => /terms|conditions|agreement/i.test(`${p.title} ${p.h1}`),
  },
  {
    kind: "grievance",
    label: "Grievance / contact page",
    link: /grievance|contact|support|help|customer care/i,
    strongLink: /^(contact( us)?|grievance( redressal| officer)?|customer (care|support)|help ?(centre|center))$/i,
    path: /(^|\/)(contact(-?us)?|grievance[\w-]*|support|help(-?cent(re|er))?|customer-?care)(\.html?)?\/?$/i,
    paths: ["/contact", "/contact-us", "/grievance", "/grievance-redressal"],
    confirm: (p) => /contact|grievance|support|help/i.test(`${p.title} ${p.h1} ${p.url}`),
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
    if (!/^https?:$/.test(url.protocol) || !sameSite(url.hostname, base.hostname)) continue;
    url.hash = "";
    let region = "body";
    for (const [start, [end, name]] of regionOf) if (m.index >= start && m.index < end) region = name;
    out.push({ url: url.toString(), text: htmlToText(m[2]).slice(0, 120), region, source: `${region} link` });
  }
  return out;
}

async function sitemapUrls(origin, log) {
  const urls = [];
  const sitemaps = new Set([`${origin}/sitemap.xml`]);
  try {
    const robots = await safeFetch(normaliseUrl(`${origin}/robots.txt`));
    log.push({ url: `${origin}/robots.txt`, status: robots.status, result: robots.status === 200 ? "read" : "not available" });
    if (robots.status === 200) for (const m of robots.body.matchAll(/^\s*sitemap:\s*(\S+)/gim)) sitemaps.add(m[1]);
  } catch {
    log.push({ url: `${origin}/robots.txt`, status: 0, result: "failed" });
  }
  const queue = [...sitemaps].slice(0, 5);
  const seen = new Set();
  while (queue.length && urls.length < MAX_SITEMAP_URLS && seen.size < 12) {
    const sm = queue.shift();
    if (seen.has(sm)) continue;
    seen.add(sm);
    const url = normaliseUrl(sm);
    if (!url) continue;
    try {
      const res = await safeFetch(url);
      log.push({ url: sm, status: res.status, result: res.status === 200 ? "sitemap read" : "not available" });
      if (res.status !== 200) continue;
      const locs = [...res.body.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1].replace(/&amp;/g, "&"));
      if (/<sitemapindex/i.test(res.body)) {
        // Prefer child sitemaps that look like pages / legal / static content.
        locs.sort((a, b) => Number(/page|legal|static|policy|misc|main/i.test(b)) - Number(/page|legal|static|policy|misc|main/i.test(a)));
        queue.push(...locs.slice(0, 6));
      } else {
        urls.push(...locs);
      }
    } catch {
      log.push({ url: sm, status: 0, result: "failed" });
    }
  }
  return urls.slice(0, MAX_SITEMAP_URLS);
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
  if (candidate.region === "footer") score += 2;
  if (candidate.source === "sitemap" && type.path.test(path)) score += 1;
  if (path.split("/").filter(Boolean).length > 3) score -= 2; // deep article paths are rarely legal pages
  return score;
}

async function fetchPage(url, browser) {
  const res = await safeFetch(url);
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

  const pages = {};
  const triedByKind = {};
  for (const type of PAGE_TYPES) {
    pages[type.kind] = null;
    triedByKind[type.kind] = [];
    for (const c of plan.get(type.kind)) {
      const page = fetched.get(c.url);
      const entry = log.find((l) => l.url === c.url);
      const ok = page && page.status === 200 && /html|text\/plain/i.test(page.contentType);
      const combined = ok && !type.confirm(page) && Boolean(type.confirmCombined?.(page));
      const confirmed = ok && (type.confirm(page) || combined);
      triedByKind[type.kind].push({
        url: c.url,
        status: page?.status ?? entry?.status ?? "not fetched",
        source: c.source,
        result: combined ? "accepted (privacy section within a combined page)" : confirmed ? "accepted" : !page ? entry?.result || "not fetched (time or page limit)" : !ok ? "not a usable page" : "content did not match",
      });
      if (!ok) continue;
      if (confirmed) {
        pages[type.kind] = { ...page, combined, foundVia: `${c.source}${c.text ? ` ("${c.text}")` : ""}`, viaHomeLink: c.region !== "sitemap" && c.region !== "guess" };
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
    candidatesConsidered: all.length,
    homeLinkCount: homeLinks.length,
    footerLinkCount: homeLinks.filter((l) => l.region === "footer").length,
    sitemapUrlCount: fromSitemap.length,
  };
}
