// Exports a DPDP scan result as Word (.docx) or a print-ready page (Save as PDF).

const STATUS_LABEL = { pass: "Looks fine", warn: "Needs review", fail: "Gap found", info: "For information", manual: "Verify internally" };

const summary = (r) =>
  `${r.counts.pass} fine, ${r.counts.warn} to review, ${r.counts.fail} gaps, ${r.counts.manual} to verify internally`;

const grouped = (r) =>
  r.categories.map((c) => ({ ...c, items: r.findings.filter((f) => f.category === c.id) })).filter((g) => g.items.length);

const provisionLine = (f) =>
  `Provision: ${f.provision}${f.maxPenalty && f.status !== "pass" && f.status !== "info" ? ` · Maximum penalty: ${f.maxPenalty}` : ""}`;
const DISCLAIMER =
  "This report lists indicators from an automated scan of publicly visible web pages. It is not a legal opinion or a " +
  "compliance certificate, and it cannot see internal processes, contracts or back-end systems. Core Data Fiduciary " +
  "obligations under the DPDP Act, 2023 and DPDP Rules, 2025 commence on 13 May 2027. Have a qualified advocate review " +
  "your practices before relying on this report.";

function formatDate(iso) {
  return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

function slug(text) {
  return text.replace(/^https?:\/\//, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function downloadDpdpDocx(report) {
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType } = await import("docx");
  const font = "Calibri";
  const run = (text, opts = {}) => new TextRun({ text: String(text), font, size: 22, ...opts });
  const para = (text, opts = {}) => new Paragraph({ spacing: { after: 120 }, children: [run(text, opts)] });
  const heading = (text) => new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 }, children: [run(text, { bold: true, size: 28 })] });
  const cell = (text, bold = false) => new TableCell({ children: [new Paragraph({ children: [run(text, { bold })] })] });
  const table = (header, rows) =>
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({ tableHeader: true, children: header.map((h) => cell(h, true)) }),
        ...rows.map((r) => new TableRow({ children: r.map((c) => cell(c)) })),
      ],
    });

  const children = [
    new Paragraph({ heading: HeadingLevel.TITLE, children: [run("DPDP Readiness Scan Report", { bold: true, size: 36 })] }),
    para(`Website: ${report.url}`),
    para(`Scanned: ${formatDate(report.scannedAt)}`),
    para(`Privacy notice found: ${report.privacyNoticeUrl || "None found"}`),
    para(`Indicative score: ${report.score}/100 (${summary(report)})`, { bold: true }),
    para(`Pages scanned: ${report.pagesScanned.join(", ")}`, { size: 18 }),
    para(DISCLAIMER, { italics: true, size: 18 }),
  ];
  for (const group of grouped(report)) {
    children.push(heading(group.label));
    for (const f of group.items) {
      children.push(para(`${f.title} — ${STATUS_LABEL[f.status]}`, { bold: true }));
      children.push(para(f.detail));
      children.push(para(provisionLine(f), { size: 18, color: "555555" }));
      if (f.recommendation) children.push(para(`Recommendation: ${f.recommendation}`));
    }
  }
  children.push(heading("Commencement timeline"));
  children.push(table(["Date", "What commences"], report.commencement.map((c) => [c.date, c.label])));
  children.push(heading("Maximum penalties (Schedule to the Act)"));
  children.push(table(["Breach", "Maximum penalty"], report.penalties.map((p) => [p.breach, p.max])));
  children.push(heading("Sources"));
  for (const s of report.sources) children.push(para(`${s.label}: ${s.url}`));
  children.push(para("Prepared with Pleadlaw (pleadlaw.vercel.app). For a detailed review, book a DPDP compliance consultation.", { size: 18 }));

  const doc = new Document({ sections: [{ children }] });
  const blob = await Packer.toBlob(doc);
  triggerDownload(blob, `dpdp-scan-${slug(report.url)}.docx`);
}

export function openDpdpPrintView(report) {
  const rows = (items) => items.map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join("")}</tr>`).join("");
  const findings = grouped(report)
    .map(
      (group) => `<h2>${escapeHtml(group.label)}</h2>${group.items
        .map(
          (f) => `<div class="finding ${f.status}">
  <h3>${escapeHtml(f.title)} <span>${STATUS_LABEL[f.status]}</span></h3>
  <p>${escapeHtml(f.detail)}</p>
  <p class="prov">${escapeHtml(provisionLine(f))}</p>
  ${f.recommendation ? `<p><b>Recommendation:</b> ${escapeHtml(f.recommendation)}</p>` : ""}
</div>`
        )
        .join("")}`
    )
    .join("");

  const html = `<!doctype html><html><head><meta charset="utf-8"><title>DPDP scan - ${escapeHtml(report.url)}</title>
<style>
@page { size: A4; margin: 18mm; }
body { font-family: Calibri, Arial, sans-serif; font-size: 11pt; line-height: 1.45; color: #111; }
h1 { margin: 0 0 6pt; } h2 { margin-top: 18pt; border-bottom: 1px solid #ccc; }
.meta p { margin: 2pt 0; }
.disclaimer { font-size: 9pt; font-style: italic; background: #f5f5f5; padding: 8pt; margin: 10pt 0; }
.finding { border-left: 4px solid #999; padding: 4pt 10pt; margin: 8pt 0; page-break-inside: avoid; }
.finding h3 { margin: 0; font-size: 11.5pt; } .finding h3 span { font-weight: normal; font-size: 9pt; margin-left: 6pt; }
.finding.pass { border-color: #16a34a; } .finding.warn { border-color: #d97706; } .finding.fail { border-color: #dc2626; } .finding.info { border-color: #2563eb; } .finding.manual { border-color: #64748b; }
.prov { font-size: 9pt; color: #555; }
table { width: 100%; border-collapse: collapse; } td, th { border: 1px solid #999; padding: 3pt 6pt; text-align: left; vertical-align: top; }
.toolbar { position: fixed; top: 8px; right: 8px; } @media print { .toolbar { display: none; } }
</style></head><body>
<div class="toolbar"><button onclick="window.print()">Print / Save as PDF</button></div>
<h1>DPDP Readiness Scan Report</h1>
<div class="meta">
<p><b>Website:</b> ${escapeHtml(report.url)}</p>
<p><b>Scanned:</b> ${escapeHtml(formatDate(report.scannedAt))}</p>
<p><b>Privacy notice found:</b> ${escapeHtml(report.privacyNoticeUrl || "None found")}</p>
<p><b>Indicative score:</b> ${report.score}/100 (${escapeHtml(summary(report))})</p>
<p><b>Pages scanned:</b> ${escapeHtml(report.pagesScanned.join(", "))}</p>
</div>
<p class="disclaimer">${escapeHtml(DISCLAIMER)}</p>
${findings}
<h2>Commencement timeline</h2><table><tr><th>Date</th><th>What commences</th></tr>${rows(report.commencement.map((c) => [c.date, c.label]))}</table>
<h2>Maximum penalties</h2><table><tr><th>Breach</th><th>Maximum penalty</th></tr>${rows(report.penalties.map((p) => [p.breach, p.max]))}</table>
<h2>Sources</h2>${report.sources.map((s) => `<p>${escapeHtml(s.label)}: ${escapeHtml(s.url)}</p>`).join("")}
<p class="prov">Prepared with Pleadlaw (pleadlaw.vercel.app).</p>
</body></html>`;

  const win = window.open("", "_blank");
  if (!win) throw new Error("Allow pop-ups for this site to open the print view.");
  win.document.open();
  win.document.write(html);
  win.document.close();
}
