import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDocumentMeta } from "./pages.jsx";
import { downloadDpdpDocx, openDpdpPrintView } from "./dpdp-report.js";

const STATUS_STYLE = {
  pass: { label: "Looks fine", badge: "bg-emerald-100 text-emerald-800", bar: "border-emerald-500" },
  warn: { label: "Needs review", badge: "bg-amber-100 text-amber-800", bar: "border-amber-500" },
  fail: { label: "Gap found", badge: "bg-rose-100 text-rose-800", bar: "border-rose-500" },
  info: { label: "For information", badge: "bg-sky-100 text-sky-800", bar: "border-sky-500" },
  manual: { label: "Verify internally", badge: "bg-slate-200 text-slate-700", bar: "border-slate-400" },
};

const FILTERS = [
  ["all", "All"],
  ["fail", "Gaps"],
  ["warn", "To review"],
  ["pass", "Fine"],
  ["manual", "Verify internally"],
];

function FindingCard({ f }) {
  const s = STATUS_STYLE[f.status];
  return (
    <li className={`surface-card rounded-2xl border-l-4 p-5 ${s.bar}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-bold text-slate-900">{f.title}</h3>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${s.badge}`}>{s.label}</span>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-slate-700">{f.detail}</p>
      {f.recommendation && <p className="mt-2 text-sm leading-relaxed text-slate-900"><strong>What to do:</strong> {f.recommendation}</p>}
      <p className="mt-2 text-xs text-slate-500">
        {f.provision}
        {f.maxPenalty && (f.status === "fail" || f.status === "warn" || f.status === "manual") ? ` · Maximum penalty: ${f.maxPenalty}` : ""}
      </p>
    </li>
  );
}

export function DpdpDeadlineBanner() {
  return (
    <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
      Core obligations of Data Fiduciaries under the DPDP Act, 2023 and the DPDP Rules, 2025 commence on{" "}
      <strong>13 May 2027</strong>. Results here are indicators from a public-page scan, not legal conclusions.
      Have a qualified advocate review your practices.
    </p>
  );
}

export function DpdpUrlForm({ initial = "", dark = false, busy = false, onSubmit }) {
  const [value, setValue] = useState(initial);
  const navigate = useNavigate();
  useEffect(() => setValue(initial), [initial]);
  const submit = (e) => {
    e.preventDefault();
    const url = value.trim();
    if (!url) return;
    if (onSubmit) onSubmit(url);
    else navigate(`/dpdp-check?url=${encodeURIComponent(url)}`);
  };
  return (
    <form onSubmit={submit} className="flex w-full max-w-xl flex-col gap-3 sm:flex-row">
      <label className="sr-only" htmlFor="dpdp-url">Website address</label>
      <input
        id="dpdp-url"
        type="text"
        inputMode="url"
        autoComplete="url"
        placeholder="yourcompany.in"
        maxLength={2048}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className={`flex-1 rounded-xl border px-4 py-3.5 outline-none transition focus:ring-4 ${
          dark
            ? "border-white/20 bg-white/95 text-slate-900 focus:ring-cyan-200/40"
            : "border-slate-200 bg-white focus:border-violet-400 focus:ring-violet-100"
        }`}
      />
      <button
        type="submit"
        disabled={busy}
        className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-700 px-6 py-3.5 font-semibold text-white shadow-lg shadow-violet-900/20 transition hover:-translate-y-0.5 disabled:opacity-60"
      >
        {busy ? "Scanning..." : "Check my website"}
      </button>
    </form>
  );
}

function ScoreRing({ score }) {
  const color = score >= 75 ? "text-emerald-600" : score >= 45 ? "text-amber-600" : "text-rose-600";
  return (
    <div className="flex flex-col items-center">
      <span className={`text-5xl font-extrabold ${color}`}>{score}</span>
      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Indicative score / 100</span>
    </div>
  );
}

