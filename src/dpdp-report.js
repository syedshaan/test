// Exports a DPDP scan as a Word report (.docx) or a print-ready page (Save as PDF).

const BRAND = "4338CA";
const SEV = {
  critical: { label: "Critical", color: "BE123C", tint: "FFE4E6" },
  high: { label: "High", color: "EA580C", tint: "FFEDD5" },
  medium: { label: "Medium", color: "D97706", tint: "FEF3C7" },
  low: { label: "Low", color: "64748B", tint: "F1F5F9" },
};
const RISK_COLOR = { Critical: "BE123C", High: "EA580C", Medium: "D97706", Low: "15803D" };
const ORDER = { critical: 0, high: 1, medium: 2, low: 3 };
const DISCLAIMER =
  "This report lists indicators from an automated scan of a public website. It is not legal advice, a legal opinion or a " +
  "certificate of compliance. It cannot see internal systems, contracts, consent records or processes. Most obligations under " +
  "the DPDP Act, 2023 and the DPDP Rules, 2025 apply from 13 May 2027. Have a qualified advocate review your practices.";

const fmtDate = (iso) => new Date(iso).toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short" });
const noticeLabel = (r) => r.privacyNoticeLabel || (r.privacyNoticeUrl ? "Found" : "Not found");
const hasNoticeText = (r) => r.privacyNotice?.state === "found" || r.privacyNotice?.state === "unrecognised";
const slug = (t) => t.replace(/^https?:\/\//, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();
const esc = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function sections(report) {
  const cat = Object.fromEntries(report.categories.map((c) => [c.id, c.label]));
  const fails = report.findings.filter((f) => f.status === "fail").sort((a, b) => ORDER[a.severity] - ORDER[b.severity]);
  return {
    cat,
    fails,
    passes: report.findings.filter((f) => f.status === "pass"),
    inputs: report.findings.filter((f) => f.status === "input"),
    notes: report.findings.filter((f) => f.status === "note"),
  };
}

// Part A (summary) content: one line per area, the top priorities and what the full
// report adds. No exact fixes or evidence; those are in Part B.
const CONSULT_URL = "https://pleadlaw.vercel.app/consultation?service=dpdp";

function summaryModel(report) {
  const areas = report.categories
    .map((c) => {
      const items = report.findings.filter((f) => f.category === c.id);
      const failed = items.filter((f) => f.status === "fail");
      const passed = items.filter((f) => f.status === "pass");
      const worst = failed.sort((a, b) => ORDER[a.severity] - ORDER[b.severity])[0]?.severity || null;
      const verified = failed.length + passed.length;
      const rating = !verified ? "To confirm" : !failed.length ? "Good" : worst === "critical" || worst === "high" ? "At risk" : "Needs work";
      return { label: c.label, ref: c.ref, passed: passed.length, failed: failed.length, inputs: items.filter((f) => f.status === "input").length, worst, rating };
    })
    .filter((a) => a.passed + a.failed + a.inputs > 0);
  const dataVendors = report.vendors.filter((v) => !["functional", "unclassified"].includes(v.group));
  const evidenceCount = report.findings.reduce((n, f) => n + (f.evidence?.length || 0), 0);
  const fixCount = report.findings.filter((f) => f.status === "fail" && f.fix).length;
  return {
    areas,
    top: report.priorities.slice(0, 5),
    dataVendors,
    penaltiesInvolved: report.penaltyExposure.table.filter((r) => r.gaps.length),
    fullReportItems: [
      `All ${report.counts.fail} gaps explained in detail, grouped by severity`,
      `Exact, copy-ready fixes for ${fixCount} technical gaps (headers, cookies, consent code and more)`,
      `${evidenceCount} pieces of evidence: URLs checked, header values, cookie names, tracker requests and matched text`,
      `A ${report.counts.input}-item checklist of internal obligations to confirm`,
      `Full lists of ${report.vendors.length} vendors, ${report.trackers.length} trackers and ${report.cookies.length} cookies`,
      "Penalty exposure by Schedule item, method statement and sources",
    ],
  };
}

const RATING_COLOR = { Good: "15803D", "Needs work": "D97706", "At risk": "BE123C", "To confirm": "6D28D9" };

// Limits that keep the full report readable; the online results keep everything.
const EVIDENCE_ROWS = 5;
const MAX_URL_ROWS = 30;
const clip = (v, n = 240) => (String(v).length > n ? `${String(v).slice(0, n)}…` : String(v));
// Cookies worth listing one by one: tracking, third-party or kept over a year.
const notableCookies = (r) => r.cookies.filter((c) => c.tracking || c.party === "third" || c.lifetimeDays > 365);
const keyUrls = (r) =>
  [...r.pagesChecked.filter((x) => x.accepted?.length), ...r.pagesChecked.filter((x) => !x.accepted?.length)].slice(0, MAX_URL_ROWS);

// ---------- Word ----------

export async function downloadDpdpDocx(report) {
  const d = await import("docx");
  const {
    Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, AlignmentType,
    BorderStyle, ShadingType, Header, Footer, PageNumber, PageBreak,
  } = d;
  const { cat, fails, passes, inputs, notes } = sections(report);
  const font = "Calibri";
  const run = (text, o = {}) => new TextRun({ text: String(text ?? ""), font, size: 20, ...o });
  const p = (text, o = {}, po = {}) => new Paragraph({ spacing: { after: 60 }, ...po, children: [run(text, o)] });
  const h1 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 240, after: 120 }, children: [run(text, { bold: true, size: 32, color: BRAND })] });
  const h2 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 220, after: 100 }, children: [run(text, { bold: true, size: 24, color: "0F172A" })] });
  const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
  const thin = { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" };
  const cell = (content, o = {}) =>
    new TableCell({
      shading: o.fill ? { type: ShadingType.CLEAR, color: "auto", fill: o.fill } : undefined,
      margins: { top: 50, bottom: 50, left: 100, right: 100 },
      width: o.width ? { size: o.width, type: WidthType.PERCENTAGE } : undefined,
      borders: o.borders || { top: thin, bottom: thin, left: thin, right: thin },
      children: (Array.isArray(content) ? content : [content]).map((c) => (typeof c === "string" ? p(c, o.text || {}, { spacing: { after: 0 } }) : c)),
    });
  const table = (header, rows, widths) =>
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({ tableHeader: true, children: header.map((h, i) => cell(h, { fill: "1E293B", text: { bold: true, color: "FFFFFF" }, width: widths?.[i] })) }),
        ...rows.map((r) => new TableRow({ children: r.map((c, i) => (c instanceof TableCell ? c : cell(c, { width: widths?.[i] }))) })),
      ],
    });
  const sevCell = (s) => cell(SEV[s].label, { fill: SEV[s].tint, text: { bold: true, color: SEV[s].color } });

  const findingBlock = (f) => {
    const out = [
      new Paragraph({
        spacing: { before: 200, after: 40 },
        border: { left: { style: BorderStyle.SINGLE, size: 24, color: f.status === "fail" ? SEV[f.severity].color : "15803D", space: 8 } },
        children: [run(f.title, { bold: true, size: 22 }), run(f.status === "fail" ? `   ${SEV[f.severity].label}` : "   Passed", { bold: true, size: 18, color: f.status === "fail" ? SEV[f.severity].color : "15803D" })],
      }),
      p(`${cat[f.category]} · ${f.provision}`, { size: 16, color: "64748B" }),
      p(f.detail),
    ];
    if (f.recommendation) out.push(new Paragraph({ spacing: { after: 80 }, children: [run("What to do: ", { bold: true }), run(f.recommendation)] }));
    if (f.status === "fail" && f.fix) {
      out.push(p("Exact fix", { bold: true, size: 18, color: "0F172A" }, { spacing: { before: 60, after: 40 } }));
      out.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [new TableRow({ children: [cell(f.fix.split("\n").map((line) => p(line || " ", { font: "Consolas", size: 15, color: "E2E8F0" }, { spacing: { after: 0 } })), { fill: "0F172A", borders: { top: none, bottom: none, left: none, right: none } })] })],
        })
      );
    }
    if (f.evidence?.length) {
      const shown = f.evidence.slice(0, EVIDENCE_ROWS);
      out.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: shown.map((e) =>
            new TableRow({
              children: [
                cell(e.label, { width: 28, fill: "F8FAFC", text: { size: 15, bold: true, color: "475569" } }),
                cell(clip(e.value), { width: 72, text: { size: 15, font: "Consolas" } }),
              ],
            })
          ),
        })
      );
      if (f.evidence.length > shown.length) out.push(p(`+ ${f.evidence.length - shown.length} more evidence item(s) in the online report.`, { size: 15, italics: true, color: "64748B" }, { spacing: { before: 40, after: 0 } }));
    }
    return out;
  };

  const cover = [
    new Paragraph({ spacing: { before: 1400, after: 120 }, children: [run("PLEADLAW", { bold: true, size: 22, color: BRAND, characterSpacing: 60 })] }),
    new Paragraph({ spacing: { after: 160 }, children: [run("PART A · SUMMARY REPORT (FIRST DRAFT)", { bold: true, size: 20, color: "FFFFFF", shading: { type: ShadingType.CLEAR, color: "auto", fill: BRAND } })] }),
    new Paragraph({ spacing: { after: 120 }, children: [run("DPDP Readiness Report", { bold: true, size: 56, color: "0F172A" })] }),
    p("Digital Personal Data Protection Act, 2023 and DPDP Rules, 2025", { size: 24, color: "475569" }),
    new Paragraph({ spacing: { before: 400, after: 80 }, children: [run(report.url, { bold: true, size: 28 })] }),
    p(`Scanned ${fmtDate(report.scannedAt)}`, { color: "475569" }),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            cell([p("OVERALL RISK", { size: 16, bold: true, color: "FFFFFF" }), p(report.risk, { size: 44, bold: true, color: "FFFFFF" })], { fill: RISK_COLOR[report.risk], borders: { top: none, bottom: none, left: none, right: none } }),
            cell([p("SCORE", { size: 16, bold: true, color: "475569" }), p(`${report.score}/100`, { size: 44, bold: true })], { fill: "F1F5F9", borders: { top: none, bottom: none, left: none, right: none } }),
            cell([p("DAYS TO 13 MAY 2027", { size: 16, bold: true, color: "475569" }), p(String(report.daysToDeadline), { size: 44, bold: true })], { fill: "F1F5F9", borders: { top: none, bottom: none, left: none, right: none } }),
          ],
        }),
      ],
    }),
    new Paragraph({ spacing: { before: 400 }, children: [run(`Report ID: ${report.reportId}`, { font: "Consolas", size: 18 })] }),
    p(`Scanner version ${report.scannerVersion} · ${report.mode === "browser" ? "Full browser scan" : "HTML-only scan"} · ${report.pagesChecked.length} URLs checked`, { size: 18, color: "475569" }),
    p(DISCLAIMER, { italics: true, size: 16, color: "64748B" }, { spacing: { before: 400 } }),
  ];

  const penaltyRows = report.penaltyExposure.table.map((r) => [
    String(r.item),
    `${r.breach} (${r.provision})`,
    r.max,
    cell(
      [p(r.status, { bold: true, color: r.gaps.length ? "BE123C" : r.inputs.length ? "6D28D9" : "15803D" }, { spacing: { after: 20 } }), ...r.gaps.map((g) => p(`• ${g}`, { size: 16 }, { spacing: { after: 0 } }))],
      { width: 34 }
    ),
  ]);
  const sm = summaryModel(report);
  const partA = [
    h1("Executive summary"),
    p(
      `We scanned ${report.url} on ${fmtDate(report.scannedAt)} against the Digital Personal Data Protection Act, 2023 and the DPDP Rules, 2025. ` +
        `The overall risk is ${report.risk.toLowerCase()}: ${report.counts.fail} gap(s) were found (${report.counts.critical} critical, ${report.counts.high} high, ${report.counts.medium} medium, ${report.counts.low} low), ` +
        `${report.counts.pass} checks passed, and ${report.counts.input} obligations need to be confirmed internally. ` +
        `Most duties apply from 13 May 2027, ${report.daysToDeadline} days from the scan.`
    ),
    table(
      ["Measure", "Result"],
      [
        ["Overall risk", cell(report.risk, { text: { bold: true, color: RISK_COLOR[report.risk] } })],
        ["Compliance score", `${report.score}/100. ${report.scoreFormula.text}`],
        ["Privacy notice", `${noticeLabel(report)}${report.privacyNoticeUrl ? ` (${report.privacyNoticeUrl})` : ""}`],
        ["Tracking before consent", report.findings.find((f) => f.id === "tracking-before-consent")?.status === "fail" ? `Yes: ${sm.dataVendors.map((v) => v.name).join(", ") || "tracking cookies or storage"} received data before any click` : "None detected"],
        ["Consent banner", report.findings.find((f) => f.id === "consent-banner")?.detail || "Not assessed"],
        ["Vendors receiving data", `${report.vendors.length} companies (${sm.dataVendors.length} for advertising, analytics, marketing or recording)`],
        ["Cookies before any choice", `${report.cookies.length} (${report.cookies.filter((c) => c.tracking).length} tracking, ${report.cookies.filter((c) => c.lifetimeDays > 365).length} kept over a year)`],
        ["Penalty categories involved", sm.penaltiesInvolved.map((r) => `${r.provision} (${r.max.toLowerCase()})`).join("; ") || "None"],
      ],
      [30, 70]
    ),
    h2("Scorecard by area"),
    table(
      ["Area", "Passed", "Gaps", "To confirm", "Rating"],
      sm.areas.map((a) => [a.label, String(a.passed), String(a.failed), String(a.inputs), cell(a.rating, { text: { bold: true, color: RATING_COLOR[a.rating] } })]),
      [44, 12, 12, 14, 18]
    ),
    h2("Top 5 priorities"),
    sm.top.length
      ? table(["#", "What needs attention", "Severity", "Why it matters"], sm.top.map((x) => [String(x.rank), x.title, sevCell(x.severity), x.recommendation || ""]), [6, 32, 12, 50])
      : p("No verified gaps were found. Work through the internal checklist in the full report."),
    h2("Penalty exposure"),
    sm.penaltiesInvolved.length
      ? table(["Type of breach", "Maximum", "Gaps"], sm.penaltiesInvolved.map((r) => [`${r.breach} (${r.provision})`, r.max, String(r.gaps.length)]), [62, 24, 14])
      : p("No gaps fall under a penalty category in this scan."),
    p(report.penaltyExposure.note, { size: 16, italics: true, color: "64748B" }, { spacing: { before: 60 } }),
    h2("Get the full report"),
    p("The full report gives your team everything needed to close these gaps:"),
    ...sm.fullReportItems.map((t) => p(`•  ${t}`)),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            cell(
              [
                p("Contact Pleadlaw for the full report and a DPDP compliance review", { bold: true, size: 24, color: "FFFFFF" }),
                p(`Book at ${CONSULT_URL} and quote report ID ${report.reportId}.`, { color: "E0E7FF" }),
              ],
              { fill: BRAND, borders: { top: none, bottom: none, left: none, right: none } }
            ),
          ],
        }),
      ],
    }),
    p(DISCLAIMER, { italics: true, size: 16, color: "64748B" }, { spacing: { before: 200 } }),
  ];

  const partBDivider = [
    new Paragraph({ spacing: { before: 3000, after: 120 }, children: [run("PLEADLAW", { bold: true, size: 22, color: BRAND, characterSpacing: 60 })] }),
    new Paragraph({ spacing: { after: 160 }, children: [run("PART B · FULL REPORT (FINAL OUTPUT)", { bold: true, size: 20, color: "FFFFFF", shading: { type: ShadingType.CLEAR, color: "auto", fill: "0F172A" } })] }),
    new Paragraph({ spacing: { after: 120 }, children: [run("Detailed findings, exact fixes and evidence", { bold: true, size: 44, color: "0F172A" })] }),
    p(`${report.url} · Report ID ${report.reportId}`, { color: "475569" }),
    p("Contents: 1. Priorities and penalty exposure · 2. Gaps found, with exact fixes and evidence · 3. Needs your input · 4. Checks passed · Appendices A–D (vendors and trackers, cookies, method statement, timeline and penalties).", { color: "475569" }, { spacing: { before: 200 } }),
    new Paragraph({ children: [new PageBreak()] }),
  ];

  // Part B opens with the full priority list and penalty table; the executive summary
  // itself is in Part A.
  const summary = [
    h1("1. Priorities and penalty exposure"),
    h2("Fix first"),
    report.priorities.length
      ? table(
          ["#", "Gap", "Severity", "What to do"],
          report.priorities.slice(0, 10).map((x) => [String(x.rank), x.title, sevCell(x.severity), x.recommendation || ""]),
          [6, 30, 12, 52]
        )
      : p("No verified gaps."),
    h2("Penalty exposure by Schedule item"),
    table(["#", "Type of breach", "Maximum", "This scan"], penaltyRows, [5, 43, 18, 34]),
    p(report.penaltyExposure.note, { size: 16, italics: true, color: "64748B" }, { spacing: { before: 80 } }),
  ];

  const gapSection = [h1("2. Gaps found")];
  for (const s of ["critical", "high", "medium", "low"]) {
    const items = fails.filter((f) => f.severity === s);
    if (!items.length) continue;
    gapSection.push(h2(`${SEV[s].label} (${items.length})`));
    for (const f of items) gapSection.push(...findingBlock(f));
  }
  if (!fails.length) gapSection.push(p("No verified gaps were found."));

  const inputSection = [
    h1("3. Needs your input"),
    p("These obligations cannot be checked from a public website. They are not counted in the score. Confirm each one internally."),
    table(["Done", "Obligation", "What to confirm", "Provision"], inputs.map((f) => ["☐", f.title, f.detail, f.provision]), [7, 25, 50, 18]),
  ];
  const passSection = [
    h1("4. Checks passed"),
    table(["Check", "Area", "Severity", "Provision"], passes.map((f) => [f.title, cat[f.category], SEV[f.severity].label, f.provision]), [38, 28, 12, 22]),
    ...(notes.length ? [h2("Notes"), ...notes.map((n) => p(`${n.title}: ${n.detail}`))] : []),
  ];
  const appendix = [
    h1("Appendix A. Vendors receiving data"),
    report.vendors.length
      ? table(["Company", "Type", "Named in notice", "Domains"], report.vendors.map((v) => [v.name, v.groupLabel, v.namedInNotice === true ? "Yes" : v.namedInNotice === false ? "No" : hasNoticeText(report) ? "—" : "No notice", v.domains.join(", ")]), [26, 22, 14, 38])
      : p("No third-party vendors detected."),
    h2("Trackers on first load"),
    report.trackers.length
      ? table(["Company", "Type", "Requests", "Domains"], report.trackers.map((t) => [t.owner, t.groupLabel, String(t.requests), t.domains.join(", ")]), [26, 22, 12, 40])
      : p("No known trackers detected."),
    h1("Appendix B. Cookies set before any choice"),
    report.cookies.length
      ? table(
          ["Name", "Domain", "Party", "Tracking", "Lifetime"],
          notableCookies(report).slice(0, 80).map((c) => [c.name, c.domain, c.party, c.tracking ? `Yes${c.owner ? ` (${c.owner})` : ""}` : "No", c.lifetimeDays == null ? "session" : `${c.lifetimeDays} days${c.lifetimeDays > 365 ? " (over 1 year)" : ""}`]),
          [26, 28, 10, 20, 16]
        )
      : p("No cookies were set."),
    ...(report.cookies.length > notableCookies(report).length
      ? [p(`${report.cookies.length - notableCookies(report).length} other first-party, non-tracking cookie(s) kept for a year or less are not listed.`, { size: 16, italics: true, color: "64748B" })]
      : []),
    h1("Appendix C. Method statement"),
    p(report.method.summary),
    ...report.method.steps.map((s, i) => p(`${i + 1}. ${s}`)),
    h2("Scoring"),
    p(report.method.scoring),
    h2("Limits"),
    ...report.method.limits.map((s) => p(`• ${s}`)),
    p(`${report.method.trackerData} Tracker data date: ${String(report.method.trackerDataDate).slice(0, 10)}.`, { size: 16, color: "64748B" }),
    h2("URLs checked"),
    table(["Status", "URL", "Found via / result"], keyUrls(report).map((x) => [String(x.status || "error"), clip(x.url, 120), [x.source, x.accepted?.length ? `accepted: ${x.accepted.join(", ")}` : "", x.result].filter(Boolean).join(" · ")]), [10, 60, 30]),
    ...(report.pagesChecked.length > MAX_URL_ROWS ? [p(`${report.pagesChecked.length - MAX_URL_ROWS} more URL(s) were checked.`, { size: 16, italics: true, color: "64748B" })] : []),
    h1("Appendix D. Timeline and penalties"),
    table(["Date", "What applies"], report.commencement.map((c) => [c.date, c.label]), [18, 82]),
    p(""),
    table(["Breach", "Maximum penalty"], report.penalties.map((x) => [x.breach, x.max]), [72, 28]),
    h2("Sources"),
    ...report.sources.map((s) => p(`${s.label}: ${s.url}`, { size: 16 })),
    p(DISCLAIMER, { italics: true, size: 16, color: "64748B" }, { spacing: { before: 200 } }),
  ];

  const pageHeader = (part) =>
    new Header({
      children: [
        new Paragraph({
          border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1", space: 4 } },
          children: [run(`${part} · DPDP Readiness Report · ${report.url}`, { size: 16, color: "64748B" }), run(`\t${report.reportId}`, { size: 16, color: "64748B", font: "Consolas" })],
          tabStops: [{ type: "right", position: 9500 }],
        }),
      ],
    });
  const pageFooter = () =>
    new Footer({
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new TextRun({ font, size: 16, color: "64748B", children: ["Pleadlaw · Page ", PageNumber.CURRENT, " of ", PageNumber.TOTAL_PAGES] })],
        }),
      ],
    });
  const margins = { page: { margin: { top: 1200, bottom: 1200, left: 1200, right: 1200 } } };

  const doc = new Document({
    creator: "Pleadlaw",
    title: `DPDP Readiness Report ${report.reportId}`,
    styles: { default: { document: { run: { font, size: 20 } } } },
    sections: [
      { properties: margins, children: cover },
      { properties: margins, headers: { default: pageHeader("Part A: Summary") }, footers: { default: pageFooter() }, children: partA },
      { properties: margins, headers: { default: pageHeader("Part B: Full report") }, footers: { default: pageFooter() }, children: [...partBDivider, ...summary, ...gapSection, ...inputSection, ...passSection, ...appendix] },
    ],
  });
  const blob = await Packer.toBlob(doc);
  triggerDownload(blob, `dpdp-report-${slug(report.url)}-${report.reportId}.docx`);
}

