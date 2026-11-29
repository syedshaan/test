// DPDP Act, 2023 + DPDP Rules, 2025 reference data and the full set of checks run
// against a public website. Every obligation is listed: those that can be observed on
// public pages are tested; the rest are returned as "manual" items so the report is
// complete. Findings are indicators from a public-page scan only, not legal conclusions.

export const DPDP_SOURCES = [
  {
    label: "Digital Personal Data Protection Act, 2023 (Gazette text, via PRS)",
    url: "https://prsindia.org/files/bills_acts/acts_parliament/2023/Digital_Personal_Data_Protection_Act,_2023.pdf",
  },
  {
    label: "PIB: Government notifies DPDP Rules, 2025 (14 Nov 2025)",
    url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2190014",
  },
  {
    label: "MeitY: DPDP Rules, 2025",
    url: "https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025",
  },
];

export const DPDP_COMMENCEMENT = [
  { date: "2025-11-13", label: "Rules notified. Rules 1, 2 and 17–21 (Data Protection Board) in force" },
  { date: "2026-11-13", label: "Rule 4: registration and obligations of Consent Managers" },
  {
    date: "2027-05-13",
    label: "Rules 3 and 5–16, 22 and 23: notice, security, breach intimation, retention, contact details, children, rights, transfers",
  },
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

export const CATEGORIES = [
  { id: "scope", label: "Applicability and governing law" },
  { id: "notice", label: "Privacy notice (s. 5, Rule 3)" },
  { id: "consent", label: "Consent and legitimate uses (ss. 6–7, Rule 4)" },
  { id: "cookies", label: "Cookies and tracking" },
  { id: "rights", label: "Data Principal rights (ss. 11–14, Rule 14)" },
  { id: "contact", label: "Contact and grievance redressal (ss. 8(9), 8(10), 13, Rule 9)" },
  { id: "security", label: "Security safeguards and breaches (ss. 8(5), 8(6), Rules 6–7)" },
  { id: "retention", label: "Retention and erasure (s. 8(7)–(8), Rule 8)" },
  { id: "children", label: "Children and persons with disability (s. 9, Rules 10–12)" },
  { id: "sharing", label: "Processors, sharing and transfers (ss. 8(1)–(2), 11(1)(b), 16, Rule 15)" },
  { id: "accountability", label: "Accountability and Significant Data Fiduciaries (ss. 8(3)–(4), 10, Rule 13)" },
  { id: "related", label: "Related Indian laws for websites" },
];

const PENALTY = {
  security: "Up to ₹250 crore (s. 8(5))",
  breach: "Up to ₹200 crore (s. 8(6))",
  children: "Up to ₹200 crore (s. 9)",
  sdf: "Up to ₹150 crore (s. 10)",
  other: "Up to ₹50 crore (residuary)",
};

const TRACKERS = [
  { name: "Google Analytics / Tag Manager", pattern: /googletagmanager\.com|google-analytics\.com|gtag\(|analytics\.js/i, ads: false },
  { name: "Google Ads / DoubleClick", pattern: /doubleclick\.net|googleadservices\.com|googlesyndication\.com|adservice\.google/i, ads: true },
  { name: "Meta (Facebook) Pixel", pattern: /connect\.facebook\.net|fbq\(|facebook\.com\/tr/i, ads: true },
  { name: "LinkedIn Insight", pattern: /snap\.licdn\.com|px\.ads\.linkedin\.com/i, ads: true },
  { name: "X (Twitter) Pixel", pattern: /static\.ads-twitter\.com|analytics\.twitter\.com/i, ads: true },
  { name: "TikTok Pixel", pattern: /analytics\.tiktok\.com/i, ads: true },
  { name: "Snap Pixel", pattern: /sc-static\.net\/scevent/i, ads: true },
  { name: "Taboola / Outbrain", pattern: /taboola\.com|outbrain\.com/i, ads: true },
  { name: "Criteo", pattern: /criteo\.(com|net)/i, ads: true },
  { name: "Microsoft Clarity", pattern: /clarity\.ms/i, replay: true },
  { name: "Microsoft (Bing) UET", pattern: /bat\.bing\.com/i, ads: true },
  { name: "Hotjar", pattern: /hotjar\.com/i, replay: true },
  { name: "FullStory", pattern: /fullstory\.com/i, replay: true },
  { name: "LogRocket", pattern: /logrocket/i, replay: true },
  { name: "Smartlook", pattern: /smartlook/i, replay: true },
  { name: "Mouseflow", pattern: /mouseflow/i, replay: true },
  { name: "Mixpanel", pattern: /mixpanel/i },
  { name: "Segment", pattern: /cdn\.segment\.com/i },
  { name: "Amplitude", pattern: /amplitude\.com/i },
  { name: "Heap", pattern: /heap(analytics|-api)\.com/i },
  { name: "HubSpot", pattern: /js\.hs-scripts\.com|hs-analytics\.net/i },
  { name: "CleverTap", pattern: /clevertap/i },
  { name: "MoEngage", pattern: /moengage/i },
  { name: "WebEngage", pattern: /webengage/i },
  { name: "Yandex Metrica", pattern: /mc\.yandex\.ru/i },
];

const CONSENT_TOOLS =
  /onetrust|cookielaw\.org|cookiebot|cookieyes|usercentrics|didomi|termly|iubenda|osano|quantcast|trustarc|complianz|cookie-?script|cookieconsent|cookie-consent|klaro|consentmanager|accept (all )?cookies|manage (cookie )?(preferences|settings)|cookie (preferences|settings)/i;
const CONSENT_GATING =
  /<script[^>]+type=["']text\/plain["'][^>]*(data-cookie|data-category|data-consent|cookieconsent|data-usercentrics)|<script[^>]+(data-cookieconsent|data-category|data-cookiecategory|data-usercentrics|class=["'][^"']*optanon-category)/i;
const NON_ESSENTIAL_COOKIES = /^(_ga|_gid|_gat|_gcl|_fbp|_fbc|fr$|_hj|_clck|_clsk|ajs_|mp_|_uet|IDE|test_cookie|_ttp|_scid|_pin_unauth|li_|bcookie|amplitude|__hs|hubspotutk)/i;
const INDIAN_LANGUAGES =
  /hreflang=["'](hi|bn|ta|te|mr|gu|kn|ml|or|pa|as|ur|sa|ks|sd|ne|kok|mai|mni|sat|doi|brx)(-in)?["']|[\u0900-\u097F\u0980-\u09FF\u0A00-\u0A7F\u0A80-\u0AFF\u0B00-\u0B7F\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F\u0600-\u06FF]{3,}/;

const has = (text, pattern) => pattern.test(text || "");
const count = (text, patterns) => patterns.filter(([, p]) => p.test(text || "")).map(([name]) => name);

function stripTags(html) {
  return (html || "").replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
}

function forms(html) {
  return [...(html || "").matchAll(/<form\b[\s\S]*?<\/form>/gi)].map((m) => m[0]);
}

function collectsPersonalData(formHtml) {
  return /<input[^>]+(type=["']?(email|tel|password)|name=["'][^"']*(name|email|phone|mobile|address|dob|birth|pan|aadhaar)[^"']*["'])/i.test(formHtml);
}

export function runChecks(scan) {
  const { home, privacy, pages = [], httpRedirectsToHttps = null, securityTxt = null } = scan;
  const findings = [];
  const add = (category, id, title, status, detail, provision, recommendation = "", extra = {}) =>
    findings.push({ category, id, title, status, detail, provision, recommendation, ...extra });

  const N = privacy?.text || "";
  const page = (kind) => pages.find((p) => p.kind === kind);
  const allHtml = [home.html, privacy?.html || "", ...pages.map((p) => p.html)].join("\n");
  const allText = [home.text, N, ...pages.map((p) => p.text)].join("\n");
  const homeHost = new URL(home.url).hostname.replace(/^www\./, "");
  const isHttps = home.url.startsWith("https://");
  const headers = home.headers || {};
  const setCookies = home.setCookies || [];
  const allForms = [home.html, ...pages.map((p) => p.html)].flatMap(forms);
  const pdForms = allForms.filter(collectsPersonalData);
  const hasAccounts = Boolean(page("signup") || page("login")) || /<input[^>]+type=["']?password/i.test(allHtml);
  const isEcommerce = has(allText, /add to (cart|bag)|checkout|buy now|shopping (cart|bag)|place order|cash on delivery/i);
  const hasUgc = has(allHtml, /<textarea|leave a (comment|reply)|post a comment|upload (your|a) (file|photo|video)|community forum|write a review/i);
  const notice = Boolean(privacy);

  // ---------- Applicability and governing law ----------
  const visibleText = stripTags(home.html).trim();
  if (visibleText.length < 500 && /<div[^>]+id=["'](root|app|__next|__nuxt)["']|<app-root|data-reactroot/i.test(home.html)) {
    add("scope", "js-rendered", "Site content is rendered by JavaScript", "warn",
      "The homepage returns very little text in its HTML and builds its content in the browser. This scan reads server HTML only, so links, banners and forms added by JavaScript were not seen and many results may be incomplete.",
      "Scan limitation", "Use server-side rendering or static pre-rendering for legal pages (privacy notice, terms, contact), and review this report manually.");
  }
  const indiaSignals = count(allText + home.url, [
    [".in domain", /\.(in|co\.in|org\.in|net\.in|gov\.in)(\/|$)/i],
    ["rupee prices", /₹|\bINR\b|\bRs\.?\s?\d/],
    ["+91 phone numbers", /\+91[\s-]?\d/],
    ["Indian address or PIN code", /\b(india|bharat)\b|\b[1-8]\d{2}\s?\d{3}\b.*(delhi|mumbai|bengaluru|bangalore|chennai|kolkata|hyderabad|pune|gurugram|noida)/i],
    ["GSTIN / CIN", /\bGSTIN\b|\b[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}\b/],
  ]);
  add(
    "scope",
    "applicability",
    "The DPDP Act is likely to apply",
    "info",
    indiaSignals.length
      ? `Signals that the site serves people in India: ${indiaSignals.join(", ")}. The Act covers digital personal data processed in India, and processing outside India connected with offering goods or services in India.`
      : "No clear India-facing signals were found. The Act still applies if you process personal data in India or offer goods or services to people in India.",
    "Section 3"
  );
  if (notice) {
    const mentionsDpdp = has(N, /digital personal data protection|\bDPDP/i);
    add("scope", "notice-dpdp", "Notice refers to the DPDP Act, 2023", mentionsDpdp ? "pass" : "warn",
      mentionsDpdp ? "The notice refers to the DPDP Act / Rules." : "The notice does not mention the DPDP Act, 2023 or the DPDP Rules, 2025.",
      "Sections 5–6; Rule 3", mentionsDpdp ? "" : "Update the notice for the DPDP Act, 2023 and the DPDP Rules, 2025.");
    const legacy = has(N, /sensitive personal data or information|\bSPDI\b|section 43A|reasonable security practices and procedures and sensitive/i);
    add("scope", "legacy-law", "No reliance on the repealed SPDI regime", legacy ? "warn" : "pass",
      legacy
        ? "The notice relies on the IT (SPDI) Rules, 2011 / Section 43A of the IT Act. Section 44(2) of the DPDP Act omits Section 43A, and this regime falls away as the Act commences."
        : "The notice does not rely on the SPDI Rules or Section 43A.",
      "Section 44(2)", legacy ? "Replace SPDI / Section 43A wording with DPDP Act concepts (Data Fiduciary, Data Principal, consent, legitimate uses)." : "");
    const gdprOnly = has(N, /\bGDPR\b|general data protection regulation/i) && !has(N, /digital personal data protection|\bDPDP/i);
    if (gdprOnly) {
      add("scope", "gdpr-only", "Notice written for GDPR only", "warn",
        "The notice refers to the EU GDPR but not to the DPDP Act. DPDP requirements differ, for example no general 'legitimate interests' ground, a Data Protection Board complaint route and nomination rights.",
        "Sections 5–7, 14", "Add an India / DPDP section or a separate India notice.");
    }
  }

  // ---------- Privacy notice ----------
  add("notice", "notice-found", "Privacy notice published", notice ? "pass" : "fail",
    notice ? `A privacy notice was found at ${privacy.url}.` : "No privacy notice was found on the homepage links or at common paths.",
    "Section 5(1); Rule 3", notice ? "" : "Publish a privacy notice and link it wherever personal data is collected.", { maxPenalty: PENALTY.other });
  const linkedFromHome = notice && privacy.viaHomeLink;
  add("notice", "notice-linked", "Notice linked from the homepage", linkedFromHome ? "pass" : notice ? "warn" : "fail",
    linkedFromHome ? "The homepage links to the privacy notice." : notice ? "The notice exists but no link to it was found on the homepage." : "No privacy notice link on the homepage.",
    "Section 5(1); Rule 3", linkedFromHome ? "" : "Add a visible 'Privacy notice' link to the header or footer of every page.");

  if (notice) {
    const termsUrl = page("terms")?.url;
    const standalone = !/terms|conditions|tos|legal\/?$/i.test(new URL(privacy.url).pathname) && privacy.url !== termsUrl;
    add("notice", "notice-standalone", "Notice is standalone", standalone ? "pass" : "warn",
      standalone ? "The privacy notice is a separate page from the terms of use." : "The privacy content appears to sit inside the terms of use or a general legal page.",
      "Rule 3", standalone ? "" : "Rule 3 requires a notice that is understandable independently of any other information. Publish it as its own document.");

    const dataTypes = count(N, [
      ["name", /\bname\b/i], ["email", /e-?mail/i], ["phone / mobile", /phone|mobile/i], ["address", /\baddress\b/i],
      ["location", /location|geolocation|gps/i], ["IP / device data", /ip address|device (id|identifier|information)|browser type/i],
      ["payment / bank", /payment|card (number|details)|bank account|upi/i], ["government IDs", /aadhaar|\bPAN\b|passport|voter id|driving licen/i],
      ["date of birth / age", /date of birth|\bage\b/i], ["photos / biometrics", /photo|image|biometric|face/i],
      ["cookies / usage data", /cookies?|usage data|log (data|files)/i], ["health / financial", /health|medical|income|financial information/i],
    ]);
    add("notice", "itemised-data", "Itemised description of personal data", dataTypes.length >= 4 ? "pass" : dataTypes.length ? "warn" : "fail",
      dataTypes.length ? `Data categories mentioned: ${dataTypes.join(", ")}.` : "No categories of personal data were identified in the notice.",
      "Section 5(1)(i); Rule 3",
      dataTypes.length >= 4 ? "" : "List each item of personal data you collect, in a separate itemised list.", { maxPenalty: PENALTY.other });

    const purposes = count(N, [
      ["providing the service", /to provide|deliver (the|our) (service|product)|fulfil(l)? (your )?order/i],
      ["account management", /creat(e|ing) (and manag(e|ing) )?(your )?account|registration/i],
      ["payments", /process(ing)? (your )?payments?/i], ["customer support", /customer (support|service)|respond to (your )?(queries|requests)/i],
      ["marketing", /marketing|promotional|newsletter|offers/i], ["analytics", /analytics|improve (our|the) (service|website|product)/i],
      ["legal compliance", /comply with (applicable )?(law|legal)|legal obligation/i], ["security / fraud", /fraud|security purposes|prevent (misuse|abuse)/i],
    ]);
    const purposeWord = has(N, /purpose/i);
    add("notice", "itemised-purpose", "Specified purposes and the services they enable",
      purposeWord && purposes.length >= 3 ? "pass" : purposes.length ? "warn" : "fail",
      purposes.length ? `Purposes described: ${purposes.join(", ")}.` : "No specific purposes of processing were identified.",
      "Section 5(1)(i); Rule 3",
      purposeWord && purposes.length >= 3 ? "" : "State the specific purpose of each item of data and give an itemised description of the goods, services or uses it enables.", { maxPenalty: PENALTY.other });

    const withdraw = has(N, /withdraw(al of|ing)?\s+(the |your |such |any |this )?consent|consent[^.]{0,60}(withdraw|revoke)|revoke (the |your )?consent/i);
    const withdrawMethod = withdraw && has(N, /withdraw[\s\S]{0,300}(email|e-mail|write to|click|link|settings|form|contact us|unsubscribe)/i);
    add("notice", "notice-withdrawal", "Notice explains how to withdraw consent", withdrawMethod ? "pass" : withdraw ? "warn" : "fail",
      withdrawMethod ? "The notice explains withdrawal of consent and how to do it." : withdraw ? "Withdrawal of consent is mentioned but no method (link, email or setting) was found." : "The notice does not explain how to withdraw consent.",
      "Sections 5(1)(ii), 6(4); Rule 3",
      withdrawMethod ? "" : "Give a communication link (website / app) or other means to withdraw consent, as easy as giving consent.", { maxPenalty: PENALTY.other });

    const board = has(N, /data protection board/i);
    add("notice", "notice-board", "Notice explains how to complain to the Data Protection Board", board ? "pass" : "fail",
      board ? "The notice mentions the Data Protection Board of India." : "The notice does not tell users how to complain to the Data Protection Board of India.",
      "Section 5(1)(iii); Rule 3", board ? "" : "Explain how to complain to the Board (it operates as a digital office with an online platform).", { maxPenalty: PENALTY.other });

    const readable = (() => {
      const sentences = N.split(/[.!?]\s+/).filter((s) => s.split(/\s+/).length > 3);
      const avg = sentences.length ? N.split(/\s+/).length / sentences.length : 0;
      return { avg: Math.round(avg), words: N.split(/\s+/).length };
    })();
    add("notice", "plain-language", "Clear and plain language", readable.avg <= 28 ? "pass" : "warn",
      `About ${readable.words.toLocaleString("en-IN")} words, averaging ${readable.avg} words per sentence.`,
      "Section 6(3); Rule 3", readable.avg <= 28 ? "" : "Shorten sentences and use plain language, headings and lists so the notice is understandable on its own.");

    add("notice", "last-updated", "Notice shows when it was last updated", has(N, /last (updated|revised|modified)|effective (date|from)|updated on/i) ? "pass" : "info",
      has(N, /last (updated|revised|modified)|effective (date|from)|updated on/i) ? "The notice shows a last-updated or effective date." : "No last-updated date was found. This is good practice, not a specific requirement.",
      "Good practice");
  }
  const languages = INDIAN_LANGUAGES.test(home.html) || INDIAN_LANGUAGES.test(privacy?.html || "");
  add("notice", "languages", "Notice available in English or an Eighth Schedule language", languages ? "pass" : "warn",
    languages ? "An Indian-language version or language switcher was detected." : "No Indian-language version or language option was detected. The Act requires giving the Data Principal the option to read the notice and consent request in English or any Eighth Schedule language.",
    "Sections 5(3), 6(3)", languages ? "" : "Offer the notice and consent request in the languages your users use (for example Hindi and regional languages).");
  add("notice", "legacy-consent", "Notice to users who consented before commencement", "manual",
    "Cannot be checked from public pages.",
    "Section 5(2)", "If you hold data collected on consent before the Act commenced, send those users a notice as soon as reasonably practicable. You may keep processing until they withdraw consent.");

  // ---------- Consent ----------
  const implied = allText.match(
    /by (using|continuing|browsing|accessing|visiting)[^.]{0,80}\b(you|users?)\b[^.]{0,20}\b(agree|consent)[^.]{0,120}\b(collect|process|use|shar|privacy|cookies|personal|information|data)[^.]{0,80}/i
  );
  add("consent", "implied-consent", "No 'by using this site you agree' consent", implied ? "fail" : "pass",
    implied ? `Found: "${implied[0].trim().slice(0, 180)}". Consent must be a clear affirmative action; continued use is not consent.` : "No implied-consent wording was found.",
    "Section 6(1)", implied ? "Replace implied consent with a specific opt-in (for example an unticked checkbox or an 'I agree' button) for each purpose." : "", { maxPenalty: PENALTY.other });

  const checkboxes = [...allHtml.matchAll(/<input[^>]+type=["']?checkbox[^>]*>[\s\S]{0,300}/gi)].map((m) => m[0]);
  const preTicked = checkboxes.filter((c) => /\schecked(\s|=|>|\/)/i.test(c.split(">")[0] + ">") && /consent|agree|marketing|newsletter|offers|promotional|whatsapp|sms|privacy|terms/i.test(stripTags(c)));
  add("consent", "pre-ticked", "No pre-ticked consent boxes", preTicked.length ? "fail" : checkboxes.length ? "pass" : "info",
    preTicked.length ? `${preTicked.length} pre-ticked consent or marketing checkbox(es) found.` : checkboxes.length ? "Consent checkboxes found are not pre-ticked." : "No checkboxes found on the pages scanned.",
    "Section 6(1)", preTicked.length ? "Leave consent boxes unticked so the user must actively opt in." : "", { maxPenalty: PENALTY.other });

  const bundled = checkboxes.filter((c) => {
    const t = stripTags(c);
    return /terms|conditions/i.test(t) && /marketing|promotional|offers|newsletter|whatsapp|sms|third part/i.test(t);
  });
  add("consent", "bundled", "Consent is specific, not bundled", bundled.length ? "fail" : checkboxes.length ? "pass" : "info",
    bundled.length ? "A single checkbox combines acceptance of terms with marketing or third-party sharing." : checkboxes.length ? "No bundled consent checkboxes found." : "No consent checkboxes found to assess.",
    "Section 6(1)", bundled.length ? "Ask for separate consent for each purpose. Do not make marketing a condition of using the service." : "", { maxPenalty: PENALTY.other });

  if (pdForms.length) {
    const withNotice = pdForms.filter((f) => /privacy|personal data|data protection/i.test(f));
    add("consent", "form-notice", "Notice given where personal data is collected",
      withNotice.length === pdForms.length ? "pass" : withNotice.length ? "warn" : "fail",
      `${pdForms.length} form(s) collect personal data; ${withNotice.length} show a privacy notice or link at the point of collection.`,
      "Section 5(1)", withNotice.length === pdForms.length ? "" : "Accompany or precede every request for personal data with the notice (or a clear link to it).", { maxPenalty: PENALTY.other });
  } else {
    add("consent", "form-notice", "Notice given where personal data is collected", "info",
      "No forms collecting personal data were found on the pages scanned (forms built in JavaScript may not be visible).", "Section 5(1)");
  }

  const withdrawEase = has(allHtml, /unsubscribe|manage (your )?(preferences|consent)|cookie (settings|preferences)|privacy (settings|choices)|withdraw (your )?consent|opt[- ]out|do not sell/i);
  add("consent", "withdraw-ease", "Easy way to withdraw consent", withdrawEase ? "pass" : "warn",
    withdrawEase ? "A preferences, opt-out or withdrawal option was found." : "No link or setting to manage or withdraw consent was found on the pages scanned.",
    "Section 6(4)", withdrawEase ? "" : "Provide a visible 'Manage consent' or 'Withdraw consent' option that is as easy as giving consent.", { maxPenalty: PENALTY.other });

  if (notice) {
    const li = has(N, /legitimate interest/i);
    add("consent", "legitimate-interest", "No reliance on 'legitimate interests'", li ? "warn" : "pass",
      li ? "The notice relies on 'legitimate interests'. The DPDP Act has no general legitimate-interests ground; processing without consent is allowed only for the 'certain legitimate uses' listed in Section 7." : "The notice does not rely on a general legitimate-interests ground.",
      "Sections 4 and 7", li ? "Map each non-consent purpose to a specific Section 7 legitimate use, or obtain consent." : "");
    add("consent", "consent-manager", "Consent Manager option", has(N, /consent manager/i) ? "pass" : "info",
      has(N, /consent manager/i) ? "The notice mentions Consent Managers." : "No mention of Consent Managers. Using one is optional; registered Consent Managers (Indian companies) operate under Rule 4 from 13 Nov 2026.",
      "Section 6(7)–(9); Rule 4");
  }
  add("consent", "request-contact", "Consent request gives contact details and language option", "manual",
    "Partly visible only. Each consent request must be in clear and plain language, offer English or an Eighth Schedule language, and give the contact details of the DPO or authorised person.",
    "Section 6(3)", "Check every consent screen (sign-up, checkout, app permissions) for these three elements.");
  add("consent", "consent-records", "Proof of notice and consent kept", "manual",
    "Cannot be checked from public pages.",
    "Section 6(10)", "Keep verifiable records of the notice shown and the consent given (time, version, purposes), because the Data Fiduciary bears the burden of proof.");
  add("consent", "withdraw-effect", "Processing stops after withdrawal", "manual",
    "Cannot be checked from public pages.",
    "Section 6(6)", "After withdrawal, stop processing within a reasonable time and make your Data Processors stop too, unless the law requires otherwise.");
  add("consent", "data-minimisation", "Only necessary data is collected", "manual",
    pdForms.length ? `Review the ${pdForms.length} data-collection form(s) found for fields that are not needed for the stated purpose.` : "Cannot be fully checked from public pages.",
    "Section 6(1) and illustration", "Consent covers only data necessary for the specified purpose. Remove optional fields or make them clearly optional.");

  // ---------- Cookies and tracking ----------
  const trackers = TRACKERS.filter((t) => t.pattern.test(home.html));
  const adTrackers = trackers.filter((t) => t.ads);
  const replay = trackers.filter((t) => t.replay);
  const cmp = CONSENT_TOOLS.test(home.html);
  const gated = CONSENT_GATING.test(home.html);
  add("cookies", "trackers", "Third-party trackers detected", "info",
    trackers.length ? `Detected: ${trackers.map((t) => t.name).join(", ")}.` : "No common third-party trackers were detected in the page source.",
    "Section 6");
  add("cookies", "cookie-consent", "Consent obtained before non-essential tracking",
    !trackers.length ? "pass" : cmp && gated ? "pass" : cmp ? "warn" : "fail",
    !trackers.length ? "No trackers to gate."
      : cmp && gated ? "A consent tool is present and tracking scripts appear to be blocked until consent."
        : cmp ? "A consent tool is present, but tracking scripts appear in the page without consent-gating attributes, so they may load before consent."
          : "Trackers load and no consent banner or consent tool was detected.",
    "Section 6(1)", trackers.length && !(cmp && gated) ? "Load analytics and advertising scripts only after an opt-in, using a consent tool that blocks them by default." : "", { maxPenalty: PENALTY.other });
  const rejectOption = has(home.html, /reject all|decline( all)?|deny( all)?|necessary (cookies )?only|only (essential|necessary)|reject/i);
  add("cookies", "reject-option", "Option to refuse as easily as accept", !trackers.length ? "info" : rejectOption ? "pass" : "warn",
    !trackers.length ? "No trackers detected." : rejectOption ? "A reject or 'necessary only' option was found." : "No 'Reject all' or 'Necessary only' option was found in the page source (it may be loaded by script).",
    "Sections 6(1), 6(4)", trackers.length && !rejectOption ? "Show 'Reject all' with the same prominence as 'Accept all'." : "");
  const earlyCookies = setCookies.map((c) => c.split("=")[0].trim()).filter((n) => NON_ESSENTIAL_COOKIES.test(n));
  add("cookies", "cookies-on-load", "No tracking cookies set before consent", earlyCookies.length ? "fail" : "pass",
    earlyCookies.length ? `The server set tracking cookies on first load: ${earlyCookies.join(", ")}.` : "No known tracking cookies were set by the server on first load (cookies set by scripts in the browser are not visible to this scan).",
    "Section 6(1)", earlyCookies.length ? "Do not set analytics or advertising cookies until the user opts in." : "", { maxPenalty: PENALTY.other });
  const cookiePolicy = Boolean(page("cookie")) || has(N, /cookie/i);
  add("cookies", "cookie-policy", "Cookies explained", cookiePolicy ? "pass" : trackers.length ? "warn" : "info",
    cookiePolicy ? "A cookie policy or cookie section was found." : "No explanation of cookies or tracking was found.",
    "Section 5(1)(i)", cookiePolicy ? "" : "Explain each cookie or tracker, its purpose and how to refuse it.");
  if (replay.length) {
    add("cookies", "session-replay", "Session recording tools", "warn",
      `Session recording or heatmap tools detected: ${replay.map((t) => t.name).join(", ")}. These can capture keystrokes and form inputs.`,
      "Sections 6(1), 8(5)", "Get consent before recording, mask form fields and avoid recording pages with sensitive data.");
  }

  // ---------- Rights ----------
  if (notice) {
    const access = has(N, /right to (access|obtain information)|access (to )?(your|the) (personal )?(data|information)|summary of (the )?personal data|request (a )?(copy|summary)/i);
    add("rights", "right-access", "Right to access information", access ? "pass" : "fail",
      access ? "The notice explains how to obtain a summary of personal data and processing." : "No right to access a summary of personal data and processing was found.",
      "Section 11(1)", access ? "" : "Explain that users can obtain a summary of their data, processing activities and the identities of those it was shared with.", { maxPenalty: PENALTY.other });
    const rights = count(N, [
      ["correction", /correct(ion)?|rectif/i], ["completion", /complet(e|ion) (your |of )?(personal )?(data|information)|incomplete/i],
      ["updating", /updat(e|ing) (your )?(personal )?(data|information|details)/i], ["erasure", /erasure|eras(e|ing)|delet(e|ion) (of )?(your )?(personal )?(data|information|account)/i],
    ]);
    add("rights", "right-correction", "Right to correction, completion, updating and erasure",
      rights.length >= 3 ? "pass" : rights.length ? "warn" : "fail",
      rights.length ? `Mentioned: ${rights.join(", ")}.` : "No correction or erasure rights were found.",
      "Section 12", rights.length >= 3 ? "" : "Explain the rights to correction, completion, updating and erasure.", { maxPenalty: PENALTY.other });
    const nominate = has(N, /nominat/i);
    add("rights", "right-nomination", "Right to nominate", nominate ? "pass" : "warn",
      nominate ? "The notice explains nomination." : "The right to nominate another person (in case of death or incapacity) was not found.",
      "Section 14; Rule 14", nominate ? "" : "Explain how users can nominate one or more individuals to exercise their rights.", { maxPenalty: PENALTY.other });
    const method = has(N, /(email|e-mail|write to|form|portal|contact us|submit a request|raise a request)[\s\S]{0,200}(request|right|access|eras|delet|correct)|(request|right|access|eras|delet|correct)[\s\S]{0,200}(email|e-mail|write to|form|portal|contact us)/i);
    const identifier = has(N, /(user ?name|account (id|number|details)|registered (email|mobile)|customer id|identifier)/i);
    add("rights", "rights-method", "How to make a rights request is published", method && identifier ? "pass" : method ? "warn" : "fail",
      method && identifier ? "The notice gives a method and the identifiers needed to make a request." : method ? "A request method is given, but not the details (such as username or registered email) needed to identify the user." : "No method for making a rights request was found.",
      "Sections 11–14; Rule 14", method && identifier ? "" : "Publish on the website or app the means of making a request and the particulars (such as username or customer ID) required.", { maxPenalty: PENALTY.other });
    const days = [...N.matchAll(/within\s+(\d{1,3})\s+(working\s+|business\s+|calendar\s+)?days/gi)].map((m) => Number(m[1]));
    add("rights", "response-time", "Response time for requests and grievances",
      days.some((d) => d <= 90) ? "pass" : days.length ? "warn" : "warn",
      days.length ? `Response periods stated: ${[...new Set(days)].join(", ")} days.` : "No response period for rights requests or grievances was found.",
      "Section 13(2); Rule 14", days.some((d) => d <= 90) ? "" : "Commit to responding within a period not exceeding 90 days (the maximum under the Rules), and publish it.");
  } else {
    add("rights", "rights-all", "Data Principal rights explained", "fail", "No privacy notice, so no rights information was found.", "Sections 11–14; Rule 14",
      "Explain the rights of access, correction, completion, updating, erasure, grievance redressal and nomination.", { maxPenalty: PENALTY.other });
  }
  if (hasAccounts) {
    const deletion = has(allText, /delete (my|your) account|account deletion|close (my|your) account|deactivate/i);
    add("rights", "account-deletion", "Account deletion / erasure route", deletion ? "pass" : "warn",
      deletion ? "An account deletion option is mentioned." : "The site has user accounts, but no account deletion option was found.",
      "Section 12(3)", deletion ? "" : "Let users request erasure from within their account or through a published request form.");
  }
  add("rights", "rights-process", "Rights requests are handled in practice", "manual",
    "Cannot be checked from public pages.",
    "Sections 11–14; Rule 14", "Have a process to verify identity, give a summary of data and recipients, correct or erase data, and record nominations, within the published period.");

  // ---------- Contact and grievance ----------
  const contactNamed = has(allText, /grievance officer|data protection officer|\bDPO\b|privacy officer|nodal officer|designated officer/i);
  const email = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(allText);
  add("contact", "dpo-contact", "DPO / authorised person contact published", contactNamed && email ? "pass" : contactNamed || email ? "warn" : "fail",
    contactNamed ? `A grievance or data protection officer is named${email ? " and an email address is listed" : ", but no email address was found"}.` : email ? "An email address was found, but no named DPO or person who can answer questions about processing." : "No DPO, grievance officer or contact email was found.",
    "Section 8(9); Rule 9", contactNamed && email ? "" : "Publish the business contact information of the DPO (if applicable) or a person who can answer questions about processing.", { maxPenalty: PENALTY.other });
  const prominent = has(home.text, /grievance|data protection officer|\bDPO\b|privacy officer/i) || (privacy && has(home.html, /href=["'][^"']*(grievance|contact|privacy)/i));
  add("contact", "contact-prominent", "Contact details are prominently displayed", prominent ? "pass" : "warn",
    prominent ? "The homepage shows or links to privacy or grievance contact details." : "Contact details for privacy questions are not visible or linked from the homepage.",
    "Rule 9", prominent ? "" : "Display the contact details prominently on the website or app, and include them in every response to a Data Principal.");
  const grievance = has(allText, /grievance/i);
  const grievanceMethod = grievance && has(allText, /grievance[\s\S]{0,300}(@|email|e-mail|form|portal|phone|write to)/i);
  add("contact", "grievance", "Grievance redressal mechanism", grievanceMethod ? "pass" : grievance ? "warn" : "fail",
    grievanceMethod ? "A grievance channel with contact details was found." : grievance ? "Grievances are mentioned, but no channel (email, form or phone) was found nearby." : "No grievance redressal mechanism was found.",
    "Sections 8(10), 13(1)", grievanceMethod ? "" : "Set up a readily available grievance channel and publish how to use it. Users must use it before approaching the Board.", { maxPenalty: PENALTY.other });

  // ---------- Security and breaches ----------
  add("security", "https", "Site served over HTTPS", isHttps ? "pass" : "fail",
    isHttps ? "The page loaded over HTTPS." : "The page loaded without HTTPS, so data sent through it is not encrypted in transit.",
    "Section 8(5); Rule 6", isHttps ? "" : "Serve every page over HTTPS.", { maxPenalty: PENALTY.security });
  if (httpRedirectsToHttps !== null) {
    add("security", "http-redirect", "HTTP redirects to HTTPS", httpRedirectsToHttps ? "pass" : "warn",
      httpRedirectsToHttps ? "Plain HTTP requests are redirected to HTTPS." : "The plain HTTP version of the site does not redirect to HTTPS.",
      "Section 8(5); Rule 6", httpRedirectsToHttps ? "" : "Redirect all HTTP traffic to HTTPS.", { maxPenalty: PENALTY.security });
  }
  const hsts = Boolean(headers["strict-transport-security"]);
  add("security", "hsts", "HSTS header", hsts ? "pass" : "warn", hsts ? "Strict-Transport-Security is set." : "Strict-Transport-Security is missing.",
    "Section 8(5); Rule 6", hsts ? "" : "Add a Strict-Transport-Security header.", { maxPenalty: PENALTY.security });
  const csp = Boolean(headers["content-security-policy"]);
  add("security", "csp", "Content-Security-Policy header", csp ? "pass" : "warn", csp ? "A Content-Security-Policy is set." : "No Content-Security-Policy header.",
    "Section 8(5); Rule 6", csp ? "" : "Add a Content-Security-Policy to limit script injection.", { maxPenalty: PENALTY.security });
  const otherHeaders = [
    ["X-Content-Type-Options", Boolean(headers["x-content-type-options"])],
    ["Clickjacking protection", Boolean(headers["x-frame-options"]) || /frame-ancestors/i.test(headers["content-security-policy"] || "")],
    ["Referrer-Policy", Boolean(headers["referrer-policy"])],
  ];
  const missingHeaders = otherHeaders.filter(([, ok]) => !ok).map(([n]) => n);
  add("security", "other-headers", "Other security headers", missingHeaders.length ? "warn" : "pass",
    missingHeaders.length ? `Missing: ${missingHeaders.join(", ")}.` : "X-Content-Type-Options, clickjacking protection and Referrer-Policy are set.",
    "Section 8(5); Rule 6", missingHeaders.length ? "Add the missing headers." : "", { maxPenalty: PENALTY.security });
  if (isHttps) {
    const mixed = [...home.html.matchAll(/<(script|iframe|img|link|source|video|audio)[^>]+(src|href)=["']http:\/\/[^"']+/gi)].length;
    add("security", "mixed-content", "No insecure (HTTP) resources on HTTPS pages", mixed ? "warn" : "pass",
      mixed ? `${mixed} resource(s) load over plain HTTP.` : "No mixed content found on the homepage.",
      "Section 8(5); Rule 6", mixed ? "Load every script, image and frame over HTTPS." : "", { maxPenalty: PENALTY.security });
  }
  const insecureForms = allForms.filter((f) => /action=["']http:\/\//i.test(f));
  const passwordOverHttp = !isHttps && /<input[^>]+type=["']?password/i.test(home.html);
  add("security", "form-transport", "Forms submit over HTTPS", insecureForms.length || passwordOverHttp ? "fail" : "pass",
    insecureForms.length || passwordOverHttp ? "One or more forms send data over plain HTTP." : "No forms submitting over plain HTTP were found.",
    "Section 8(5); Rule 6", insecureForms.length || passwordOverHttp ? "Submit all forms over HTTPS." : "", { maxPenalty: PENALTY.security });
  if (setCookies.length) {
    const weak = setCookies.filter((c) => (isHttps && !/;\s*secure/i.test(c)) || (/sess|auth|token|sid|login/i.test(c.split("=")[0]) && !/;\s*httponly/i.test(c)));
    add("security", "cookie-flags", "Cookies use Secure and HttpOnly flags", weak.length ? "warn" : "pass",
      weak.length ? `${weak.length} of ${setCookies.length} cookie(s) lack Secure or (for session cookies) HttpOnly: ${weak.map((c) => c.split("=")[0]).slice(0, 8).join(", ")}.` : `All ${setCookies.length} cookie(s) set by the server have appropriate flags.`,
      "Section 8(5); Rule 6", weak.length ? "Set Secure on all cookies and HttpOnly on session cookies; consider SameSite." : "", { maxPenalty: PENALTY.security });
  }
  const versionLeak = [headers.server, headers["x-powered-by"]].filter((v) => v && /\d/.test(v));
  add("security", "version-disclosure", "Server software versions not disclosed", versionLeak.length ? "warn" : "pass",
    versionLeak.length ? `Headers reveal software versions: ${versionLeak.join("; ")}.` : "No software version numbers are exposed in headers.",
    "Section 8(5); Rule 6", versionLeak.length ? "Remove version numbers from Server and X-Powered-By headers." : "");
  if (securityTxt !== null) {
    add("security", "security-txt", "Vulnerability reporting contact (security.txt)", securityTxt ? "pass" : "info",
      securityTxt ? "/.well-known/security.txt is published." : "No /.well-known/security.txt was found. Not required, but helps people report security issues before they become breaches.",
      "Good practice; Section 8(5)");
  }
  if (notice) {
    const breachMention = has(N, /(data|personal data|security) breach|unauthori[sz]ed access/i);
    add("security", "breach-notice", "Notice explains breach intimation", breachMention ? "pass" : "info",
      breachMention ? "The notice mentions how personal data breaches are handled." : "The notice does not mention breach handling. Not required in the notice, but intimation to the Board and each affected user is mandatory.",
      "Section 8(6); Rule 7");
  }
  add("security", "safeguards", "Rule 6 minimum security safeguards", "manual", "Cannot be checked from public pages.",
    "Section 8(5); Rule 6",
    "Put in place: encryption, obfuscation, masking or virtual tokens; access control; logs, monitoring and review to detect unauthorised access; backups for continuity; keep logs and relevant data for at least one year; and contract terms requiring processors to keep safeguards.",
    { maxPenalty: PENALTY.security });
  add("security", "breach-process", "Breach intimation process (Rule 7)", "manual", "Cannot be checked from public pages.",
    "Section 8(6); Rule 7",
    "Without delay, inform each affected Data Principal in plain language: what happened, likely consequences, mitigation steps, safety measures they can take and a contact. Inform the Board without delay, and give a detailed report within 72 hours (or longer if the Board allows).",
    { maxPenalty: PENALTY.breach });

  // ---------- Retention ----------
  if (notice) {
    const retention = has(N, /retention|retain|how long we (keep|store)|storage period|for (a period of|as long as)/i);
    add("retention", "retention-stated", "Retention periods stated", retention ? "pass" : "warn",
      retention ? "The notice discusses how long data is kept." : "No retention period was found.",
      "Section 8(7); Rule 8", retention ? "" : "State how long each category of data is retained and why.", { maxPenalty: PENALTY.other });
    const erase = has(N, /(eras|delet)[\s\S]{0,200}(withdraw|no longer (required|necessary|needed)|purpose (is|has been) (served|fulfilled))/i);
    add("retention", "erasure-trigger", "Erasure when consent is withdrawn or the purpose is served", erase ? "pass" : "warn",
      erase ? "The notice says data is erased when no longer needed or when consent is withdrawn." : "No commitment to erase data once the purpose is served or consent is withdrawn was found.",
      "Section 8(7)", erase ? "" : "Commit to erasing data (and making processors erase it) on withdrawal or when the purpose is served, unless the law requires retention.", { maxPenalty: PENALTY.other });
  }
  add("retention", "third-schedule", "Inactivity erasure for large platforms", isEcommerce || hasAccounts ? "manual" : "info",
    "Applies to e-commerce entities and social media intermediaries with at least 2 crore registered users in India, and online gaming intermediaries with at least 50 lakh.",
    "Section 8(8); Rule 8 and Third Schedule",
    "If you are in one of these classes, erase data of users who have not engaged for 3 years (except account access), and inform them at least 48 hours before erasure.");
  add("retention", "log-retention", "Minimum one-year retention of logs", "manual", "Cannot be checked from public pages.",
    "Section 8(7); Rule 8", "Keep personal data, associated traffic data and processing logs for at least one year for the purposes set out in the Rules, then erase unless another law requires retention.");

  // ---------- Children ----------
  // Judge the audience from the page title, description and main heading, so that a
  // general store that also sells kids' products is not treated as child-directed.
  const headline = [
    (home.html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1],
    (home.html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i) || [])[1],
    stripTags((home.html.match(/<h1[\s\S]*?<\/h1>/i) || [])[0]),
  ].join(" ");
  const childAudience = has(headline, /\bkids?\b|children|for (students|school)|class (\d|[ivx]+)\b|grade \d|cartoon|nursery|preschool|k-?12|learning app|tuition|coaching/i);
  if (notice) {
    const children = has(N, /child(ren)?|minor|under (the age of )?18|below (the age of )?18|parent(al)? consent|guardian/i);
    add("children", "children-notice", "Notice addresses children's data", children ? "pass" : childAudience ? "fail" : "warn",
      children ? "The notice addresses children's or minors' data." : "The notice does not address processing of data of children (under 18).",
      "Section 9; Rule 10", children ? "" : "State whether you process children's data and how you obtain verifiable parental consent.", { maxPenalty: PENALTY.children });
    const disability = has(N, /lawful guardian|disabilit/i);
    add("children", "disability", "Persons with disability who have a lawful guardian", disability ? "pass" : "info",
      disability ? "The notice addresses consent by a lawful guardian." : "No mention of consent by a lawful guardian for persons with disability.",
      "Section 9(1); Rule 11", disability ? "" : "If relevant, explain how you obtain and verify a lawful guardian's consent.", { maxPenalty: PENALTY.children });
  }
  const signupHtml = (page("signup")?.html || "") + home.html;
  const ageGate = has(signupHtml, /date of birth|\bdob\b|your age|are you (over|above) 18|18 years|parent|guardian|digilocker/i);
  add("children", "age-gate", "Age check / verifiable parental consent at sign-up",
    !hasAccounts ? "info" : ageGate ? "pass" : childAudience ? "fail" : "warn",
    !hasAccounts ? "No sign-up flow was found on the pages scanned." : ageGate ? "The sign-up flow asks for age or parental details." : "The sign-up flow does not ask for age or parental consent.",
    "Section 9(1); Rule 10", hasAccounts && !ageGate ? "Use due diligence to check age, and obtain verifiable consent of the parent using reliable identity and age details or a virtual token (for example through DigiLocker)." : "",
    { maxPenalty: PENALTY.children });
  add("children", "child-tracking", "No tracking or targeted ads directed at children",
    childAudience && adTrackers.length ? "fail" : childAudience && trackers.length ? "warn" : "pass",
    childAudience
      ? `The site appears to address children or students, and ${adTrackers.length ? `advertising trackers are present (${adTrackers.map((t) => t.name).join(", ")})` : trackers.length ? "analytics trackers are present" : "no trackers were detected"}.`
      : "The site does not appear to be directed at children.",
    "Section 9(2)–(3)", childAudience && trackers.length ? "Do not track, behaviourally monitor or target ads at children, unless an exemption in the Rules applies." : "", { maxPenalty: PENALTY.children });
  add("children", "child-exemptions", "Check whether an exemption applies", "manual", "Cannot be checked from public pages.",
    "Section 9(4); Rule 12 and Fourth Schedule",
    "Some classes (for example healthcare, educational institutions, crèches, and purposes like real-time location for safety) are partly exempt. Confirm whether your processing qualifies before relying on it.");

  // ---------- Processors, sharing, transfers ----------
  const thirdParty = new Set();
  for (const match of home.html.matchAll(/<(script|iframe)[^>]+src=["']([^"']+)["']/gi)) {
    try {
      const h = new URL(match[2], home.url).hostname;
      if (h && !h.endsWith(homeHost)) thirdParty.add(h);
    } catch {
      // ignore malformed src
    }
  }
  add("sharing", "third-parties", "Third-party scripts and services", "info",
    thirdParty.size ? `Scripts or frames load from ${thirdParty.size} third-party domain(s): ${[...thirdParty].slice(0, 15).join(", ")}.` : "No third-party script domains were found.",
    "Section 8(1)–(2)");
  if (notice) {
    const sharing = has(N, /share[sd]? (your )?(personal )?(data|information) with|third[- ]part(y|ies)|service providers?|processors?|vendors?|partners/i);
    add("sharing", "sharing-disclosed", "Sharing with others disclosed", sharing ? "pass" : thirdParty.size ? "fail" : "warn",
      sharing ? "The notice describes sharing with third parties or service providers." : "The notice does not describe who personal data is shared with.",
      "Sections 5(1)(i), 11(1)(b)", sharing ? "" : "Describe the categories of Data Fiduciaries and Data Processors you share data with; users can ask for their identities.", { maxPenalty: PENALTY.other });
    const transfer = has(N, /outside india|cross[- ]border|transfer(red)? (to|outside)|other countries|stored (in|on) servers (located )?(in|outside)|international transfer/i);
    add("sharing", "transfers", "Transfers outside India disclosed", transfer ? "pass" : thirdParty.size ? "warn" : "info",
      transfer ? "The notice addresses where data is stored or transferred." : "The notice does not say whether data is stored or processed outside India, though third-party services are in use.",
      "Section 16; Rule 15", transfer ? "" : "Say where data is processed and check that no transfer goes to a country restricted by the Central Government.", { maxPenalty: PENALTY.other });
  }
  add("sharing", "processor-contracts", "Valid contracts with Data Processors", "manual", "Cannot be checked from public pages.",
    "Section 8(1)–(2)", "Engage processors (hosting, analytics, CRM, payments) only under a valid contract. You remain responsible for their processing.");
  add("sharing", "localisation", "Sector-specific localisation", "manual", "Cannot be checked from public pages.",
    "Section 16(2)", "Stricter sector laws still apply, for example RBI storage of payment system data in India, and IRDAI or SEBI requirements.");

  // ---------- Accountability ----------
  add("accountability", "accuracy", "Accuracy of data used for decisions or disclosed", "manual", "Cannot be checked from public pages.",
    "Section 8(3)", "Ensure completeness, accuracy and consistency where data is used to make decisions about a person or disclosed to another Data Fiduciary.");
  add("accountability", "toms", "Technical and organisational measures", "manual", "Cannot be checked from public pages.",
    "Section 8(4)", "Maintain policies, training, data maps and records that show compliance with the Act and Rules.");
  add("accountability", "sdf", "Significant Data Fiduciary obligations", "manual", "Applies only if the Central Government notifies you as a Significant Data Fiduciary.",
    "Section 10; Rule 13",
    "If notified: appoint a DPO based in India who reports to the board, appoint an independent data auditor, carry out a Data Protection Impact Assessment and audit every 12 months, check that algorithmic software does not risk users' rights, and follow any localisation directions.",
    { maxPenalty: PENALTY.sdf });

  // ---------- Related laws ----------
  add("related", "cert-in", "CERT-In Directions, 2022", "manual", "Cannot be checked from public pages.",
    "CERT-In Directions under s. 70B(6), IT Act (28 Apr 2022)",
    "Report specified cyber incidents to CERT-In within 6 hours of noticing them, keep ICT system logs for 180 days within India, and synchronise clocks with NIC/NPL time servers.");
  if (isEcommerce) {
    const ecomGrievance = has(allText, /grievance officer/i);
    add("related", "ecommerce-rules", "E-commerce grievance officer and seller details", ecomGrievance ? "pass" : "fail",
      ecomGrievance ? "The site looks like e-commerce and names a grievance officer." : "The site looks like e-commerce but no grievance officer was found.",
      "Consumer Protection (E-Commerce) Rules, 2020, Rule 4",
      ecomGrievance ? "" : "Display the legal name, address, customer care contact, and the grievance officer's name, designation and contact. Acknowledge complaints within 48 hours and resolve them within one month.");
  }
  if (hasUgc) {
    const itGrievance = has(allText, /grievance officer/i);
    add("related", "intermediary-rules", "Intermediary grievance officer and user agreement", itGrievance ? "pass" : "warn",
      itGrievance ? "The site hosts user content and names a grievance officer." : "The site appears to host user content (comments, reviews or uploads) but no grievance officer was found.",
      "IT (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021, Rule 3(1)–(2)",
      itGrievance ? "" : "If you are an intermediary, publish your rules, privacy policy and user agreement, and the name and contact of a Grievance Officer.");
  }

  // ---------- Summary ----------
  const weights = { pass: 1, warn: 0.5, fail: 0 };
  const scored = findings.filter((f) => f.status in weights);
  const score = scored.length ? Math.round((scored.reduce((s, f) => s + weights[f.status], 0) / scored.length) * 100) : 0;
  const counts = { pass: 0, warn: 0, fail: 0, info: 0, manual: 0 };
  for (const f of findings) counts[f.status] += 1;

  return {
    findings,
    categories: CATEGORIES.filter((c) => findings.some((f) => f.category === c.id)),
    score,
    counts,
    trackers: trackers.map((t) => t.name),
    thirdPartyDomains: [...thirdParty],
    pagesScanned: [home.url, privacy?.url, ...pages.map((p) => p.url)].filter(Boolean),
  };
}