export default function DpdpCheck() {
  useDocumentMeta(
    "DPDP Act website check | Pleadlaw",
    "Free scan of your website's privacy notice, cookie consent and trackers against the Digital Personal Data Protection Act, 2023 and DPDP Rules, 2025.",
    "/dpdp-check"
  );
  const [params, setParams] = useSearchParams();
  const initialUrl = params.get("url") || "";
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [exportError, setExportError] = useState("");
  const [filter, setFilter] = useState("all");
  const lastScanned = useRef("");

  const scan = async (url) => {
    setBusy(true);
    setError("");
    setReport(null);
    setExportError("");
    try {
      const response = await fetch("/api/dpdp-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error("The scan service is temporarily unavailable. Please try again.");
      }
      if (!response.ok) throw new Error(result.error || "The scan failed.");
      setReport(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "The scan failed.");
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (initialUrl && initialUrl !== lastScanned.current) {
      lastScanned.current = initialUrl;
      scan(initialUrl);
    }
  }, [initialUrl]);

  const startScan = (url) => {
    if (url === initialUrl) {
      lastScanned.current = url;
      scan(url);
    } else {
      setParams({ url });
    }
  };

  const exportReport = async (kind) => {
    setExportError("");
    try {
      if (kind === "docx") await downloadDpdpDocx(report);
      else openDpdpPrintView(report);
    } catch (e) {
      setExportError(e instanceof Error ? e.message : "Export failed.");
    }
  };

  return (
    <section className="mx-auto max-w-4xl px-4 py-12">
      <div className="mb-6 rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-900 px-6 py-9 text-white md:px-9">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-200">DPDP Act, 2023</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight">Is your website DPDP-ready?</h1>
        <p className="mt-3 max-w-2xl leading-relaxed text-indigo-100/80">
          Enter your website address. We check the public homepage and privacy notice for the notice, consent,
          rights, grievance, children's data and tracking requirements of the Act and the 2025 Rules.
        </p>
        <div className="mt-6">
          <DpdpUrlForm dark initial={initialUrl} busy={busy} onSubmit={startScan} />
        </div>
      </div>

      <DpdpDeadlineBanner />

      {busy && <p className="mt-8 text-center text-slate-500">Scanning the website and its privacy, terms, cookie, contact and sign-up pages. This usually takes under a minute, but slow websites can take a few minutes...</p>}
      {error && <p role="alert" className="mt-8 rounded-xl bg-rose-50 p-4 text-rose-800">{error}</p>}

      {report && (
        <div className="mt-8 space-y-6">
          <div className="surface-card flex flex-col gap-6 rounded-2xl p-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm text-slate-500">Scanned {new Date(report.scannedAt).toLocaleString("en-IN")}</p>
              <p className="mt-1 break-all text-lg font-bold text-slate-900">{report.url}</p>
              <p className="mt-1 break-all text-sm text-slate-600">
                Privacy notice:{" "}
                {report.privacyNoticeUrl ? (
                  <a href={report.privacyNoticeUrl} target="_blank" rel="noopener noreferrer" className="text-brand-700 underline">
                    {report.privacyNoticeUrl}
                  </a>
                ) : (
                  "not found"
                )}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-800">{report.counts.pass} fine</span>
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800">{report.counts.warn} to review</span>
                <span className="rounded-full bg-rose-100 px-2.5 py-1 text-rose-800">{report.counts.fail} gaps</span>
                <span className="rounded-full bg-slate-200 px-2.5 py-1 text-slate-700">{report.counts.manual} to verify internally</span>
              </div>
            </div>
            <ScoreRing score={report.score} />
          </div>

          <div className="flex flex-wrap gap-3">
            <button onClick={() => exportReport("docx")} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-slate-50">
              Download report (.docx)
            </button>
            <button onClick={() => exportReport("pdf")} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-slate-50">
              Print / Save as PDF
            </button>
            <Link to="/consultation?service=dpdp" className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
              Book a DPDP compliance review
            </Link>
          </div>
          {exportError && <p role="alert" className="text-sm text-rose-700">{exportError}</p>}

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter findings">
            {FILTERS.map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                aria-pressed={filter === value}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold ${filter === value ? "bg-slate-900 text-white" : "bg-white text-slate-700 shadow-sm hover:bg-slate-50"}`}
              >
                {label}
              </button>
            ))}
          </div>

          {report.categories.map((cat) => {
            const items = report.findings.filter((f) => f.category === cat.id && (filter === "all" || f.status === filter));
            if (!items.length) return null;
            return (
              <section key={cat.id}>
                <h2 className="mb-3 text-lg font-bold text-slate-900">{cat.label}</h2>
                <ul className="space-y-3">
                  {items.map((f) => <FindingCard key={f.id} f={f} />)}
                </ul>
              </section>
            );
          })}

          <details className="text-sm text-slate-600">
            <summary className="cursor-pointer font-semibold">Pages scanned ({report.pagesScanned.length})</summary>
            <ul className="mt-2 list-disc space-y-1 break-all pl-5">
              {report.pagesScanned.map((u) => <li key={u}>{u}</li>)}
            </ul>
          </details>

          <p className="text-xs leading-relaxed text-slate-500">
            This scan reads only publicly visible pages and uses keyword and pattern matching. It cannot see consent
            records, contracts, security controls or internal processes, and it may miss content loaded by
            JavaScript. Read the <Link to="/dpdp-guide" className="text-brand-700 underline">DPDP Guide</Link> for the full set of obligations.
          </p>
        </div>
      )}

      {!report && !busy && (
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            ["Notice and consent", "Every element of Section 5 and Rule 3, languages, implied or bundled consent, pre-ticked boxes and withdrawal."],
            ["Tracking, rights and contact", "Trackers versus consent, cookies on load, access / correction / erasure / nomination, Rule 14 request methods, DPO and grievance."],
            ["Security, children and more", "HTTPS, headers, cookie flags, breaches, retention, children, transfers, Significant Data Fiduciary duties, CERT-In and e-commerce rules."],
          ].map(([title, body]) => (
            <div key={title} className="surface-card rounded-2xl p-5">
              <h2 className="font-bold text-slate-900">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{body}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
