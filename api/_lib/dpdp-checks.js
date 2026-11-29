// DPDP Act, 2023 + DPDP Rules, 2025 checks run against evidence collected from a public
// website. Each finding has exactly one status:
//   pass  - verified as meeting the requirement
//   fail  - verified gap (has a severity)
//   input - cannot be verified from outside; needs the owner's input (not scored)
//   note  - information only (not scored)
// Findings are indicators from a public-site scan, not legal conclusions.

export const SCANNER_VERSION = "2.0.0";

export const DPDP_SOURCES = [
  {
    label: "Digital Personal Data Protection Act, 2023 (Gazette text, via PRS)",
    url: "https://prsindia.org/files/bills_acts/acts_parliament/2023/Digital_Personal_Data_Protection_Act,_2023.pdf",
  },
  { label: "PIB: Government notifies DPDP Rules, 2025 (14 Nov 2025)", url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2190014" },
  { label: "MeitY: DPDP Rules, 2025", url: "https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025" },
  { label: "DuckDuckGo Tracker Radar (tracker data, CC BY-NC-SA 4.0)", url: "https://github.com/duckduckgo/tracker-radar" },
];

export const CORE_DEADLINE = "2027-05-13";

export const DPDP_COMMENCEMENT = [
  { date: "2025-11-13", label: "Rules notified. Rules 1, 2 and 17–21 (Data Protection Board) in force" },
  { date: "2026-11-13", label: "Rule 4: registration and obligations of Consent Managers" },
  { date: CORE_DEADLINE, label: "Rules 3 and 5–16, 22 and 23: notice, security, breach intimation, retention, contact details, children, rights, transfers" },
];

export const PENALTY_BANDS = {
  security: { label: "Security safeguards, s. 8(5)", max: "up to ₹250 crore", crore: 250 },
  breach: { label: "Breach intimation, s. 8(6)", max: "up to ₹200 crore", crore: 200 },
  children: { label: "Children's data, s. 9", max: "up to ₹200 crore", crore: 200 },
  sdf: { label: "Significant Data Fiduciary, s. 10", max: "up to ₹150 crore", crore: 150 },
  other: { label: "Other provisions (residuary)", max: "up to ₹50 crore", crore: 50 },
};

// Every row of the Schedule, mapped to the findings that fall under it.
export const PENALTY_TABLE = [
  { key: "security", item: 1, breach: "Failure to take reasonable security safeguards to prevent a personal data breach", provision: "s. 8(5)", max: "Up to ₹250 crore", scannable: true },
  { key: "breach", item: 2, breach: "Failure to notify the Board or affected Data Principals of a personal data breach", provision: "s. 8(6)", max: "Up to ₹200 crore", scannable: false },
  { key: "children", item: 3, breach: "Breach of additional obligations relating to children", provision: "s. 9", max: "Up to ₹200 crore", scannable: true },
  { key: "sdf", item: 4, breach: "Breach of additional obligations of a Significant Data Fiduciary", provision: "s. 10", max: "Up to ₹150 crore", scannable: false },
  { key: "duties", item: 5, breach: "Breach of duties of a Data Principal (applies to individuals, not businesses)", provision: "s. 15", max: "Up to ₹10,000", scannable: false },
  { key: "undertaking", item: 6, breach: "Breach of a voluntary undertaking accepted by the Board", provision: "s. 32", max: "Up to the penalty for the underlying breach", scannable: false },
  { key: "other", item: 7, breach: "Breach of any other provision of the Act or Rules (notice, consent, rights, contact, retention and others)", provision: "Residuary", max: "Up to ₹50 crore", scannable: true },
];

export const DPDP_PENALTIES = [
  { breach: "Failure to take reasonable security safeguards to prevent a personal data breach (s. 8(5))", max: "Up to ₹250 crore" },
  { breach: "Failure to give the Board or affected Data Principals intimation of a personal data breach (s. 8(6))", max: "Up to ₹200 crore" },
  { breach: "Breach of additional obligations relating to children (s. 9)", max: "Up to ₹200 crore" },
  { breach: "Breach of additional obligations of a Significant Data Fiduciary (s. 10)", max: "Up to ₹150 crore" },
  { breach: "Breach of duties of a Data Principal (s. 15)", max: "Up to ₹10,000" },
  { breach: "Breach of a voluntary undertaking accepted by the Board (s. 32)", max: "Up to the penalty for the underlying breach" },
  { breach: "Breach of any other provision of the Act or Rules", max: "Up to ₹50 crore" },
];

export const SEVERITY_WEIGHT = { critical: 5, high: 3, medium: 2, low: 1 };

export const CATEGORIES = [
  { id: "notice", label: "Privacy notice", ref: "s. 5, Rule 3" },
  { id: "consent", label: "Consent", ref: "ss. 6–7, Rule 4" },
  { id: "tracking", label: "Tracking and cookies", ref: "s. 6" },
  { id: "rights", label: "Rights of users", ref: "ss. 11–14, Rule 14" },
  { id: "contact", label: "Contact and grievance", ref: "ss. 8(9)–(10), 13, Rule 9" },
  { id: "rule6", label: "Security safeguards and breaches (legal)", ref: "ss. 8(5)–(6), Rules 6–7" },
  { id: "hardening", label: "Security hardening (best practice)", ref: "Supports s. 8(5)" },
  { id: "retention", label: "Retention and erasure", ref: "s. 8(7)–(8), Rule 8" },
  { id: "children", label: "Children and persons with disability", ref: "s. 9, Rules 10–12" },
  { id: "sharing", label: "Sharing, processors and transfers", ref: "ss. 8(1)–(2), 11, 16, Rule 15" },
  { id: "accountability", label: "Accountability", ref: "ss. 8(3)–(4), 10, Rule 13" },
  { id: "scope", label: "Applicability and governing law", ref: "ss. 3, 44" },
  { id: "related", label: "Related Indian laws", ref: "CERT-In, E-Commerce, Intermediary Rules" },
];

const GROUP_LABEL = {
  advertising: "Advertising",
  marketing: "Marketing automation",
  analytics: "Analytics",
  session_replay: "Session recording",
  social: "Social media",
  functional: "Functional (payments, chat, login, CDN)",
};
const NON_ESSENTIAL = new Set(["advertising", "marketing", "analytics", "session_replay", "social"]);
const TRACKING_COOKIE = /^(_ga|_gid|_gat|_gcl|_fbp|_fbc|fr$|_hj|_clck|_clsk|_cl_|ajs_|mp_|_uet|IDE$|test_cookie|_ttp|_scid|_pin_unauth|li_|bcookie|lidc|amplitude|__hs|hubspotutk|_mkto|WZRK_|moe_|_we_|_tt_|personalization_id|guest_id|muc_ads|_rdt|_pk_|_hp2_|ph_)/i;
const CONSENT_TOOLS =
  /onetrust|cookielaw\.org|cookiebot|cookieyes|usercentrics|didomi|termly|iubenda|osano|quantcast|trustarc|complianz|cookie-?script|cookieconsent|klaro|consentmanager|cookiefirst|cookiehub/i;
const INDIAN_LANGUAGES =
  /hreflang=["'](hi|bn|ta|te|mr|gu|kn|ml|or|pa|as|ur|sa|ks|sd|ne|kok|mai|mni|sat|doi|brx)(-in)?["']|lang=["'](hi|bn|ta|te|mr|gu|kn|ml|or|pa)["']|[\u0900-\u097F\u0980-\u09FF\u0A00-\u0A7F\u0A80-\u0AFF\u0B00-\u0B7F\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F]{4,}/;

const has = (text, pattern) => pattern.test(text || "");
const found = (text, patterns) => patterns.filter(([, p]) => p.test(text || "")).map(([name]) => name);
const snippet = (text, pattern, len = 160) => {
  const m = (text || "").match(pattern);
  if (!m) return "";
  const i = Math.max(0, m.index - 40);
  return `…${text.slice(i, i + len).trim()}…`;
};
const stripTags = (html) =>
  (html || "").replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const formsIn = (html) => [...(html || "").matchAll(/<form\b[\s\S]*?<\/form>/gi)].map((m) => m[0]);
const collectsPersonalData = (f) =>
  /<input[^>]+(type=["']?(email|tel|password)|name=["'][^"']*(name|email|phone|mobile|address|dob|birth|pan|aadhaar)[^"']*["'])/i.test(f);
const hostOf = (u) => {
  try {
    return new URL(u).hostname.toLowerCase();
  } catch {
    return "";
  }
};
const registrable = (h) => h.replace(/^www\./, "");

function matchTracker(host, db, path = "") {
  if (!host || !db) return null;
  for (const rule of db.pathRules || []) {
    if ((host === rule.domain || host.endsWith(`.${rule.domain}`)) && new RegExp(rule.pattern, "i").test(path)) {
      return { domain: rule.domain, owner: rule.owner, group: rule.group, cloaked: false };
    }
  }
  const cname = db.cnames?.[host];
  const target = cname || host;
  const parts = target.split(".");
  for (let i = 0; i < parts.length - 1; i += 1) {
    const d = parts.slice(i).join(".");
    if (db.trackers[d]) return { domain: d, ...db.trackers[d], cloaked: Boolean(cname) };
  }
  return null;
}

// Builds a starting CSP from the sources the page actually loaded.
function buildCsp(siteUrl, requests, html) {
  const own = new URL(siteUrl).origin;
  const buckets = { script: new Set(), style: new Set(), img: new Set(), font: new Set(), connect: new Set(), frame: new Set() };
  const typeMap = { script: "script", stylesheet: "style", image: "img", font: "font", xhr: "connect", fetch: "connect", websocket: "connect", eventsource: "connect", document: "frame", media: "img" };
  for (const r of requests || []) {
    let origin;
    try {
      origin = new URL(r.url).origin;
    } catch {
      continue;
    }
    if (!/^https?:/.test(origin) || origin === own) continue;
    const bucket = typeMap[r.type];
    if (bucket) buckets[bucket].add(origin);
  }
  if (!requests?.length) {
    for (const m of (html || "").matchAll(/<script[^>]+src=["'](https?:\/\/[^"'/]+)/gi)) buckets.script.add(m[1]);
  }
  const list = (set, max = 25) => [...set].slice(0, max).join(" ");
  const parts = [
    "default-src 'self'",
    `script-src 'self' ${list(buckets.script)}`.trim(),
    `style-src 'self' 'unsafe-inline' ${list(buckets.style)}`.trim(),
    `img-src 'self' data: ${list(buckets.img, 30)}`.trim(),
    `font-src 'self' data: ${list(buckets.font)}`.trim(),
    `connect-src 'self' ${list(buckets.connect, 30)}`.trim(),
    `frame-src 'self' ${list(buckets.frame)}`.trim(),
    "frame-ancestors 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests",
  ];
  return parts.join("; ");
}

// Groups products under their parent company for the vendor list.
function companyOf(owner) {
  const rules = [
    [/^(google|youtube|doubleclick)/i, "Google"],
    [/^(meta|facebook|instagram|whatsapp)/i, "Meta (Facebook)"],
    [/^linkedin/i, "LinkedIn (Microsoft)"],
    [/^microsoft clarity/i, "Microsoft Clarity"],
    [/^(microsoft|bing|xandr)/i, "Microsoft"],
    [/^(amazon|aws)/i, "Amazon"],
    [/^(adobe)/i, "Adobe"],
    [/^(oracle)/i, "Oracle"],
    [/^(x |twitter)/i, "X (Twitter)"],
  ];
  for (const [re, company] of rules) if (re.test(owner)) return company;
  return owner;
}

const daysBetween = (from, to) => Math.max(0, Math.ceil((new Date(`${to}T00:00:00+05:30`) - from) / 86_400_000));

export function runChecks(scan) {
  const { home, browser, pages, crawl, httpRedirect, securityTxt, trackerDb, mode } = scan;
  const unconfirmedNotice = crawl?.unconfirmed?.privacy || null;
  const blockedByNotice = [];
  const scannedAt = scan.scannedAt ? new Date(scan.scannedAt) : new Date();
  const findings = [];
  const add = (f) => findings.push({ evidence: [], recommendation: "", ...f });

  // A page linked as the privacy policy that is readable but does not read as a privacy
  // notice is still analysed: each notice element is scored against its actual text.
  const unrecognisedNotice = !pages.privacy && unconfirmedNotice && unconfirmedNotice.words >= 150 ? unconfirmedNotice : null;
  const unreadableNotice = !pages.privacy && unconfirmedNotice && !unrecognisedNotice ? unconfirmedNotice : null;
  const privacy = pages.privacy || unrecognisedNotice;
  const noticeState = pages.privacy ? "found" : unrecognisedNotice ? "unrecognised" : unreadableNotice ? "unreadable" : "missing";
  const N = privacy ? privacy.mainText || privacy.text || "" : "";
  const siteHost = registrable(hostOf(home.url));
  const homeHtml = home.html || "";
  const homeText = home.text || stripTags(homeHtml);
  const otherPages = Object.values(pages).filter(Boolean);
  const allHtml = [homeHtml, ...otherPages.map((p) => p.html)].join("\n");
  const allText = [homeText, ...otherPages.map((p) => p.text)].join("\n");
  const isHttps = home.url.startsWith("https://");
  const headers = home.headers || {};
  const allForms = [homeHtml, pages.signup?.html, pages.grievance?.html, pages.rights?.html].flatMap(formsIn);
  const pdForms = allForms.filter(collectsPersonalData);
  const hasAccounts = Boolean(pages.signup) || /<input[^>]+type=["']?password/i.test(allHtml);
  const isEcommerce = has(allText, /add to (cart|bag)|checkout|buy now|shopping (cart|bag)|place order|cash on delivery/i);
  const hasUgc = has(allHtml, /<textarea|leave a (comment|reply)|post a comment|upload (your|a) (file|photo|video)|community forum|write a review/i);
  const triedFor = (kind) => {
    const tried = crawl?.triedByKind?.[kind] || [];
    if (!tried.length) return [{ label: "Checked", value: "No candidate links, sitemap entries or common paths matched" }];
    return tried.slice(0, 10).map((t) => ({ label: `Checked (${t.source})`, value: `${t.url} → ${t.status} · ${t.result}` }));
  };
  const noticeEvidence = pages.privacy
    ? [{ label: "Notice URL", value: privacy.url }, { label: "Found via", value: privacy.foundVia }]
    : unrecognisedNotice
      ? [
          { label: "Notice URL", value: unrecognisedNotice.url },
          { label: "Found via", value: unrecognisedNotice.foundVia },
          { label: "Page title", value: unrecognisedNotice.title || "(none)" },
          { label: "Readable words", value: String(unrecognisedNotice.words) },
          { label: "Opening text", value: `${N.slice(0, 220)}…` },
        ]
      : unreadableNotice
        ? [{ label: "Privacy link found", value: `${unreadableNotice.url} ("${unreadableNotice.linkText}") → ${unreadableNotice.status}` }, { label: "Readable words", value: String(unreadableNotice.words) }, ...triedFor("privacy")]
        : [{ label: "Result", value: "No page confirmed as a privacy notice" }, ...triedFor("privacy")];
  const inNotice = (label, pattern) =>
    privacy ? [...noticeEvidence.slice(0, 1), { label, value: snippet(N, pattern) || "No matching text in the notice" }] : noticeEvidence;

  // ================= Privacy notice =================
  add({
    category: "notice", id: "notice-found", title: "Privacy notice is published", severity: "critical", penalty: "other",
    status: noticeState === "found" ? "pass" : noticeState === "unreadable" ? "input" : "fail",
    detail: {
      found: "A privacy notice was found and confirmed by its content.",
      unrecognised: `A "${unrecognisedNotice?.linkText}" page was found (${unrecognisedNotice?.words} words), but its content is not recognised as a privacy notice: it does not describe what personal data is collected or why. Each notice requirement below has been checked against its actual text.`,
      unreadable: `A "${unreadableNotice?.linkText}" link was found, but the page has too little readable text to analyse (it may be blocked to automated visitors, an image or PDF). Checks that depend on the notice are marked "Needs your input".`,
      missing: "No privacy notice was found in header or footer links, the sitemap or common paths.",
    }[noticeState],
    evidence: noticeEvidence, provision: "Section 5(1); Rule 3",
    recommendation: noticeState === "found" ? "" : noticeState === "unrecognised" ? "Replace the content of this page with a real privacy notice that meets Section 5 and Rule 3." : "Publish a privacy notice and link it from every page and every point where personal data is collected.",
  });
  if (privacy) {
    add({
      category: "notice", id: "notice-linked", title: "Notice is linked from the homepage", severity: "medium", penalty: "other",
      status: privacy.viaHomeLink ? "pass" : "fail",
      detail: privacy.viaHomeLink ? "The homepage links to the privacy policy page." : "The notice was only found through the sitemap or a guessed path, not a homepage link.",
      evidence: [{ label: "Found via", value: privacy.foundVia }, { label: "Homepage links scanned", value: String(crawl?.homeLinkCount ?? "n/a") }],
      provision: "Section 5(1); Rule 3", recommendation: privacy.viaHomeLink ? "" : "Add a visible 'Privacy notice' link to the footer of every page.",
    });
  }
  add({
    category: "notice", id: "terms-found", title: "Terms of use are published", severity: "low", penalty: "other",
    status: pages.terms ? "pass" : "fail",
    detail: pages.terms ? "A terms of use page was found." : "No terms of use page was found.",
    evidence: pages.terms ? [{ label: "Terms URL", value: pages.terms.url }, { label: "Found via", value: pages.terms.foundVia }] : triedFor("terms"),
    provision: "Good practice; IT (Intermediary) Rules, 2021, Rule 3(1)(a) for intermediaries",
    recommendation: pages.terms ? "" : "Publish terms of use and link them in the footer.",
  });
  if (pages.cookie) {
    add({ category: "tracking", id: "cookie-page-found", title: "Cookie policy page is published", severity: "low", penalty: "other", status: "pass", detail: "A separate cookie policy page was found.", evidence: [{ label: "Cookie policy URL", value: pages.cookie.url }, { label: "Found via", value: pages.cookie.foundVia }], provision: "Section 5(1)(i)" });
  }
  if (pages.grievance) {
    add({ category: "contact", id: "contact-page-found", title: "Contact / grievance page is published", severity: "low", penalty: "other", status: "pass", detail: "A contact or grievance page was found.", evidence: [{ label: "Page URL", value: pages.grievance.url }, { label: "Found via", value: pages.grievance.foundVia }], provision: "Sections 8(10), 13" });
  }
  const noticeCheck = (f) => {
    if (privacy) return add(f);
    if (unreadableNotice) return add({ ...f, status: "input", detail: `Could not be checked: the privacy policy page at ${unreadableNotice.url} has too little readable text. Confirm manually: ${f.title.toLowerCase()}.`, evidence: [], recommendation: "" });
    blockedByNotice.push(f.title);
  };

  {
    const standalone = privacy && !privacy.combined && !/terms|conditions|tos\b|polic(ies|y and)|disclaimer/i.test(`${privacy.title} ${new URL(privacy.url).pathname}`);
    noticeCheck({
      category: "notice", id: "notice-standalone", title: "Notice stands on its own", severity: "medium", penalty: "other",
      status: standalone ? "pass" : "fail",
      detail: standalone ? "The notice is a separate document." : "Privacy information sits inside the terms of use or a combined legal page.",
      evidence: privacy ? [{ label: "Page title", value: privacy.title || "(none)" }, { label: "URL", value: privacy.url }] : [],
      provision: "Rule 3", recommendation: standalone ? "" : "Rule 3 requires a notice understandable independently of other information. Publish it as its own page.",
    });
    const collectsLanguage = has(N, /\b(we|us)\b[^.]{0,40}\b(collect|obtain|gather|receive|process|record|store)\b|information (we|that we) (collect|obtain)|data (we|that we) (collect|process)|collection of (your )?(personal )?(data|information)/i);
    const dataTypes = found(N, [
      ["name", /\bname\b/i], ["email", /e-?mail/i], ["phone", /phone|mobile/i], ["address", /\baddress\b/i], ["location", /location|geolocation|gps/i],
      ["IP / device", /ip address|device (id|identifier|information)|browser type/i], ["payment", /payment|card (number|details)|bank account|upi/i],
      ["government ID", /aadhaar|\bPAN\b|passport|voter id|driving licen/i], ["date of birth", /date of birth|\bage\b/i],
      ["photos / biometrics", /photo|biometric|face/i], ["cookies / usage", /cookies?|usage data|log (data|files)/i], ["health / financial", /health|medical|income|financial information/i],
    ]);
    noticeCheck({
      category: "notice", id: "itemised-data", title: "Lists the personal data collected", severity: "high", penalty: "other",
      status: dataTypes.length >= 4 && collectsLanguage ? "pass" : "fail",
      detail:
        dataTypes.length >= 4 && collectsLanguage
          ? `The notice lists ${dataTypes.length} categories of personal data.`
          : !collectsLanguage
            ? "The page does not describe what personal data is collected (no statement such as \"we collect…\" was found)."
            : `Only ${dataTypes.length} data categories could be identified; Rule 3 needs an itemised list.`,
      evidence: [{ label: "Categories found", value: dataTypes.join(", ") || "none" }], provision: "Section 5(1)(i); Rule 3",
      recommendation: dataTypes.length >= 4 && collectsLanguage ? "" : "List each item of personal data you collect, and say plainly that you collect it and why.",
    });
    const purposes = found(N, [
      ["providing the service", /to provide|deliver (the|our) (service|product)|fulfil(l)? (your )?order/i], ["account", /creat(e|ing) (and manag(e|ing) )?(your )?account|registration/i],
      ["payments", /process(ing)? (your )?payments?/i], ["support", /customer (support|service)|respond to (your )?(queries|requests)/i],
      ["marketing", /marketing|promotional|newsletter|offers/i], ["analytics", /analytics|improve (our|the) (service|website|product)/i],
      ["legal compliance", /comply with (applicable )?(law|legal)|legal obligation/i], ["security / fraud", /fraud|security purposes|prevent (misuse|abuse)/i],
    ]);
    noticeCheck({
      category: "notice", id: "itemised-purpose", title: "States the purpose of each use", severity: "high", penalty: "other",
      status: purposes.length >= 3 && has(N, /purpose/i) ? "pass" : "fail",
      detail: purposes.length >= 3 ? `Purposes described: ${purposes.join(", ")}.` : "Specific purposes of processing are not clearly described.",
      evidence: [{ label: "Purposes found", value: purposes.join(", ") || "none" }], provision: "Section 5(1)(i); Rule 3",
      recommendation: purposes.length >= 3 ? "" : "State the specific purpose for each item of data and the services it enables.",
    });
    const withdrawRe = /withdraw(al of|ing)?\s+(the |your |such |any |this )?consent|consent[^.]{0,60}(withdraw|revoke)|revoke (the |your )?consent/i;
    const withdraw = has(N, withdrawRe);
    const withdrawMethod = withdraw && has(N, /withdraw[\s\S]{0,300}(email|e-mail|write to|click|link|settings|form|contact us|unsubscribe)/i);
    noticeCheck({
      category: "notice", id: "notice-withdrawal", title: "Explains how to withdraw consent", severity: "high", penalty: "other",
      status: withdrawMethod ? "pass" : "fail",
      detail: withdrawMethod ? "Withdrawal of consent and a way to do it are explained." : withdraw ? "Withdrawal is mentioned, but no method (link, email or setting) is given." : "The notice does not explain how to withdraw consent.",
      evidence: inNotice("Matched text", withdrawRe), provision: "Sections 5(1)(ii), 6(4); Rule 3",
      recommendation: withdrawMethod ? "" : "Give a link or other means to withdraw consent, as easy as giving it.",
    });
    noticeCheck({
      category: "notice", id: "notice-board", title: "Explains how to complain to the Data Protection Board", severity: "high", penalty: "other",
      status: has(N, /data protection board/i) ? "pass" : "fail",
      detail: has(N, /data protection board/i) ? "The Data Protection Board of India is mentioned." : "The notice does not mention complaining to the Data Protection Board of India.",
      evidence: inNotice("Matched text", /data protection board/i), provision: "Section 5(1)(iii); Rule 3",
      recommendation: has(N, /data protection board/i) ? "" : "Explain how users can complain to the Data Protection Board of India.",
    });
    noticeCheck({
      category: "notice", id: "notice-dpdp", title: "Refers to the DPDP Act, 2023", severity: "low", penalty: "other",
      status: has(N, /digital personal data protection|\bDPDP/i) ? "pass" : "fail",
      detail: has(N, /digital personal data protection|\bDPDP/i) ? "The notice refers to the DPDP Act or Rules." : "The notice does not mention the DPDP Act, 2023 or DPDP Rules, 2025.",
      evidence: inNotice("Matched text", /digital personal data protection|\bDPDP/i), provision: "Sections 5–6",
      recommendation: has(N, /digital personal data protection|\bDPDP/i) ? "" : "Update the notice for the DPDP Act and Rules.",
    });
    const sentences = N.split(/[.!?]\s+/).filter((s) => s.split(/\s+/).length > 3);
    const words = N ? N.split(/\s+/).length : 0;
    const avg = sentences.length ? Math.round(words / sentences.length) : 0;
    noticeCheck({
      category: "notice", id: "plain-language", title: "Written in clear, plain language", severity: "low", penalty: "other",
      status: avg && avg <= 28 ? "pass" : "fail",
      detail: `About ${words.toLocaleString("en-IN")} words, averaging ${avg} words per sentence (target: 28 or fewer).`,
      evidence: [{ label: "Average sentence length", value: `${avg} words` }], provision: "Section 6(3); Rule 3",
      recommendation: avg && avg <= 28 ? "" : "Use short sentences, headings and lists.",
    });
  }
  const languages = INDIAN_LANGUAGES.test(homeHtml) || INDIAN_LANGUAGES.test(privacy?.html || "");
  add({
    category: "notice", id: "languages", title: "Available in English or an Indian language of the user's choice", severity: "medium", penalty: "other",
    status: languages ? "pass" : "fail",
    detail: languages ? "An Indian-language version or language switch was detected." : "No Indian-language version or language option was detected for the notice or site.",
    evidence: [{ label: "Checked", value: "hreflang tags, lang attributes and Indic script text on the homepage and notice" }],
    provision: "Sections 5(3), 6(3)", recommendation: languages ? "" : "Offer the notice and consent requests in the languages your users use.",
  });
  add({ category: "notice", id: "legacy-consent", title: "Notice to users who consented before the Act", status: "input", detail: "If you hold data collected on consent before commencement, send those users a notice as soon as reasonably practicable.", provision: "Section 5(2)" });

  // ================= Consent =================
  const impliedRe = /by (using|continuing|browsing|accessing|visiting)[^.]{0,80}\b(you|users?)\b[^.]{0,20}\b(agree|consent)[^.]{0,120}\b(collect|process|use|shar|privacy|cookies|personal|information|data)[^.]{0,80}/i;
  const impliedText = allText.match(impliedRe);
  add({
    category: "consent", id: "implied-consent", title: "No 'by using this site you agree' consent", severity: "high", penalty: "other",
    status: impliedText ? "fail" : "pass",
    detail: impliedText ? "Consent is assumed from use of the site. The Act requires a clear affirmative action." : "No implied-consent wording was found.",
    evidence: impliedText ? [{ label: "Matched text", value: `"${impliedText[0].trim().slice(0, 220)}"` }] : [{ label: "Pages searched", value: String(1 + otherPages.length) }],
    provision: "Section 6(1)", recommendation: impliedText ? "Replace with a specific opt-in (unticked checkbox or 'I agree' button) for each purpose." : "",
  });
  const checkboxes = [...allHtml.matchAll(/<input[^>]+type=["']?checkbox[^>]*>[\s\S]{0,300}/gi)].map((m) => m[0]);
  const consentBoxes = checkboxes.filter((c) => /consent|agree|marketing|newsletter|offers|promotional|whatsapp|sms|privacy|terms/i.test(stripTags(c)));
  const preTicked = consentBoxes.filter((c) => /\schecked(\s|=|>|\/)/i.test(c.split(">")[0] + ">"));
  const bundled = consentBoxes.filter((c) => /terms|conditions/i.test(stripTags(c)) && /marketing|promotional|offers|newsletter|whatsapp|sms|third part/i.test(stripTags(c)));
  if (consentBoxes.length) {
    add({
      category: "consent", id: "pre-ticked", title: "Consent boxes are not pre-ticked", severity: "high", penalty: "other",
      status: preTicked.length ? "fail" : "pass",
      detail: preTicked.length ? `${preTicked.length} of ${consentBoxes.length} consent checkbox(es) are ticked by default.` : `${consentBoxes.length} consent checkbox(es) found, none pre-ticked.`,
      evidence: (preTicked.length ? preTicked : consentBoxes).slice(0, 3).map((c) => ({ label: "Checkbox", value: stripTags(c).slice(0, 140) })),
      provision: "Section 6(1)", recommendation: preTicked.length ? "Leave consent boxes unticked." : "",
    });
    add({
      category: "consent", id: "bundled", title: "Consent is specific, not bundled", severity: "high", penalty: "other",
      status: bundled.length ? "fail" : "pass",
      detail: bundled.length ? "A single checkbox combines the terms with marketing or third-party sharing." : "No bundled consent checkboxes found.",
      evidence: bundled.slice(0, 2).map((c) => ({ label: "Checkbox", value: stripTags(c).slice(0, 160) })),
      provision: "Section 6(1)", recommendation: bundled.length ? "Ask for separate consent for each purpose." : "",
    });
  } else {
    add({ category: "consent", id: "consent-boxes", title: "Consent checkboxes", status: "note", detail: "No consent checkboxes were found on the pages scanned, so pre-ticked and bundled consent could not be tested. Check your sign-up and checkout flows.", provision: "Section 6(1)" });
  }
  if (pdForms.length) {
    const withNotice = pdForms.filter((f) => /privacy|personal data|data protection/i.test(f));
    add({
      category: "consent", id: "form-notice", title: "Notice shown where personal data is collected", severity: "high", penalty: "other",
      status: withNotice.length === pdForms.length ? "pass" : "fail",
      detail: `${pdForms.length} form(s) collect personal data; ${withNotice.length} show a privacy notice or link at the point of collection.`,
      evidence: pdForms.slice(0, 3).map((f) => ({ label: "Form fields", value: [...f.matchAll(/<input[^>]+name=["']([^"']+)/gi)].map((m) => m[1]).slice(0, 8).join(", ") || "(unnamed)" })),
      provision: "Section 5(1)", recommendation: withNotice.length === pdForms.length ? "" : "Show the notice, or a clear link to it, with every form that collects personal data.",
    });
  } else {
    add({ category: "consent", id: "form-notice", title: "Notice shown where personal data is collected", status: "input", detail: "No data-collection forms were found on the pages scanned. Confirm that sign-up, checkout, enquiry and app screens show the notice.", provision: "Section 5(1)" });
  }
  for (const [id, title, provision, detail] of [
    ["request-contact", "Consent requests give DPO contact and language option", "Section 6(3)", "Each consent request must be in plain language, offer English or an Eighth Schedule language, and give the DPO or authorised person's contact details."],
    ["consent-records", "Proof of notice and consent is kept", "Section 6(10)", "Keep records of the notice shown and consent given (time, version, purposes). You bear the burden of proof."],
    ["withdraw-effect", "Processing stops after withdrawal", "Section 6(6)", "After withdrawal, stop processing within a reasonable time and make your processors stop too."],
    ["data-minimisation", "Only necessary data is collected", "Section 6(1)", "Consent covers only data necessary for the purpose. Review every form field."],
  ]) add({ category: "consent", id, title, status: "input", detail, provision });
  if (privacy) {
    const li = has(N, /legitimate interest/i);
    add({
      category: "consent", id: "legitimate-interest", title: "No reliance on 'legitimate interests'", severity: "medium", penalty: "other",
      status: li ? "fail" : "pass",
      detail: li ? "The notice relies on 'legitimate interests', which is not a ground under the DPDP Act. Only the uses listed in Section 7 apply without consent." : "No reliance on a general legitimate-interests ground.",
      evidence: li ? [{ label: "Matched text", value: snippet(N, /legitimate interest/i) }] : [], provision: "Sections 4, 7",
      recommendation: li ? "Map each non-consent purpose to a Section 7 legitimate use, or obtain consent." : "",
    });
  }

  // ================= Tracking and cookies =================
  const requests = browser?.requests || [];
  const scriptSrcs = [...homeHtml.matchAll(/<(script|iframe|img)[^>]+src=["']([^"']+)["']/gi)].map((m) => {
    try {
      return new URL(m[2], home.url).toString();
    } catch {
      return "";
    }
  }).filter(Boolean);
  const observed = browser ? requests.map((r) => r.url) : scriptSrcs;
  const passOf = new Map(requests.map((r) => [r.url, r.pass || 1]));
  const thirdPartyHosts = new Set(observed.map(hostOf).filter((h) => h && !registrable(h).endsWith(siteHost)));
  const trackerHits = new Map();
  for (const url of observed) {
    const host = hostOf(url);
    if (!host || (registrable(host).endsWith(siteHost) && !trackerDb?.cnames?.[host])) continue;
    let path = "";
    try {
      path = new URL(url).pathname;
    } catch {
      // keep empty path
    }
    const t = matchTracker(host, trackerDb, path);
    if (!t) continue;
    const key = `${t.owner}|${t.group}`;
    if (!trackerHits.has(key)) trackerHits.set(key, { owner: t.owner, group: t.group, groupLabel: GROUP_LABEL[t.group], domains: new Set(), requests: 0, example: url, cloaked: t.cloaked, passes: new Set() });
    const hit = trackerHits.get(key);
    hit.domains.add(host);
    hit.requests += 1;
    hit.passes.add(passOf.get(url) || 1);
  }
  const trackers = [...trackerHits.values()].map((t) => ({ ...t, domains: [...t.domains], passes: [...t.passes].sort() })).sort((a, b) => b.requests - a.requests);
  const nonEssential = trackers.filter((t) => NON_ESSENTIAL.has(t.group));
  const banner = browser?.banner || { found: CONSENT_TOOLS.test(homeHtml) };
  const cmpScript = CONSENT_TOOLS.test(homeHtml) || observed.some((u) => CONSENT_TOOLS.test(u));

  const cookies = browser?.cookies || (home.setCookies || []).map((c) => {
    const [pair, ...attrs] = c.split(";");
    const a = attrs.join(";");
    const maxAge = Number((a.match(/max-age=(\d+)/i) || [])[1] || 0);
    const expires = maxAge ? new Date(scannedAt.getTime() + maxAge * 1000).toISOString() : (a.match(/expires=([^;]+)/i) || [])[1] || "session";
    return { name: pair.split("=")[0].trim(), domain: hostOf(home.url), expires, secure: /;\s*secure/i.test(`;${a}`), httpOnly: /httponly/i.test(a), sameSite: (a.match(/samesite=(\w+)/i) || [])[1] || "" };
  });
  const classified = cookies.map((c) => {
    const host = c.domain.replace(/^\./, "");
    const party = registrable(host).endsWith(siteHost) ? "first" : "third";
    const t = matchTracker(host, trackerDb);
    const tracking = TRACKING_COOKIE.test(c.name) || Boolean(t && NON_ESSENTIAL.has(t.group));
    const expiryDate = c.expires === "session" ? null : new Date(c.expires);
    const lifetimeDays = expiryDate && !Number.isNaN(expiryDate.getTime()) ? Math.round((expiryDate - scannedAt) / 86_400_000) : null;
    return { ...c, party, tracking, owner: t?.owner || "", lifetimeDays };
  });
  const trackingCookies = classified.filter((c) => c.tracking);
  const storageKeys = browser ? [...browser.storage.localStorage, ...browser.storage.sessionStorage].map((x) => x.key) : [];
  const trackingKeys = storageKeys.filter((k) => /^(_ga|amplitude|mp_|_hj|ajs_|ph_|_fbp|clevertap|WZRK|moe|_uet|_cl|__hs|_tt|_pin|_lotame|lotame|_cc_|eyeota)/i.test(k));

  // One finding for "tracking starts before consent": trackers, cookies and storage are the
  // same problem with one fix, so they are reported together.
  const trackingBeforeConsent = nonEssential.length || trackingCookies.length || trackingKeys.length;
  add({
    category: "tracking", id: "tracking-before-consent", title: "No tracking before consent",
    severity: nonEssential.some((t) => t.group === "advertising" || t.group === "session_replay") || trackingCookies.some((c) => c.party === "third") ? "critical" : "high",
    penalty: "other",
    status: trackingBeforeConsent ? "fail" : "pass",
    detail: trackingBeforeConsent
      ? `Before any click, ${[
          nonEssential.length && `${nonEssential.length} tracking compan${nonEssential.length === 1 ? "y" : "ies"} received data (${nonEssential.map((t) => t.owner).join(", ")})`,
          trackingCookies.length && `${trackingCookies.length} tracking cookie(s) were set`,
          trackingKeys.length && `${trackingKeys.length} tracking identifier(s) were written to browser storage`,
        ].filter(Boolean).join("; ")}.${browser && browser.passes > 1 ? ` Combined from ${browser.passes} separate visits.` : ""}`
      : browser ? `No advertising, analytics, marketing or session-recording activity was seen on first load across ${browser.passes || 1} visit(s).` : "No non-essential tracker scripts were found in the page source.",
    evidence: [
      ...nonEssential.slice(0, 15).map((t) => ({ label: `${t.owner} · ${t.groupLabel}`, value: `${t.requests} request(s) to ${t.domains.join(", ")}${t.cloaked ? " (CNAME-cloaked)" : ""}${browser?.passes > 1 ? ` · seen in visit ${t.passes.join(" & ")}` : ""}` })),
      ...(trackingCookies.length ? [{ label: "Tracking cookies", value: trackingCookies.slice(0, 25).map((c) => `${c.name} (${c.domain})`).join(", ") }] : []),
      ...(trackingKeys.length ? [{ label: "Storage keys", value: trackingKeys.slice(0, 15).join(", ") }] : []),
    ],
    provision: "Section 6(1)",
    recommendation: trackingBeforeConsent ? "Hold every analytics, advertising, marketing and session-recording tool (scripts, cookies and storage) until the visitor opts in, using a consent tool that blocks them by default." : "",
    fix: trackingBeforeConsent
      ? `<!-- Load trackers only after consent. Example with Google Consent Mode v2 defaults: -->
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('consent', 'default', {
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
    analytics_storage: 'denied', wait_for_update: 500
  });
</script>
<!-- Mark other tags as blocked until consent (pattern used by most consent tools): -->
<script type="text/plain" data-category="marketing" src="https://example-tracker.js"></script>`
      : "",
  });
  add({
    category: "tracking", id: "consent-banner", title: "Consent banner offers a real choice", severity: "high", penalty: "other",
    status: !trackingBeforeConsent ? "note" : banner.found && banner.reject ? "pass" : "fail",
    detail: !trackingBeforeConsent
      ? `No non-essential tracking was detected, so a consent banner is not needed for tracking.${banner.found ? " A banner is shown anyway." : ""}`
      : !banner.found
        ? "Tracking is present but no consent banner was shown on first load."
        : banner.reject ? "A banner is shown with an option to refuse." : "A banner is shown, but it has no 'Reject' or 'Necessary only' option on its first layer.",
    evidence: browser
      ? [{ label: "Banner visible", value: banner.found ? "yes" : "no" }, ...(banner.found ? [{ label: "Buttons", value: banner.buttons.join(" | ") || "(none)" }, { label: "Banner text", value: banner.text }] : [])]
      : [{ label: "Consent tool in source", value: cmpScript ? "yes" : "no" }, { label: "Mode", value: "HTML only (banner not rendered)" }],
    provision: "Sections 6(1), 6(4)", recommendation: banner.found && banner.reject ? "" : "Show a banner with 'Accept all', 'Reject all' and 'Settings' with equal prominence, before any tracking.",
  });
  const longLived = classified.filter((c) => c.lifetimeDays !== null && c.lifetimeDays > 365).sort((a, b) => b.lifetimeDays - a.lifetimeDays);
  if (classified.length) {
    add({
      category: "tracking", id: "cookie-lifetime", title: "No cookies kept for more than a year", severity: longLived.some((c) => c.tracking) ? "medium" : "low", penalty: "other",
      status: longLived.length ? "fail" : "pass",
      detail: longLived.length
        ? `${longLived.length} cookie(s) are set to last more than a year (longest ${Math.round(longLived[0].lifetimeDays / 365 * 10) / 10} years)${longLived.some((c) => c.tracking) ? ", including tracking cookies" : ""}. Data should be kept only as long as the purpose needs.`
        : `All ${classified.length} cookie(s) expire within a year.`,
      evidence: longLived.slice(0, 20).map((c) => ({ label: c.name, value: `${c.domain} · ${c.lifetimeDays} days (until ${String(c.expires).slice(0, 10)})${c.tracking ? " · tracking" : ""}${c.owner ? ` · ${c.owner}` : ""}` })),
      provision: "Sections 6(1), 8(7)", recommendation: longLived.length ? "Shorten cookie lifetimes to what each purpose needs (13 months or less is common for analytics) and disclose durations in the cookie policy." : "",
      fix: longLived.length ? "Set-Cookie: <name>=<value>; Max-Age=31536000; Path=/; Secure; HttpOnly; SameSite=Lax\n// Google Analytics: gtag('config', 'G-XXXX', { cookie_expires: 33696000 }); // 13 months" : "",
    });
  }
  const replay = trackers.filter((t) => t.group === "session_replay");
  if (replay.length) {
    add({
      category: "tracking", id: "session-replay", title: "Session recording tools", severity: "high", penalty: "security", status: "fail",
      detail: `Session recording tools are active: ${replay.map((t) => t.owner).join(", ")}. These can capture what users type and click.`,
      evidence: replay.map((t) => ({ label: t.owner, value: t.domains.join(", ") })), provision: "Sections 6(1), 8(5)",
      recommendation: "Get consent first, mask all form fields and exclude pages with sensitive data.",
    });
  }
  const cookiePolicy = pages.cookie || (privacy && has(N, /cookie/i));
  add({
    category: "tracking", id: "cookie-policy", title: "Cookies and trackers are explained", severity: "medium", penalty: "other",
    status: cookiePolicy ? "pass" : trackers.length || cookies.length ? "fail" : "pass",
    detail: cookiePolicy ? "A cookie policy or cookie section was found." : "No explanation of cookies or tracking was found.",
    evidence: pages.cookie ? [{ label: "Cookie policy", value: pages.cookie.url }] : privacy ? [{ label: "Searched", value: privacy.url }] : triedFor("cookie"),
    provision: "Section 5(1)(i)", recommendation: cookiePolicy ? "" : "List each cookie and tracker, its purpose, duration and how to refuse it.",
  });

  // ================= Rights =================
  const rightsText = `${N}\n${pages.rights?.text || ""}`;
  const rightCheck = (id, title, severity, pattern, ok, bad, provision, rec) =>
    noticeCheck({ category: "rights", id, title, severity, penalty: "other", status: has(rightsText, pattern) ? "pass" : "fail", detail: has(rightsText, pattern) ? ok : bad, evidence: inNotice("Matched text", pattern), provision, recommendation: has(rightsText, pattern) ? "" : rec });
  rightCheck("right-access", "Right to a summary of data and who it was shared with", "high",
    /right to (access|obtain information)|access (to )?(your|the) (personal )?(data|information)|summary of (the )?personal data|request (a )?(copy|summary)/i,
    "The right to access personal data is explained.", "No right to obtain a summary of personal data and processing was found.", "Section 11", "Explain how users can get a summary of their data, processing and recipients.");
  const correction = found(rightsText, [["correction", /correct(ion)?|rectif/i], ["completion", /complet(e|ion) (your |of )?(personal )?(data|information)|incomplete/i], ["updating", /updat(e|ing) (your )?(personal )?(data|information|details)/i], ["erasure", /erasure|eras(e|ing)|delet(e|ion) (of )?(your )?(personal )?(data|information|account)/i]]);
  noticeCheck({
    category: "rights", id: "right-correction", title: "Right to correction, completion, updating and erasure", severity: "high", penalty: "other",
    status: correction.length >= 3 ? "pass" : "fail", detail: `Rights mentioned: ${correction.join(", ") || "none"}.`,
    evidence: [{ label: "Found", value: correction.join(", ") || "none" }], provision: "Section 12",
    recommendation: correction.length >= 3 ? "" : "Explain all four: correction, completion, updating and erasure.",
  });
  rightCheck("right-nomination", "Right to nominate someone", "medium", /nominat/i, "Nomination is explained.", "The right to nominate a person to act on death or incapacity was not found.", "Section 14; Rule 14", "Explain how users can nominate one or more individuals.");
  {
    const method = has(rightsText, /(email|e-mail|write to|form|portal|contact us|submit a request|raise a request)[\s\S]{0,200}(request|right|access|eras|delet|correct)|(request|right|access|eras|delet|correct)[\s\S]{0,200}(email|e-mail|write to|form|portal|contact us)/i);
    const identifier = has(rightsText, /(user ?name|account (id|number|details)|registered (email|mobile)|customer id|identifier)/i);
    noticeCheck({
      category: "rights", id: "rights-method", title: "Publishes how to make a request", severity: "medium", penalty: "other",
      status: method && identifier ? "pass" : "fail",
      detail: method && identifier ? "A request method and the details needed to identify the user are given." : method ? "A method is given, but not the details (such as registered email or customer ID) needed." : "No method for making a rights request was found.",
      evidence: [{ label: "Request page", value: pages.rights?.url || "none found" }], provision: "Sections 11–14; Rule 14",
      recommendation: method && identifier ? "" : "Publish how to make a request and what identifiers to include.",
    });
    const days = [...rightsText.matchAll(/within\s+(\d{1,3})\s+(working\s+|business\s+|calendar\s+)?days/gi)].map((m) => Number(m[1]));
    noticeCheck({
      category: "rights", id: "response-time", title: "Response time of 90 days or less", severity: "medium", penalty: "other",
      status: days.some((d) => d <= 90) ? "pass" : "fail",
      detail: days.length ? `Response periods stated: ${[...new Set(days)].join(", ")} days.` : "No response period for requests or grievances was found.",
      evidence: [{ label: "Periods found", value: days.length ? [...new Set(days)].join(", ") + " days" : "none" }], provision: "Section 13(2); Rule 14",
      recommendation: days.some((d) => d <= 90) ? "" : "Publish a response period not exceeding 90 days.",
    });
  }
  if (hasAccounts) {
    const deletion = has(allText, /delete (my|your) account|account deletion|close (my|your) account|deactivate/i);
    add({
      category: "rights", id: "account-deletion", title: "Users can ask to delete their account", severity: "medium", penalty: "other",
      status: deletion ? "pass" : "fail", detail: deletion ? "An account deletion option is mentioned." : "The site has accounts, but no deletion option was found.",
      evidence: [{ label: "Sign-up page", value: pages.signup?.url || "password field on scanned pages" }], provision: "Section 12(3)",
      recommendation: deletion ? "" : "Offer account deletion in settings or through a published request form.",
    });
  }
  add({ category: "rights", id: "rights-process", title: "Requests are handled in practice", status: "input", detail: "Confirm you can verify identity, provide data summaries and recipients, correct or erase data and record nominations within your published period.", provision: "Sections 11–14; Rule 14" });

  // ================= Contact and grievance =================
  const contactRe = /grievance officer|data protection officer|\bDPO\b|privacy officer|nodal officer|designated officer/i;
  const emailRe = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
  const contactNamed = has(allText, contactRe);
  const emails = [...new Set((allText.match(new RegExp(emailRe.source, "gi")) || []).filter((e) => !/\.(png|jpg|svg|webp)$/i.test(e)))].slice(0, 5);
  add({
    category: "contact", id: "dpo-contact", title: "DPO or responsible person's contact is published", severity: "high", penalty: "other",
    status: contactNamed && emails.length ? "pass" : "fail",
    detail: contactNamed ? `A grievance or data protection officer is named${emails.length ? " with an email address" : ", but no email address was found"}.` : emails.length ? "Email addresses were found, but no named DPO or responsible person." : "No DPO, grievance officer or contact email was found.",
    evidence: [{ label: "Named contact", value: snippet(allText, contactRe, 120) || "none" }, { label: "Emails found", value: emails.join(", ") || "none" }],
    provision: "Section 8(9); Rule 9", recommendation: contactNamed && emails.length ? "" : "Publish the contact details of the DPO or a person who can answer questions about processing.",
  });
  const prominent = has(homeText, /grievance|data protection officer|\bDPO\b|privacy officer/i) || (crawl?.footerLinkCount && pages.grievance?.viaHomeLink);
  add({
    category: "contact", id: "contact-prominent", title: "Contact details are easy to find", severity: "medium", penalty: "other",
    status: prominent ? "pass" : "fail",
    detail: prominent ? "The homepage shows or links to privacy or grievance contact details." : "Privacy or grievance contact details are not shown or linked on the homepage.",
    evidence: [{ label: "Contact page", value: pages.grievance?.url || "not found" }], provision: "Rule 9",
    recommendation: prominent ? "" : "Display the contact details prominently on the website or app.",
  });
  const grievanceMethod = has(allText, /grievance[\s\S]{0,300}(@|email|e-mail|form|portal|phone|write to)/i);
  add({
    category: "contact", id: "grievance", title: "Grievance redressal channel", severity: "high", penalty: "other",
    status: grievanceMethod ? "pass" : "fail",
    detail: grievanceMethod ? "A grievance channel with contact details was found." : has(allText, /grievance/i) ? "Grievances are mentioned but no channel (email, form or phone) is given nearby." : "No grievance redressal mechanism was found.",
    evidence: [{ label: "Matched text", value: snippet(allText, /grievance/i) || "none" }], provision: "Sections 8(10), 13(1)",
    recommendation: grievanceMethod ? "" : "Publish a grievance channel. Users must use it before going to the Board.",
  });

  // ================= Rule 6 security safeguards (legal) =================
  add({
    category: "rule6", id: "https", title: "Data is encrypted in transit (HTTPS)", severity: "critical", penalty: "security",
    status: isHttps ? "pass" : "fail", detail: isHttps ? "The site is served over HTTPS." : "The site loaded without HTTPS, so data sent through it is not encrypted.",
    evidence: [{ label: "Final URL", value: home.url }, ...(home.redirectChain || []).map((r) => ({ label: `Redirect ${r.status}`, value: `${r.url} → ${r.location}` }))],
    provision: "Section 8(5); Rule 6 (encryption)", recommendation: isHttps ? "" : "Serve every page over HTTPS.",
  });
  const insecureForms = allForms.filter((f) => /action=["']http:\/\//i.test(f));
  add({
    category: "rule6", id: "form-transport", title: "Forms send data over HTTPS", severity: "critical", penalty: "security",
    status: insecureForms.length || (!isHttps && pdForms.length) ? "fail" : "pass",
    detail: insecureForms.length || (!isHttps && pdForms.length) ? "One or more forms submit personal data over plain HTTP." : "No forms submitting over plain HTTP were found.",
    evidence: insecureForms.slice(0, 3).map((f) => ({ label: "Form action", value: (f.match(/action=["']([^"']+)/i) || [])[1] })),
    provision: "Section 8(5); Rule 6", recommendation: insecureForms.length ? "Submit all forms over HTTPS." : "",
  });
  for (const [id, title, detail] of [
    ["r6-encryption-rest", "Encryption, masking or tokenisation of stored data", "Rule 6 lists encryption, obfuscation, masking or virtual tokens. Confirm what is used for databases, backups and files."],
    ["r6-access", "Access control to computer resources", "Confirm role-based access, strong authentication and regular access reviews for systems holding personal data."],
    ["r6-logging", "Logging, monitoring and review", "Confirm you log access to personal data and monitor and review the logs to detect unauthorised access."],
    ["r6-continuity", "Backups and continuity", "Confirm backups and measures to continue processing if data is compromised or lost."],
    ["r6-log-retention", "Logs kept for at least one year", "Rule 6 requires logs and personal data needed to detect and investigate breaches to be kept for at least one year."],
    ["r6-processors", "Security terms in processor contracts", "Contracts with processors must require reasonable security safeguards."],
  ]) add({ category: "rule6", id, title, status: "input", detail, provision: "Section 8(5); Rule 6", penalty: "security" });
  add({ category: "rule6", id: "breach-process", title: "Breach intimation process (Rule 7)", status: "input", penalty: "breach", provision: "Section 8(6); Rule 7", detail: "Inform each affected user without delay in plain language (what happened, consequences, mitigation, safety steps, contact). Inform the Board without delay and send a detailed report within 72 hours." });

  // ================= Security hardening (best practice) =================
  const headerEvidence = (name) => [{ label: name, value: headers[name.toLowerCase()] || "absent" }, { label: "Checked on", value: home.url }];
  if (httpRedirect) {
    add({
      category: "hardening", id: "http-redirect", title: "HTTP redirects to HTTPS", severity: "medium",
      status: httpRedirect.redirects ? "pass" : "fail", detail: httpRedirect.redirects ? "Plain HTTP requests are redirected to HTTPS." : "The plain HTTP address does not redirect to HTTPS.",
      evidence: [{ label: "Request", value: httpRedirect.url }, { label: "Response", value: `${httpRedirect.status || "error"} ${httpRedirect.location || ""}`.trim() }],
      provision: "Best practice; supports Rule 6", recommendation: httpRedirect.redirects ? "" : "Redirect all HTTP traffic to HTTPS.",
      fix: httpRedirect.redirects ? "" : "# nginx\nserver { listen 80; server_name _; return 301 https://$host$request_uri; }\n\n# Apache\nRewriteEngine On\nRewriteCond %{HTTPS} off\nRewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]",
    });
  }
  // All response headers are one finding with one exact fix line per missing or weak header.
  const hstsValue = headers["strict-transport-security"] || "";
  const hstsAge = Number((hstsValue.match(/max-age=(\d+)/i) || [])[1] || 0);
  const cspValue = headers["content-security-policy"] || "";
  const cspReportOnly = headers["content-security-policy-report-only"] || "";
  const cspWeak = cspValue && (/script-src[^;]*'unsafe-inline'/i.test(cspValue) && !/'nonce-|'strict-dynamic'/i.test(cspValue) || !/(default-src|script-src)/i.test(cspValue));
  const headerChecks = [
    {
      name: "Strict-Transport-Security",
      ok: hstsAge >= 15_552_000,
      problem: !hstsValue ? "missing" : `max-age ${hstsAge}s is under 180 days`,
      fix: "Strict-Transport-Security: max-age=31536000; includeSubDomains",
      why: "Forces browsers to use HTTPS on every visit.",
    },
    {
      name: "Content-Security-Policy",
      ok: Boolean(cspValue) && !cspWeak,
      problem: !cspValue ? (cspReportOnly ? "only a Report-Only policy is set" : "missing") : "allows inline scripts without nonces or has no script/default source list",
      fix: `Content-Security-Policy: ${buildCsp(home.url, requests, homeHtml)}`,
      why: "Limits which scripts can run, reducing the risk of injected code stealing personal data. Test first as Content-Security-Policy-Report-Only.",
    },
    {
      name: "X-Content-Type-Options",
      ok: /nosniff/i.test(headers["x-content-type-options"] || ""),
      problem: "missing",
      fix: "X-Content-Type-Options: nosniff",
      why: "Stops browsers guessing file types.",
    },
    {
      name: "X-Frame-Options",
      ok: Boolean(headers["x-frame-options"]) || /frame-ancestors/i.test(cspValue),
      problem: "missing (and no CSP frame-ancestors)",
      fix: "X-Frame-Options: SAMEORIGIN",
      why: "Prevents clickjacking by stopping other sites from framing yours.",
    },
    {
      name: "Referrer-Policy",
      ok: Boolean(headers["referrer-policy"]),
      problem: "missing",
      fix: "Referrer-Policy: strict-origin-when-cross-origin",
      why: "Stops full page URLs (which can contain personal data) leaking to other sites.",
    },
    {
      name: "Permissions-Policy",
      ok: Boolean(headers["permissions-policy"]),
      problem: "missing",
      fix: "Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(self)",
      why: "Turns off device features (camera, microphone, location) the site does not use.",
    },
  ];
  const badHeaders = headerChecks.filter((h) => !h.ok);
  const headerLines = badHeaders.map((h) => h.fix);
  add({
    category: "hardening", id: "security-headers", title: "Security headers are set", severity: badHeaders.some((h) => h.name === "Strict-Transport-Security" || h.name === "Content-Security-Policy") ? "medium" : "low",
    status: badHeaders.length ? "fail" : "pass",
    detail: badHeaders.length
      ? `${badHeaders.length} of ${headerChecks.length} recommended headers are missing or weak: ${badHeaders.map((h) => `${h.name} (${h.problem})`).join("; ")}.`
      : "All recommended security headers are set.",
    evidence: [{ label: "Checked on", value: home.url }, ...headerChecks.map((h) => ({ label: h.name, value: `${headers[h.name.toLowerCase()] || "absent"}${h.ok ? " ✓" : " ✗"}` }))],
    provision: "Best practice; supports Rule 6",
    recommendation: badHeaders.length ? badHeaders.map((h) => `${h.name}: ${h.why}`).join(" ") : "",
    fix: badHeaders.length
      ? `# Add these response headers:
${headerLines.join("\n")}

# nginx (inside server {}):
${badHeaders.map((h) => `add_header ${h.fix.split(": ")[0]} "${h.fix.split(": ").slice(1).join(": ")}" always;`).join("\n")}

# Apache (.htaccess or vhost, needs mod_headers):
${badHeaders.map((h) => `Header always set ${h.fix.split(": ")[0]} "${h.fix.split(": ").slice(1).join(": ")}"`).join("\n")}

# Vercel (vercel.json → "headers": [{ "source": "/(.*)", "headers": [...] }]):
${badHeaders.map((h) => `{ "key": "${h.fix.split(": ")[0]}", "value": "${h.fix.split(": ").slice(1).join(": ").replace(/"/g, '\\"')}" }`).join(",\n")}`
      : "",
  });
  if (isHttps) {
    const mixed = browser
      ? requests.filter((r) => r.url.startsWith("http://")).map((r) => r.url)
      : [...homeHtml.matchAll(/<(script|iframe|img|link|source)[^>]+(src|href)=["'](http:\/\/[^"']+)/gi)].map((m) => m[3]);
    add({
      category: "hardening", id: "mixed-content", title: "No insecure (HTTP) resources", severity: "medium",
      status: mixed.length ? "fail" : "pass", detail: mixed.length ? `${mixed.length} resource(s) load over plain HTTP.` : "No mixed content found.",
      evidence: mixed.slice(0, 5).map((u) => ({ label: "Resource", value: u })), provision: "Best practice; supports Rule 6",
      recommendation: mixed.length ? "Load every resource over HTTPS." : "",
      fix: mixed.length ? `Change http:// to https:// for:\n${mixed.slice(0, 10).join("\n")}\n\n# Or let browsers upgrade them automatically:\nContent-Security-Policy: upgrade-insecure-requests` : "",
    });
  }
  const firstParty = classified.filter((c) => c.party === "first");
  if (firstParty.length) {
    const weak = firstParty.filter((c) => (isHttps && !c.secure) || (/sess|auth|token|sid|login|jwt/i.test(c.name) && !c.httpOnly));
    add({
      category: "hardening", id: "cookie-flags", title: "Cookies use Secure and HttpOnly", severity: "medium",
      status: weak.length ? "fail" : "pass",
      detail: weak.length ? `${weak.length} of ${firstParty.length} first-party cookie(s) lack Secure, or session cookies lack HttpOnly.` : `All ${firstParty.length} first-party cookie(s) have appropriate flags.`,
      evidence: weak.slice(0, 10).map((c) => ({ label: c.name, value: `Secure: ${c.secure ? "yes" : "no"} · HttpOnly: ${c.httpOnly ? "yes" : "no"} · SameSite: ${c.sameSite || "not set"}` })),
      provision: "Best practice; supports Rule 6", recommendation: weak.length ? "Set Secure on all cookies and HttpOnly on session cookies." : "",
      fix: weak.length ? weak.slice(0, 8).map((c) => `Set-Cookie: ${c.name}=<value>; Path=/; Secure;${/sess|auth|token|sid|login|jwt/i.test(c.name) ? " HttpOnly;" : ""} SameSite=Lax`).join("\n") : "",
    });
  }
  const versionLeak = ["server", "x-powered-by", "x-aspnet-version"].map((h) => [h, headers[h]]).filter(([, v]) => v && /\d/.test(v));
  add({
    category: "hardening", id: "version-disclosure", title: "Software versions are not disclosed", severity: "low",
    status: versionLeak.length ? "fail" : "pass", detail: versionLeak.length ? "Response headers reveal software version numbers." : "No version numbers in response headers.",
    evidence: (versionLeak.length ? versionLeak : [["server", headers.server || "absent"]]).map(([h, v]) => ({ label: h, value: v })),
    provision: "Best practice; supports Rule 6", recommendation: versionLeak.length ? "Remove version numbers from Server and X-Powered-By headers." : "",
    fix: versionLeak.length ? "# nginx\nserver_tokens off;\n\n# Apache\nServerTokens Prod\nServerSignature Off\nHeader unset X-Powered-By\n\n# PHP (php.ini)\nexpose_php = Off\n\n# Express\napp.disable('x-powered-by');" : "",
  });
  if (securityTxt) {
    add({
      category: "hardening", id: "security-txt", title: "Security contact published (security.txt)", severity: "low",
      status: securityTxt.found ? "pass" : "fail", detail: securityTxt.found ? "A security.txt with a contact is published." : "No security.txt, so researchers have no clear way to report vulnerabilities.",
      evidence: [{ label: "Checked", value: `${securityTxt.url} → ${securityTxt.status || "error"}` }], provision: "Best practice",
      recommendation: securityTxt.found ? "" : "Publish /.well-known/security.txt with a Contact line.",
      fix: securityTxt.found ? "" : `# File: /.well-known/security.txt
Contact: mailto:security@${siteHost}
Expires: ${new Date(scannedAt.getTime() + 365 * 86_400_000).toISOString().slice(0, 10)}T00:00:00.000Z
Preferred-Languages: en, hi
Policy: https://${siteHost}/security-policy`,
    });
  }

  // ================= Retention =================
  const retentionRe = /retention|retain|how long we (keep|store)|storage period|for (a period of|as long as)/i;
  noticeCheck({
    category: "retention", id: "retention-stated", title: "Retention periods are stated", severity: "medium", penalty: "other",
    status: has(N, retentionRe) ? "pass" : "fail", detail: has(N, retentionRe) ? "The notice explains how long data is kept." : "No retention period was found.",
    evidence: inNotice("Matched text", retentionRe), provision: "Section 8(7); Rule 8", recommendation: has(N, retentionRe) ? "" : "State how long each category of data is kept.",
  });
  const eraseRe = /(eras|delet)[\s\S]{0,200}(withdraw|no longer (required|necessary|needed)|purpose (is|has been) (served|fulfilled))/i;
  noticeCheck({
    category: "retention", id: "erasure-trigger", title: "Data is erased when no longer needed", severity: "medium", penalty: "other",
    status: has(N, eraseRe) ? "pass" : "fail", detail: has(N, eraseRe) ? "The notice commits to erasing data when no longer needed or on withdrawal." : "No commitment to erase data once the purpose is served or consent is withdrawn.",
    evidence: inNotice("Matched text", eraseRe), provision: "Section 8(7)", recommendation: has(N, eraseRe) ? "" : "Commit to erasing data (and making processors erase it) when no longer needed.",
  });
  add({ category: "retention", id: "third-schedule", title: "Inactivity erasure for large platforms", status: isEcommerce || hasAccounts ? "input" : "note", provision: "Section 8(8); Rule 8, Third Schedule", detail: "Applies to e-commerce and social media platforms with 2 crore+ registered users in India and online gaming with 50 lakh+: erase data after 3 years of inactivity, with 48 hours' notice." });

  // ================= Children =================
  const headline = [home.title || "", (homeHtml.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i) || [])[1] || "", stripTags((homeHtml.match(/<h1[\s\S]*?<\/h1>/i) || [])[0])].join(" ");
  const childAudience = has(headline, /\bkids?\b|children|for (students|school)|class (\d|[ivx]+)\b|grade \d|cartoon|nursery|preschool|k-?12|learning app|tuition|coaching/i);
  const childRe = /child(ren)?|minor|under (the age of )?18|below (the age of )?18|parent(al)? consent|guardian/i;
  noticeCheck({
    category: "children", id: "children-notice", title: "Notice addresses children's data", severity: childAudience ? "high" : "medium", penalty: childAudience ? "children" : "other",
    status: has(N, childRe) || pages.children ? "pass" : "fail",
    detail: has(N, childRe) || pages.children ? "Children's or minors' data is addressed." : "The notice does not address data of children (under 18).",
    evidence: pages.children ? [{ label: "Children page", value: pages.children.url }] : inNotice("Matched text", childRe), provision: "Section 9; Rule 10",
    recommendation: has(N, childRe) ? "" : "Say whether you process children's data and how you get verifiable parental consent.",
  });
  if (hasAccounts) {
    const signupHtml = `${pages.signup?.html || ""}${homeHtml}`;
    const ageGate = has(signupHtml, /date of birth|\bdob\b|your age|are you (over|above) 18|18 years|parent|guardian|digilocker/i);
    add({
      category: "children", id: "age-gate", title: "Age check or parental consent at sign-up", severity: childAudience ? "critical" : "medium", penalty: childAudience ? "children" : "other",
      status: ageGate ? "pass" : "fail", detail: ageGate ? "The sign-up flow asks for age or parental details." : "The sign-up flow does not ask for age or parental consent.",
      evidence: [{ label: "Sign-up page", value: pages.signup?.url || "password field on scanned pages" }], provision: "Section 9(1); Rule 10",
      recommendation: ageGate ? "" : "Check age, and obtain verifiable parental consent (for example via DigiLocker) for under-18s.",
    });
  }
  if (childAudience) {
    const ads = trackers.filter((t) => t.group === "advertising" || t.group === "marketing" || t.group === "session_replay");
    add({
      category: "children", id: "child-tracking", title: "No tracking or targeted ads aimed at children", severity: "critical", penalty: "children",
      status: ads.length ? "fail" : "pass",
      detail: ads.length ? `The site appears aimed at children or students, and tracking or advertising tools are active: ${ads.map((t) => t.owner).join(", ")}.` : "The site appears aimed at children; no advertising or behavioural tracking was detected.",
      evidence: [{ label: "Audience signal", value: headline.slice(0, 160) }, ...ads.slice(0, 5).map((t) => ({ label: t.owner, value: t.domains.join(", ") }))],
      provision: "Section 9(2)–(3)", recommendation: ads.length ? "Do not track, monitor behaviour or target ads at children." : "",
    });
  } else {
    add({ category: "children", id: "child-audience", title: "Audience", status: "note", detail: "The site does not appear to be aimed at children, based on its title, description and main heading.", evidence: [{ label: "Checked", value: headline.slice(0, 160) || "(empty)" }], provision: "Section 9" });
  }
  add({ category: "children", id: "disability", title: "Consent of lawful guardians for persons with disability", status: "input", detail: "If relevant, verify that the guardian is appointed by a court, designated authority or local committee.", provision: "Section 9(1); Rule 11", penalty: "children" });
  add({ category: "children", id: "child-exemptions", title: "Check whether an exemption applies", status: "input", detail: "Some classes (healthcare, educational institutions, crèches) and purposes are partly exempt. Confirm before relying on one.", provision: "Section 9(4); Rule 12, Fourth Schedule" });

  // ================= Sharing and transfers =================
  // Vendors that receive data from visitors' browsers, grouped by company.
  const vendorOrderEarly = { advertising: 0, session_replay: 1, marketing: 2, analytics: 3, social: 4, functional: 5, unclassified: 6 };
  const vendorMap = new Map();
  for (const url of observed) {
    const host = hostOf(url);
    if (!host || registrable(host).endsWith(siteHost)) continue;
    let path = "";
    try {
      path = new URL(url).pathname;
    } catch {
      // ignore
    }
    const t = matchTracker(host, trackerDb, path);
    const name = companyOf(t?.owner || registrable(host));
    if (!vendorMap.has(name)) vendorMap.set(name, { name, group: t?.group || "unclassified", domains: new Set(), products: new Set(), requests: 0 });
    const v = vendorMap.get(name);
    v.domains.add(host);
    if (t?.owner && t.owner !== name) v.products.add(t.owner);
    v.requests += 1;
    // A company is listed under its most privacy-relevant use.
    if (t && (vendorOrderEarly[t.group] ?? 9) < (vendorOrderEarly[v.group] ?? 9)) v.group = t.group;
  }
  for (const v of vendorMap.values()) v.groupLabel = GROUP_LABEL[v.group] || "Unclassified third party";
  const vendorOrder = { advertising: 0, session_replay: 1, marketing: 2, analytics: 3, social: 4, functional: 5, unclassified: 6 };
  const vendors = [...vendorMap.values()]
    .map((v) => {
      // Any distinctive word of the company or product name counts, e.g. "Google" or
      // "DoubleClick" for "Google Ads (DoubleClick)". Functional vendors are not checked.
      const generic = /^(inc|ltd|llc|the|and|ads|tag|web|manager|analytics|advertising|pixel|insight|sign|apis|search|static|content|cdn|cloud|solutions|technologies|media|marketing|automation|libraries|hosted|services?|privacy|enhanced|uet|bing)$/i;
      const words = [...new Set(v.name.replace(/[()]/g, " ").split(/[\s/·,-]+/).filter((w) => w.length > 2 && !generic.test(w) && !/\./.test(w)))];
      const checkable = privacy && v.group !== "functional" && v.group !== "unclassified" && words.length;
      const named = checkable ? words.some((w) => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(N)) : null;
      return { ...v, domains: [...v.domains], products: [...v.products], namedInNotice: named };
    })
    .sort((a, b) => vendorOrder[a.group] - vendorOrder[b.group] || b.requests - a.requests);
  const dataVendors = vendors.filter((v) => v.group !== "functional" && v.group !== "unclassified");
  add({
    category: "sharing", id: "vendors", title: "Vendors receiving data from your site", status: "note",
    detail: `${vendors.length} third-party compan${vendors.length === 1 ? "y" : "ies"} received requests from visitors' browsers ${browser ? "on first load" : "(from the page source)"}${dataVendors.length ? `, including ${dataVendors.length} for advertising, analytics, marketing or recording: ${dataVendors.map((v) => v.name).join(", ")}` : ""}.`,
    evidence: vendors.slice(0, 30).map((v) => ({ label: `${v.name} · ${v.groupLabel}`, value: `${v.domains.join(", ")}${v.namedInNotice === true ? " · named in notice" : v.namedInNotice === false ? " · not named in notice" : ""}` })),
    provision: "Sections 8(1)–(2), 11(1)(b)",
  });
  if (privacy && dataVendors.length) {
    const unnamed = dataVendors.filter((v) => v.namedInNotice === false);
    add({
      category: "sharing", id: "vendors-in-notice", title: "Notice identifies the vendors that receive data", severity: "medium", penalty: "other",
      status: unnamed.length ? "fail" : "pass",
      detail: unnamed.length
        ? `${unnamed.length} of ${dataVendors.length} advertising, analytics, marketing or recording vendors are not named or described in the notice: ${unnamed.map((v) => v.name).join(", ")}. Users can ask for the identities of everyone their data is shared with.`
        : "Every advertising, analytics, marketing and recording vendor detected is named in the notice.",
      evidence: dataVendors.map((v) => ({ label: v.name, value: v.namedInNotice ? "named in notice" : "not found in notice" })),
      provision: "Sections 5(1)(i), 11(1)(b)", recommendation: unnamed.length ? "List these vendors (or clear categories of them) and what they receive, in the notice or cookie policy." : "",
    });
  }
  // The site must be the one sharing ("we share…", "your data may be disclosed to…"),
  // not a request for the reader to send information.
  const sharingRe = /\b(we|us|our company)\b[^.]{0,30}\b(share|disclose|transfer|provide|sell|make available)s?\b[^.]{0,60}\b(data|information|details)\b|\b(your|personal)\b[^.]{0,30}\b(data|information|details)\b[^.]{0,40}\b(may be |is |are |will be )?(shared|disclosed|transferred|made available)\b|\b(service providers?|data processors?|sub-?processors?)\b[^.]{0,80}\b(data|information)\b/i;
  noticeCheck({
    category: "sharing", id: "sharing-disclosed", title: "Explains who data is shared with", severity: thirdPartyHosts.size ? "high" : "medium", penalty: "other",
    status: has(N, sharingRe) ? "pass" : "fail", detail: has(N, sharingRe) ? "Sharing with third parties or service providers is described." : "The notice does not say who personal data is shared with.",
    evidence: inNotice("Matched text", sharingRe), provision: "Sections 5(1)(i), 11(1)(b)", recommendation: has(N, sharingRe) ? "" : "Describe the categories of recipients; users can ask for their identities.",
  });
  const transferRe = /outside india|cross[- ]border|transfer(red)? (to|outside)|other countries|servers (located )?(in|outside)|international transfer/i;
  noticeCheck({
    category: "sharing", id: "transfers", title: "Says whether data leaves India", severity: "medium", penalty: "other",
    status: has(N, transferRe) ? "pass" : "fail", detail: has(N, transferRe) ? "The notice addresses where data is stored or transferred." : "The notice does not say whether data is processed outside India.",
    evidence: inNotice("Matched text", transferRe), provision: "Section 16; Rule 15", recommendation: has(N, transferRe) ? "" : "State where data is processed and avoid restricted countries.",
  });
  add({ category: "sharing", id: "processor-contracts", title: "Valid contracts with every processor", status: "input", detail: "Engage hosting, analytics, CRM, messaging and payment vendors only under valid contracts.", provision: "Section 8(1)–(2)" });
  add({ category: "sharing", id: "localisation", title: "Sector rules on storing data in India", status: "input", detail: "Stricter sector rules still apply, such as RBI storage of payment data in India.", provision: "Section 16(2)" });

  // ================= Accountability =================
  add({ category: "accountability", id: "accuracy", title: "Accuracy of data used for decisions", status: "input", detail: "Ensure completeness, accuracy and consistency where data is used for decisions or shared with another Data Fiduciary.", provision: "Section 8(3)" });
  add({ category: "accountability", id: "toms", title: "Policies, training and records", status: "input", detail: "Maintain policies, training, data maps and records that show compliance.", provision: "Section 8(4)" });
  add({ category: "accountability", id: "sdf", title: "Significant Data Fiduciary duties (if notified)", status: "input", penalty: "sdf", provision: "Section 10; Rule 13", detail: "If notified: DPO based in India, independent data auditor, annual Data Protection Impact Assessment and audit, algorithm checks and any localisation directions." });

  // ================= Applicability =================
  const indiaSignals = found(allText + home.url, [
    [".in domain", /\.(in|co\.in|org\.in|net\.in|gov\.in)(\/|$)/i], ["rupee prices", /₹|\bINR\b|\bRs\.?\s?\d/], ["+91 numbers", /\+91[\s-]?\d/],
    ["Indian address", /\b(india|bharat)\b/i], ["GSTIN / CIN", /\bGSTIN\b|\b[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}\b/],
  ]);
  add({ category: "scope", id: "applicability", title: "Does the Act apply?", status: "note", detail: indiaSignals.length ? `India-facing signals: ${indiaSignals.join(", ")}. The Act covers processing in India and processing connected with offering goods or services in India.` : "No clear India-facing signals found. The Act still applies if you process data in India or serve people in India.", provision: "Section 3" });
  if (privacy) {
    const spdi = has(N, /sensitive personal data or information|\bSPDI\b|section 43A/i);
    add({
      category: "scope", id: "legacy-law", title: "Not relying on the old SPDI rules", severity: "low", penalty: "other",
      status: spdi ? "fail" : "pass", detail: spdi ? "The notice relies on the IT (SPDI) Rules, 2011 / Section 43A, which the DPDP Act omits." : "No reliance on the old SPDI regime.",
      evidence: spdi ? [{ label: "Matched text", value: snippet(N, /sensitive personal data or information|\bSPDI\b|section 43A/i) }] : [], provision: "Section 44(2)",
      recommendation: spdi ? "Replace SPDI wording with DPDP concepts." : "",
    });
    if (has(N, /\bGDPR\b|general data protection regulation/i) && !has(N, /digital personal data protection|\bDPDP/i)) {
      add({ category: "scope", id: "gdpr-only", title: "Notice written for GDPR only", severity: "low", penalty: "other", status: "fail", detail: "The notice refers to the EU GDPR but not the DPDP Act, whose requirements differ.", evidence: [{ label: "Matched text", value: snippet(N, /GDPR|general data protection regulation/i) }], provision: "Sections 5–7, 14", recommendation: "Add an India / DPDP section." });
    }
  }
  if (mode === "http" && stripTags(homeHtml).length < 500) {
    add({ category: "scope", id: "js-rendered", title: "Site is built with JavaScript", status: "note", detail: "The browser could not be used for this scan and the page has little server HTML, so some results may be incomplete.", provision: "Scan limitation" });
  }

  // ================= Related laws =================
  add({ category: "related", id: "cert-in", title: "CERT-In Directions, 2022", status: "input", provision: "CERT-In Directions under s. 70B(6), IT Act", detail: "Report specified cyber incidents to CERT-In within 6 hours, keep ICT logs for 180 days in India, and sync clocks with NIC/NPL servers." });
  if (isEcommerce) {
    const gro = has(allText, /grievance officer/i);
    add({ category: "related", id: "ecommerce-rules", title: "E-commerce grievance officer and seller details", severity: "medium", penalty: "other", status: gro ? "pass" : "fail", detail: gro ? "A grievance officer is named on this e-commerce site." : "This looks like an e-commerce site but no grievance officer was found.", evidence: [{ label: "Matched text", value: snippet(allText, /grievance officer/i) || "none" }], provision: "Consumer Protection (E-Commerce) Rules, 2020, Rule 4", recommendation: gro ? "" : "Display the grievance officer's name, designation and contact; acknowledge complaints in 48 hours and resolve within a month." });
  }
  if (hasUgc) {
    const gro = has(allText, /grievance officer/i);
    add({ category: "related", id: "intermediary-rules", title: "Intermediary grievance officer", severity: "low", penalty: "other", status: gro ? "pass" : "fail", detail: gro ? "A grievance officer is named." : "The site hosts user content but no grievance officer was found.", evidence: [], provision: "IT (Intermediary Guidelines) Rules, 2021, Rule 3", recommendation: gro ? "" : "If you are an intermediary, publish a Grievance Officer's name and contact." });
  }

  if (blockedByNotice.length) {
    const nf = findings.find((f) => f.id === "notice-found");
    nf.detail += ` Without a notice, ${blockedByNotice.length} other requirements are also unmet; they are counted once here instead of as separate gaps.`;
    nf.evidence.push({ label: "Your notice must cover", value: blockedByNotice.join("; ") });
    nf.recommendation = "Publish a privacy notice covering: itemised data and purposes, how to withdraw consent, how to complain to the Data Protection Board, rights (access, correction, erasure, nomination) and how to request them, retention, children's data, who data is shared with and where it is processed.";
  }

  return {
    ...summarise(findings, { scannedAt, trackers, cookies: classified, thirdPartyHosts: [...thirdPartyHosts], vendors }),
    privacyNotice: {
      state: noticeState,
      label: { found: "Found", unrecognised: "Found but content not recognised", unreadable: "Found but could not be read", missing: "Not found" }[noticeState],
      url: (pages.privacy || unconfirmedNotice)?.url || null,
    },
  };
}

function summarise(findings, { scannedAt, trackers, cookies, thirdPartyHosts, vendors }) {
  const scored = findings.filter((f) => f.status === "pass" || f.status === "fail");
  const total = scored.reduce((s, f) => s + SEVERITY_WEIGHT[f.severity], 0);
  const earned = scored.filter((f) => f.status === "pass").reduce((s, f) => s + SEVERITY_WEIGHT[f.severity], 0);
  const score = total ? Math.round((earned / total) * 100) : 0;
  const fails = findings.filter((f) => f.status === "fail");
  const bySeverity = (s) => fails.filter((f) => f.severity === s).length;
  const counts = {
    pass: findings.filter((f) => f.status === "pass").length,
    fail: fails.length,
    input: findings.filter((f) => f.status === "input").length,
    note: findings.filter((f) => f.status === "note").length,
    critical: bySeverity("critical"),
    high: bySeverity("high"),
    medium: bySeverity("medium"),
    low: bySeverity("low"),
  };
  const risk =
    counts.critical > 0 ? "Critical" : counts.high >= 2 || score < 50 ? "High" : counts.high === 1 || score < 75 ? "Medium" : "Low";
  const order = { critical: 0, high: 1, medium: 2, low: 3 };
  const priorities = [...fails]
    .sort((a, b) => order[a.severity] - order[b.severity] || (PENALTY_BANDS[b.penalty]?.crore || 0) - (PENALTY_BANDS[a.penalty]?.crore || 0))
    .map((f, i) => ({ rank: i + 1, id: f.id, title: f.title, severity: f.severity, recommendation: f.recommendation, category: f.category }));
  const bands = [...new Set(fails.map((f) => f.penalty).filter(Boolean))].map((k) => ({ key: k, ...PENALTY_BANDS[k] })).sort((a, b) => b.crore - a.crore);

  return {
    findings,
    categories: CATEGORIES.filter((c) => findings.some((f) => f.category === c.id)),
    score,
    scoreFormula: {
      earned,
      total,
      text: `Score = weight of passed checks ÷ weight of all verified checks = ${earned} ÷ ${total} = ${score}%. Weights: Critical 5, High 3, Medium 2, Low 1. ${counts.input} 'Needs your input' items and ${counts.note} notes are not scored.`,
    },
    risk,
    counts,
    priorities,
    penaltyExposure: {
      highest: bands[0] || null,
      bands,
      table: PENALTY_TABLE.map((row) => {
        const gaps = fails.filter((f) => f.penalty === row.key);
        const inputs = findings.filter((f) => f.status === "input" && f.penalty === row.key);
        return {
          ...row,
          gaps: gaps.map((f) => f.title),
          inputs: inputs.map((f) => f.title),
          status: gaps.length ? "Gaps found" : inputs.length ? "Needs your input" : row.scannable ? "No gaps found" : "Not assessable from a website",
        };
      }),
      note: "Penalties are imposed per instance by the Data Protection Board after an inquiry, considering the nature, gravity and duration of the breach. The amounts are maximums for each type of breach, not an estimate and not additive.",
    },
    daysToDeadline: daysBetween(scannedAt, CORE_DEADLINE),
    deadline: CORE_DEADLINE,
    trackers,
    cookies,
    thirdPartyHosts,
    vendors,
  };
}