// ---------- Print / PDF ----------

export function openDpdpPrintView(report) {
  const { cat, fails, passes, inputs, notes } = sections(report);
  const sm = summaryModel(report);
  const sevBadge = (s) => `<span class="badge" style="background:#${SEV[s].tint};color:#${SEV[s].color}">${SEV[s].label}</span>`;
  const evidence = (f) =>
    f.evidence?.length
      ? `<table class="ev">${f.evidence.slice(0, EVIDENCE_ROWS).map((e) => `<tr><th>${esc(e.label)}</th><td>${esc(clip(e.value))}</td></tr>`).join("")}</table>${f.evidence.length > EVIDENCE_ROWS ? `<p class="meta">+ ${f.evidence.length - EVIDENCE_ROWS} more evidence item(s) in the online report.</p>` : ""}`
      : "";
  const finding = (f) => `<div class="finding" style="border-color:#${f.status === "fail" ? SEV[f.severity].color : "15803D"}">
  <h4>${esc(f.title)} ${f.status === "fail" ? sevBadge(f.severity) : '<span class="badge pass">Passed</span>'}</h4>
  <p class="meta">${esc(cat[f.category])} · ${esc(f.provision)}</p>
  <p>${esc(f.detail)}</p>
  ${f.recommendation ? `<p><b>What to do:</b> ${esc(f.recommendation)}</p>` : ""}
  ${f.status === "fail" && f.fix ? `<div class="fixlabel">Exact fix</div><pre class="fix">${esc(f.fix)}</pre>` : ""}
  ${evidence(f)}
</div>`;
  const rows = (items) => items.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("");
  const gaps = ["critical", "high", "medium", "low"]
    .map((s) => {
      const items = fails.filter((f) => f.severity === s);
      return items.length ? `<h3>${SEV[s].label} (${items.length})</h3>${items.map(finding).join("")}` : "";
    })
    .join("");

  const html = `<!doctype html><html><head><meta charset="utf-8"><title>DPDP Readiness Report ${esc(report.reportId)}</title>
<style>
@page { size: A4; margin: 16mm 14mm 18mm; }
* { box-sizing: border-box; }
body { font-family: "Segoe UI", Calibri, Arial, sans-serif; font-size: 10pt; line-height: 1.5; color: #0f172a; margin: 0; }
.cover { min-height: 250mm; display: flex; flex-direction: column; justify-content: center; page-break-after: always; }
.brand { color: #${BRAND}; font-weight: 800; letter-spacing: .3em; font-size: 10pt; }
.cover h1 { font-size: 34pt; margin: 6pt 0; } .cover .sub { color: #475569; font-size: 13pt; }
.site { font-size: 15pt; font-weight: 700; margin-top: 28pt; word-break: break-all; }
.tiles { display: grid; grid-template-columns: 1.2fr 1fr 1fr; gap: 10pt; margin: 18pt 0; }
.tile { border-radius: 10pt; padding: 12pt 14pt; background: #f1f5f9; } .tile .k { font-size: 8pt; font-weight: 700; letter-spacing: .12em; color: #475569; }
.tile .v { font-size: 26pt; font-weight: 800; } .tile.risk { background: #${RISK_COLOR[report.risk]}; color: #fff; } .tile.risk .k { color: #fff; opacity: .85; }
.mono { font-family: Consolas, monospace; }
.disclaimer { font-size: 8.5pt; color: #64748b; font-style: italic; margin-top: 18pt; }
h2 { color: #${BRAND}; font-size: 16pt; border-bottom: 2px solid #e2e8f0; padding-bottom: 4pt; margin-top: 22pt; page-break-after: avoid; }
h3 { font-size: 12pt; margin: 14pt 0 6pt; page-break-after: avoid; }
table { width: 100%; border-collapse: collapse; margin: 6pt 0; font-size: 9pt; }
th, td { border: 1px solid #cbd5e1; padding: 4pt 6pt; text-align: left; vertical-align: top; word-break: break-word; }
thead th, table.grid tr:first-child th { background: #1e293b; color: #fff; }
.finding { border-left: 5px solid; background: #fff; padding: 6pt 10pt; margin: 8pt 0; page-break-inside: avoid; }
.finding h4 { margin: 0; font-size: 10.5pt; } .meta { color: #64748b; font-size: 8.5pt; margin: 2pt 0; } .finding p { margin: 3pt 0; }
.badge { display: inline-block; white-space: nowrap; border-radius: 99px; padding: 0 7pt; font-size: 8pt; font-weight: 700; margin-left: 4pt; }
.badge.pass { background: #dcfce7; color: #15803d; }
table.ev th { width: 28%; background: #f8fafc; color: #475569; font-weight: 600; } table.ev td { font-family: Consolas, monospace; font-size: 8pt; }
pre.fix { background: #0f172a; color: #a7f3d0; border-radius: 6pt; padding: 7pt 9pt; font-size: 7.5pt; white-space: pre-wrap; word-break: break-all; margin: 3pt 0 6pt; }
.fixlabel { font-weight: 700; font-size: 8.5pt; margin-top: 5pt; }
.box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8pt; padding: 8pt 10pt; }
.running { position: fixed; bottom: 0; left: 0; right: 0; font-size: 7.5pt; color: #94a3b8; text-align: center; }
.partlabel { display: inline-block; align-self: flex-start; background: #${BRAND}; color: #fff; font-weight: 800; font-size: 9pt; letter-spacing: .12em; padding: 3pt 9pt; border-radius: 4pt; margin: 6pt 0; }
.partlabel.dark { background: #0f172a; }
.partA { page-break-after: always; }
.partA table { page-break-inside: avoid; } tr { page-break-inside: avoid; }
.partA h3 { page-break-after: avoid; margin-top: 10pt; }
.divider { min-height: 250mm; display: flex; flex-direction: column; justify-content: center; page-break-after: always; }
.divider h1 { font-size: 28pt; margin: 6pt 0; } .divider .sub { color: #475569; font-size: 11pt; }
.cta { background: #${BRAND}; color: #fff; border-radius: 8pt; padding: 10pt 12pt; margin: 10pt 0; font-size: 10.5pt; }
.toolbar { position: fixed; top: 8px; right: 8px; z-index: 5; } @media print { .toolbar { display: none; } }
/* On screen the report is shown as centred A4 pages; when printing, @page margins apply. */
@media screen {
  html { background: #e2e8f0; }
  .doc { width: 210mm; max-width: 100%; margin: 24px auto; background: #fff; padding: 16mm 14mm 18mm; box-shadow: 0 4px 24px rgba(15, 23, 42, .15); }
  .cover, .divider { min-height: 240mm; }
  .cover, .partA, .divider { border-bottom: 1px dashed #cbd5e1; margin-bottom: 14mm; padding-bottom: 10mm; }
  .running { display: none; }
}
@media print { .doc { width: auto; margin: 0; padding: 0; } }
</style></head><body>
<div class="toolbar"><button onclick="window.print()">Print / Save as PDF</button></div>
<div class="running">Pleadlaw · DPDP Readiness Report · ${esc(report.reportId)} · ${esc(report.url)}</div>
<main class="doc">

<section class="cover">
  <div class="brand">PLEADLAW</div>
  <div class="partlabel">PART A · SUMMARY REPORT (FIRST DRAFT)</div>
  <h1>DPDP Readiness Report</h1>
  <div class="sub">Digital Personal Data Protection Act, 2023 and DPDP Rules, 2025</div>
  <div class="site">${esc(report.url)}</div>
  <div>Scanned ${esc(fmtDate(report.scannedAt))}</div>
  <div class="tiles">
    <div class="tile risk"><div class="k">OVERALL RISK</div><div class="v">${esc(report.risk)}</div></div>
    <div class="tile"><div class="k">SCORE</div><div class="v">${report.score}/100</div></div>
    <div class="tile"><div class="k">DAYS TO 13 MAY 2027</div><div class="v">${report.daysToDeadline}</div></div>
  </div>
  <div>Report ID: <span class="mono">${esc(report.reportId)}</span></div>
  <div style="color:#475569">Scanner ${esc(report.scannerVersion)} · ${report.mode === "browser" ? "Full browser scan" : "HTML-only scan"} · ${report.pagesChecked.length} URLs checked</div>
  <p class="disclaimer">${esc(DISCLAIMER)}</p>
</section>

<section class="partA">
<h2>Executive summary</h2>
<p>We scanned ${esc(report.url)} on ${esc(fmtDate(report.scannedAt))} against the Digital Personal Data Protection Act, 2023 and the DPDP Rules, 2025. The overall risk is <b style="color:#${RISK_COLOR[report.risk]}">${esc(report.risk.toLowerCase())}</b>: ${report.counts.fail} gap(s) were found (${report.counts.critical} critical, ${report.counts.high} high, ${report.counts.medium} medium, ${report.counts.low} low), ${report.counts.pass} checks passed, and ${report.counts.input} obligations need to be confirmed internally. Most duties apply from 13 May 2027, ${report.daysToDeadline} days from the scan.</p>
<table>
<tr><th style="width:30%">Overall risk</th><td><b style="color:#${RISK_COLOR[report.risk]}">${esc(report.risk)}</b></td></tr>
<tr><th>Compliance score</th><td>${report.score}/100. ${esc(report.scoreFormula.text)}</td></tr>
<tr><th>Privacy notice</th><td>${esc(`${noticeLabel(report)}${report.privacyNoticeUrl ? ` (${report.privacyNoticeUrl})` : ""}`)}</td></tr>
<tr><th>Tracking before consent</th><td>${esc(report.findings.find((f) => f.id === "tracking-before-consent")?.status === "fail" ? `Yes: ${sm.dataVendors.map((v) => v.name).join(", ") || "tracking cookies or storage"} received data before any click` : "None detected")}</td></tr>
<tr><th>Consent banner</th><td>${esc(report.findings.find((f) => f.id === "consent-banner")?.detail || "Not assessed")}</td></tr>
<tr><th>Vendors receiving data</th><td>${report.vendors.length} companies (${sm.dataVendors.length} for advertising, analytics, marketing or recording)</td></tr>
<tr><th>Cookies before any choice</th><td>${report.cookies.length} (${report.cookies.filter((c) => c.tracking).length} tracking, ${report.cookies.filter((c) => c.lifetimeDays > 365).length} kept over a year)</td></tr>
<tr><th>Penalty categories involved</th><td>${esc(sm.penaltiesInvolved.map((r) => `${r.provision} (${r.max.toLowerCase()})`).join("; ") || "None")}</td></tr>
</table>
<h3>Scorecard by area</h3>
<table><thead><tr><th>Area</th><th>Passed</th><th>Gaps</th><th>To confirm</th><th>Rating</th></tr></thead><tbody>${rows(sm.areas.map((a) => [esc(a.label), a.passed, a.failed, a.inputs, `<b style="color:#${RATING_COLOR[a.rating]}">${esc(a.rating)}</b>`]))}</tbody></table>
<h3>Top 5 priorities</h3>
${sm.top.length ? `<table><thead><tr><th>#</th><th>What needs attention</th><th>Severity</th><th>Why it matters</th></tr></thead><tbody>${rows(sm.top.map((x) => [x.rank, esc(x.title), sevBadge(x.severity), esc(x.recommendation)]))}</tbody></table>` : "<p>No verified gaps were found.</p>"}
<h3>Penalty exposure</h3>
${sm.penaltiesInvolved.length ? `<table><thead><tr><th>Type of breach</th><th>Maximum</th><th>Gaps</th></tr></thead><tbody>${rows(sm.penaltiesInvolved.map((r) => [`${esc(r.breach)} <span class="meta">(${esc(r.provision)})</span>`, esc(r.max), r.gaps.length]))}</tbody></table>` : "<p>No gaps fall under a penalty category in this scan.</p>"}
<p class="meta">${esc(report.penaltyExposure.note)}</p>
<h3>Get the full report</h3>
<p>The full report gives your team everything needed to close these gaps:</p>
<ul>${sm.fullReportItems.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
<div class="cta"><b>Contact Pleadlaw for the full report and a DPDP compliance review</b><br>Book at ${esc(CONSULT_URL)} and quote report ID <span class="mono">${esc(report.reportId)}</span>.</div>
<p class="disclaimer">${esc(DISCLAIMER)}</p>
</section>

<section class="divider">
  <div class="brand">PLEADLAW</div>
  <div class="partlabel dark">PART B · FULL REPORT (FINAL OUTPUT)</div>
  <h1>Detailed findings, exact fixes and evidence</h1>
  <div class="sub">${esc(report.url)} · Report ID <span class="mono">${esc(report.reportId)}</span></div>
  <p class="sub" style="margin-top:14pt">Contents: 1. Priorities and penalty exposure · 2. Gaps found, with exact fixes and evidence · 3. Needs your input · 4. Checks passed · Appendices A–D (vendors and trackers, cookies, method statement, timeline and penalties).</p>
</section>
<h2>1. Priorities and penalty exposure</h2>
<h3>Fix first</h3>
${report.priorities.length ? `<table><thead><tr><th>#</th><th>Gap</th><th>Severity</th><th>What to do</th></tr></thead><tbody>${rows(report.priorities.slice(0, 10).map((x) => [x.rank, esc(x.title), sevBadge(x.severity), esc(x.recommendation)]))}</tbody></table>` : "<p>No verified gaps.</p>"}
<h3>Penalty exposure by Schedule item</h3>
<table><thead><tr><th>#</th><th>Type of breach</th><th>Maximum</th><th>This scan</th></tr></thead><tbody>${rows(report.penaltyExposure.table.map((r) => [r.item, `${esc(r.breach)} <span class="meta">(${esc(r.provision)})</span>`, esc(r.max), `<b style="color:${r.gaps.length ? "#be123c" : r.inputs.length ? "#6d28d9" : "#15803d"}">${esc(r.status)}</b>${r.gaps.length ? `<ul>${r.gaps.map((g) => `<li>${esc(g)}</li>`).join("")}</ul>` : ""}`]))}</tbody></table>
<p class="meta">${esc(report.penaltyExposure.note)}</p>

<h2>2. Gaps found</h2>${gaps || "<p>No verified gaps were found.</p>"}

<h2>3. Needs your input</h2>
<p>These obligations cannot be checked from a public website and are not counted in the score.</p>
<table><thead><tr><th>Done</th><th>Obligation</th><th>What to confirm</th><th>Provision</th></tr></thead><tbody>${rows(inputs.map((f) => ["☐", esc(f.title), esc(f.detail), esc(f.provision)]))}</tbody></table>

<h2>4. Checks passed</h2>
<table><thead><tr><th>Check</th><th>Area</th><th>Severity</th><th>Provision</th></tr></thead><tbody>${rows(passes.map((f) => [esc(f.title), esc(cat[f.category]), SEV[f.severity].label, esc(f.provision)]))}</tbody></table>
${notes.length ? `<h3>Notes</h3>${notes.map((n) => `<p><b>${esc(n.title)}:</b> ${esc(n.detail)}</p>`).join("")}` : ""}

<h2>Appendix A. Vendors receiving data</h2>
${report.vendors.length ? `<table><thead><tr><th>Company</th><th>Type</th><th>Named in notice</th><th>Domains</th></tr></thead><tbody>${rows(report.vendors.map((v) => [esc(v.name), esc(v.groupLabel), v.namedInNotice === true ? "Yes" : v.namedInNotice === false ? '<b style="color:#be123c">No</b>' : hasNoticeText(report) ? "—" : "No notice", `<span class="mono">${esc(v.domains.join(", "))}</span>`]))}</tbody></table>` : "<p>No third-party vendors detected.</p>"}
<h3>Trackers on first load</h3>
${report.trackers.length ? `<table><thead><tr><th>Company</th><th>Type</th><th>Requests</th><th>Domains</th></tr></thead><tbody>${rows(report.trackers.map((t) => [esc(t.owner), esc(t.groupLabel), t.requests, `<span class="mono">${esc(t.domains.join(", "))}</span>`]))}</tbody></table>` : "<p>No known trackers detected.</p>"}

<h2>Appendix B. Cookies set before any choice</h2>
${report.cookies.length ? `<table><thead><tr><th>Name</th><th>Domain</th><th>Party</th><th>Tracking</th><th>Lifetime</th></tr></thead><tbody>${rows(notableCookies(report).slice(0, 80).map((c) => [`<span class="mono">${esc(c.name)}</span>`, esc(c.domain), c.party, c.tracking ? `<b style="color:#be123c">Yes${c.owner ? ` (${esc(c.owner)})` : ""}</b>` : "No", c.lifetimeDays == null ? "session" : c.lifetimeDays > 365 ? `<b style="color:#be123c">${c.lifetimeDays} days</b>` : `${c.lifetimeDays} days`]))}</tbody></table>` : "<p>No cookies were set.</p>"}
${report.cookies.length > notableCookies(report).length ? `<p class="meta">${report.cookies.length - notableCookies(report).length} other first-party, non-tracking cookie(s) kept for a year or less are not listed.</p>` : ""}

<h2>Appendix C. Method statement</h2>
<div class="box"><p>${esc(report.method.summary)}</p><ol>${report.method.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol></div>
<h3>Scoring</h3><p>${esc(report.method.scoring)}</p>
<h3>Limits</h3><ul>${report.method.limits.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
<p class="meta">${esc(report.method.trackerData)} Tracker data date: ${esc(String(report.method.trackerDataDate).slice(0, 10))}.</p>
<h3>URLs checked</h3>
<table><thead><tr><th>Status</th><th>URL</th><th>Found via / result</th></tr></thead><tbody>${rows(keyUrls(report).map((x) => [x.status || "error", `<span class="mono">${esc(clip(x.url, 120))}</span>`, esc([x.source, x.accepted?.length ? `accepted: ${x.accepted.join(", ")}` : "", x.result].filter(Boolean).join(" · "))]))}</tbody></table>
${report.pagesChecked.length > MAX_URL_ROWS ? `<p class="meta">${report.pagesChecked.length - MAX_URL_ROWS} more URL(s) were checked.</p>` : ""}

<h2>Appendix D. Timeline and penalties</h2>
<table><thead><tr><th>Date</th><th>What applies</th></tr></thead><tbody>${rows(report.commencement.map((c) => [esc(c.date), esc(c.label)]))}</tbody></table>
<table><thead><tr><th>Breach</th><th>Maximum penalty</th></tr></thead><tbody>${rows(report.penalties.map((x) => [esc(x.breach), esc(x.max)]))}</tbody></table>
<h3>Sources</h3>${report.sources.map((s) => `<p class="meta">${esc(s.label)}: ${esc(s.url)}</p>`).join("")}
<p class="disclaimer">${esc(DISCLAIMER)}</p>
</main>
</body></html>`;

  const win = window.open("", "_blank");
  if (!win) throw new Error("Allow pop-ups for this site to open the print view.");
  win.document.open();
  win.document.write(html);
  win.document.close();
}
