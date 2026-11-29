import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDocumentMeta } from "./pages.jsx";
import { downloadDpdpDocx, openDpdpPrintView } from "./dpdp-report.js";

export const SEVERITY = {
  critical: { label: "Critical", badge: "bg-rose-600 text-white", bar: "border-rose-600", dot: "bg-rose-600" },
  high: { label: "High", badge: "bg-orange-500 text-white", bar: "border-orange-500", dot: "bg-orange-500" },
  medium: { label: "Medium", badge: "bg-amber-300 text-amber-950", bar: "border-amber-400", dot: "bg-amber-400" },
  low: { label: "Low", badge: "bg-slate-300 text-slate-800", bar: "border-slate-400", dot: "bg-slate-400" },
};

const RISK = {
  Critical: "from-rose-700 to-rose-600",
  High: "from-orange-600 to-orange-500",
  Medium: "from-amber-500 to-amber-400",
  Low: "from-emerald-600 to-emerald-500",
};

const TABS = [
  ["fail", "Gaps"],
  ["input", "Needs your input"],
  ["pass", "Passed"],
  ["note", "Notes"],
  ["tracking", "Trackers, vendors & cookies"],
  ["penalties", "Penalties"],
  ["method", "Method"],
];

const SEVERITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3 };

export function DpdpDeadlineBanner() {
  return (
    <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
      Most duties under the DPDP Act, 2023 and the DPDP Rules, 2025 apply from <strong>13 May 2027</strong>. Results are
      indicators from a scan of your public website, not legal conclusions. Have a qualified advocate review them.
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

function Evidence({ items }) {
  if (!items?.length) return null;
  return (
    <details className="mt-3 rounded-xl bg-slate-50 p-3 text-xs">
      <summary className="cursor-pointer font-semibold text-slate-700">Evidence ({items.length})</summary>
      <dl className="mt-2 space-y-1.5">
        {items.map((e, i) => (
          <div key={i} className="grid gap-1 sm:grid-cols-[180px_1fr]">
            <dt className="font-semibold text-slate-600">{e.label}</dt>
            <dd className="break-all font-mono text-slate-800">{e.value}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

function FixBlock({ code }) {
  const [copied, setCopied] = useState(false);
  if (!code) return null;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard not available
    }
  };
  return (
    <div className="mt-3 overflow-hidden rounded-xl bg-slate-900">
      <div className="flex items-center justify-between px-3 py-1.5 text-xs text-slate-300">
        <span className="font-semibold">Exact fix</span>
        <button type="button" onClick={copy} className="rounded px-2 py-0.5 font-semibold hover:bg-slate-700">{copied ? "Copied" : "Copy"}</button>
      </div>
      <pre className="overflow-x-auto px-3 pb-3 text-xs leading-relaxed text-emerald-200"><code>{code}</code></pre>
    </div>
  );
}

function FindingCard({ f, categoryLabel }) {
  const sev = SEVERITY[f.severity];
  const bar = f.status === "fail" ? sev.bar : f.status === "pass" ? "border-emerald-500" : f.status === "input" ? "border-violet-400" : "border-sky-400";
  return (
    <li className={`surface-card rounded-2xl border-l-4 p-5 ${bar}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{categoryLabel}</p>
          <h3 className="mt-0.5 font-bold text-slate-900">{f.title}</h3>
        </div>
        {f.status === "fail" && <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${sev.badge}`}>{sev.label}</span>}
        {f.status === "pass" && <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">Passed</span>}
      </div>
      <p className="mt-2 text-sm leading-relaxed text-slate-700">{f.detail}</p>
      {f.recommendation && (
        <p className="mt-2 text-sm leading-relaxed text-slate-900">
          <strong>What to do:</strong> {f.recommendation}
        </p>
      )}
      <p className="mt-2 text-xs text-slate-500">{f.provision}</p>
      {f.status === "fail" && <FixBlock code={f.fix} />}
      <Evidence items={f.evidence} />
    </li>
  );
}

function InputItem({ f, categoryLabel, checked, onToggle }) {
  return (
    <li className="surface-card flex gap-3 rounded-2xl p-4">
      <input type="checkbox" checked={checked} onChange={onToggle} className="mt-1 h-4 w-4 shrink-0 accent-violet-600" aria-label={`Done: ${f.title}`} />
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{categoryLabel}</p>
        <h3 className={`font-semibold ${checked ? "text-slate-400 line-through" : "text-slate-900"}`}>{f.title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">{f.detail}</p>
        <p className="mt-1 text-xs text-slate-500">{f.provision}</p>
      </div>
    </li>
  );
}

function Summary({ report, onShowFormula, showFormula }) {
  const top = report.priorities.slice(0, 5);
  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-xl shadow-slate-200/70 ring-1 ring-slate-200">
      <div className={`bg-gradient-to-r ${RISK[report.risk]} px-6 py-5 text-white md:px-8`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">Overall risk</p>
            <p className="text-4xl font-extrabold">{report.risk}</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">Days to 13 May 2027</p>
            <p className="text-4xl font-extrabold">{report.daysToDeadline}</p>
          </div>
        </div>
      </div>
      <div className="grid gap-6 p-6 md:grid-cols-[220px_1fr] md:p-8">
        <div>
          <p className="text-6xl font-extrabold text-slate-900">
            {report.score}
            <span className="text-2xl text-slate-400">/100</span>
          </p>
          <p className="text-sm font-semibold text-slate-600">Compliance score (verified checks)</p>
          <button type="button" onClick={onShowFormula} className="mt-1 text-xs font-semibold text-brand-700 underline">
            How is this calculated?
          </button>
          <div className="mt-4 space-y-1.5 text-sm">
            {["critical", "high", "medium", "low"].map((s) => (
              <p key={s} className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${SEVERITY[s].dot}`} />
                <span className="w-16 text-slate-600">{SEVERITY[s].label}</span>
                <strong>{report.counts[s]}</strong>
              </p>
            ))}
            <p className="pt-1 text-slate-600">
              <strong className="text-emerald-700">{report.counts.pass}</strong> passed ·{" "}
              <strong className="text-violet-700">{report.counts.input}</strong> need your input
            </p>
          </div>
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Fix first</h2>
          {top.length ? (
            <ol className="mt-3 space-y-2">
              {top.map((p) => (
                <li key={p.id} className="flex gap-3 rounded-xl bg-slate-50 p-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">{p.rank}</span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {p.title} <span className={`ml-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${SEVERITY[p.severity].badge}`}>{SEVERITY[p.severity].label}</span>
                    </p>
                    {p.recommendation && <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{p.recommendation}</p>}
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-sm text-slate-600">No verified gaps. Work through the "Needs your input" checklist.</p>
          )}
          {report.penaltyExposure.highest && (
            <p className="mt-4 rounded-xl border border-rose-100 bg-rose-50 p-3 text-xs leading-relaxed text-rose-900">
              <strong>Penalty categories involved:</strong>{" "}
              {report.penaltyExposure.table.filter((r) => r.gaps.length).map((r) => `${r.provision} (${r.max.toLowerCase()}, ${r.gaps.length} gap${r.gaps.length > 1 ? "s" : ""})`).join(" · ")}.{" "}
              Amounts are maximums per type of breach and are not added together. See the Penalties tab.
            </p>
          )}
        </div>
      </div>
      {showFormula && (
        <div className="border-t border-slate-100 bg-slate-50 px-6 py-4 text-sm leading-relaxed text-slate-700 md:px-8">
          {report.scoreFormula.text}
          <br />
          {report.method.scoring}
        </div>
      )}
      <div className="flex flex-wrap gap-x-6 gap-y-1 border-t border-slate-100 px-6 py-3 text-xs text-slate-500 md:px-8">
        <span>Report ID: <strong className="font-mono text-slate-700">{report.reportId}</strong></span>
        <span>Scanned {new Date(report.scannedAt).toLocaleString("en-IN")}</span>
        <span>Mode: {report.mode === "browser" ? "Full browser" : "HTML only"}</span>
        <span>{report.pagesChecked.length} URLs checked</span>
        <span>{Math.round(report.durationMs / 1000)} s</span>
      </div>
    </div>
  );
}

export function PenaltyTable({ report }) {
  const color = { "Gaps found": "text-rose-700", "Needs your input": "text-violet-700", "No gaps found": "text-emerald-700", "Not assessable from a website": "text-slate-500" };
  return (
    <div className="surface-card overflow-x-auto rounded-2xl">
      <h3 className="px-4 pt-4 font-bold text-slate-900">Penalty exposure by Schedule item</h3>
      <p className="px-4 pt-1 text-xs text-slate-500">{report.penaltyExposure.note}</p>
      <table className="mt-2 w-full text-left text-sm">
        <thead className="bg-slate-100 text-slate-700">
          <tr><th className="p-3">#</th><th className="p-3">Type of breach</th><th className="p-3">Maximum</th><th className="p-3">This scan</th></tr>
        </thead>
        <tbody>
          {report.penaltyExposure.table.map((row) => (
            <tr key={row.key} className="border-t border-slate-100 align-top">
              <td className="p-3 text-slate-500">{row.item}</td>
              <td className="p-3 text-slate-700">{row.breach} <span className="text-xs text-slate-400">({row.provision})</span></td>
              <td className="whitespace-nowrap p-3 font-semibold text-slate-900">{row.max}</td>
              <td className="p-3 text-xs">
                <strong className={color[row.status]}>{row.status}</strong>
                {row.gaps.length > 0 && <ul className="mt-1 list-disc pl-4 text-slate-600">{row.gaps.map((g) => <li key={g}>{g}</li>)}</ul>}
                {!row.gaps.length && row.inputs.length > 0 && <p className="mt-1 text-slate-500">{row.inputs.length} item(s) to confirm</p>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TrackingTab({ report }) {
  const [showAll, setShowAll] = useState(false);
  const cookies = showAll ? report.cookies : report.cookies.filter((c) => c.tracking || c.party === "third");
  return (
    <div className="space-y-6">
      <div className="surface-card overflow-x-auto rounded-2xl">
        <h3 className="px-4 pt-4 font-bold text-slate-900">Vendors receiving data ({report.vendors.length})</h3>
        <table className="mt-2 w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-700">
            <tr><th className="p-3">Company</th><th className="p-3">Type</th><th className="p-3">Named in notice</th><th className="p-3">Domains</th></tr>
          </thead>
          <tbody>
            {report.vendors.map((v) => (
              <tr key={v.name} className="border-t border-slate-100">
                <td className="p-3 font-semibold text-slate-900">{v.name}</td>
                <td className="p-3 text-slate-700">{v.groupLabel}</td>
                <td className="p-3 text-xs">{v.namedInNotice === true ? "Yes" : v.namedInNotice === false ? <strong className="text-rose-700">No</strong> : report.privacyNotice?.state === "found" || report.privacyNotice?.state === "unrecognised" ? "—" : "No notice"}</td>
                <td className="break-all p-3 font-mono text-xs text-slate-600">{v.domains.join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="surface-card overflow-x-auto rounded-2xl">
        <h3 className="px-4 pt-4 font-bold text-slate-900">Trackers detected on first load ({report.trackers.length})</h3>
        <table className="mt-2 w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-700">
            <tr><th className="p-3">Company</th><th className="p-3">Type</th><th className="p-3">Requests</th><th className="p-3">Domains</th></tr>
          </thead>
          <tbody>
            {report.trackers.map((t) => (
              <tr key={`${t.owner}-${t.group}`} className="border-t border-slate-100">
                <td className="p-3 font-semibold text-slate-900">{t.owner}</td>
                <td className="p-3 text-slate-700">{t.groupLabel}</td>
                <td className="p-3">{t.requests}</td>
                <td className="break-all p-3 font-mono text-xs text-slate-600">{t.domains.join(", ")}</td>
              </tr>
            ))}
            {!report.trackers.length && <tr><td colSpan={4} className="p-3 text-slate-500">No known trackers detected.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="surface-card overflow-x-auto rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4">
          <h3 className="font-bold text-slate-900">Cookies set before any choice ({report.cookies.length})</h3>
          <button type="button" onClick={() => setShowAll(!showAll)} className="text-xs font-semibold text-brand-700 underline">
            {showAll ? "Show tracking and third-party only" : "Show all cookies"}
          </button>
        </div>
        <table className="mt-2 w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-700">
            <tr><th className="p-3">Name</th><th className="p-3">Domain</th><th className="p-3">Party</th><th className="p-3">Tracking</th><th className="p-3">Lifetime</th><th className="p-3">Flags</th></tr>
          </thead>
          <tbody>
            {cookies.map((c, i) => (
              <tr key={`${c.name}-${c.domain}-${i}`} className="border-t border-slate-100">
                <td className="break-all p-3 font-mono text-xs">{c.name}</td>
                <td className="break-all p-3 text-xs text-slate-600">{c.domain}</td>
                <td className="p-3 text-xs">{c.party}</td>
                <td className="p-3 text-xs">{c.tracking ? <strong className="text-rose-700">Yes{c.owner ? ` (${c.owner})` : ""}</strong> : "No"}</td>
                <td className="p-3 text-xs">
                  {c.lifetimeDays == null ? "session" : <span className={c.lifetimeDays > 365 ? "font-bold text-rose-700" : ""}>{c.lifetimeDays} days</span>}
                </td>
                <td className="p-3 text-xs">{[c.secure && "Secure", c.httpOnly && "HttpOnly", c.sameSite && `SameSite=${c.sameSite}`].filter(Boolean).join(", ") || "none"}</td>
              </tr>
            ))}
            {!cookies.length && <tr><td colSpan={6} className="p-3 text-slate-500">No cookies in this view.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MethodTab({ report }) {
  return (
    <div className="surface-card space-y-5 rounded-2xl p-6 text-sm leading-relaxed text-slate-700">
      <section>
        <h3 className="font-bold text-slate-900">How this scan was done</h3>
        <p className="mt-1">{report.method.summary}</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5">{report.method.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      </section>
      <section>
        <h3 className="font-bold text-slate-900">Scoring</h3>
        <p className="mt-1">{report.method.scoring}</p>
      </section>
      <section>
        <h3 className="font-bold text-slate-900">Limits</h3>
        <ul className="mt-1 list-disc space-y-1 pl-5">{report.method.limits.map((s) => <li key={s}>{s}</li>)}</ul>
        <p className="mt-2 text-xs text-slate-500">{report.method.trackerData} Tracker data date: {String(report.method.trackerDataDate).slice(0, 10)}.</p>
      </section>
      <details>
        <summary className="cursor-pointer font-bold text-slate-900">URLs checked ({report.pagesChecked.length})</summary>
        <ul className="mt-2 space-y-1 text-xs">
          {report.pagesChecked.map((p, i) => (
            <li key={i} className="break-all font-mono">
              {p.status || "error"} · {p.url}
              {p.source ? ` · ${p.source}` : ""}
              {p.accepted?.length ? ` · accepted as ${p.accepted.join(", ")}` : ""}
              {p.result ? ` · ${p.result}` : ""}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

export default function DpdpCheck() {
  useDocumentMeta(
    "DPDP Act website check | Pleadlaw",
    "Free scan of your website against the Digital Personal Data Protection Act, 2023 and DPDP Rules, 2025: privacy notice, consent, trackers, cookies, rights, security and more.",
    "/dpdp-check"
  );
  const [params, setParams] = useSearchParams();
  const initialUrl = params.get("url") || "";
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [exportError, setExportError] = useState("");
  const [tab, setTab] = useState("fail");
  const [showFormula, setShowFormula] = useState(false);
  const [done, setDone] = useState({});
  const lastScanned = useRef("");

  const scan = async (url) => {
    setBusy(true);
    setError("");
    setReport(null);
    setExportError("");
    setTab("fail");
    setDone({});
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
        throw new Error(response.status === 504 ? "The scan took too long. Please try again." : "The scan service is temporarily unavailable. Please try again.");
      }
      if (!response.ok || result.error) throw new Error(result.error || "The scan failed.");
      setReport(result);
    } catch (e) {
      const dropped = e instanceof TypeError || /failed to fetch|network|load failed/i.test(String(e?.message));
      setError(
        dropped
          ? "The connection was interrupted before the scan finished. This can happen on office networks, VPNs or weak connections during long scans. Please try again, or try from a different network."
          : e instanceof Error ? e.message : "The scan failed."
      );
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

  const categoryLabel = useMemo(() => Object.fromEntries((report?.categories || []).map((c) => [c.id, c.label])), [report]);
  const byStatus = (status) => {
    const items = (report?.findings || []).filter((f) => f.status === status);
    return status === "fail" ? items.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]) : items;
  };
  const tabCount = (id) => (id === "tracking" ? report?.vendors.length : id === "method" || id === "penalties" ? null : byStatus(id).length);

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <div className="mb-6 rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-900 px-6 py-9 text-white md:px-9">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-200">DPDP Act, 2023</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight">Is your website DPDP-ready?</h1>
        <p className="mt-3 max-w-2xl leading-relaxed text-indigo-100/80">
          Enter your website address. We open it in a real browser, record trackers and cookies before any click, find your
          privacy notice and legal pages, and check them against the Act and the 2025 Rules.
        </p>
        <div className="mt-6">
          <DpdpUrlForm dark initial={initialUrl} busy={busy} onSubmit={startScan} />
        </div>
      </div>

      <DpdpDeadlineBanner />

      {busy && (
        <p className="mt-8 text-center text-slate-500">
          Scanning the website, its trackers and cookies, and its privacy, cookie, terms, contact and sign-up pages. This usually
          takes under a minute, but slow websites can take a few minutes...
        </p>
      )}
      {error && <p role="alert" className="mt-8 rounded-xl bg-rose-50 p-4 text-rose-800">{error}</p>}

      {report && (
        <div className="mt-8 space-y-6">
          <Summary report={report} showFormula={showFormula} onShowFormula={() => setShowFormula(!showFormula)} />

          <div className="flex flex-wrap items-center gap-3">
            <p className="mr-auto break-all text-sm text-slate-600">
              <strong className="text-slate-900">{report.url}</strong>
              {" · "}Privacy notice:{" "}
              <strong className={report.privacyNotice?.state === "found" ? "text-emerald-700" : "text-rose-700"}>
                {report.privacyNoticeLabel || (report.privacyNoticeUrl ? "Found" : "Not found")}
              </strong>
              {report.privacyNoticeUrl && (
                <>
                  {" "}(<a href={report.privacyNoticeUrl} target="_blank" rel="noopener noreferrer" className="text-brand-700 underline">{report.privacyNoticeUrl}</a>)
                </>
              )}
            </p>
            <button onClick={() => exportReport("docx")} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-slate-50">
              Download report (.docx)
            </button>
            <button onClick={() => exportReport("pdf")} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-slate-50">
              Print / Save as PDF
            </button>
            <Link to="/consultation?service=dpdp" className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
              Book a DPDP review
            </Link>
          </div>
          {exportError && <p role="alert" className="text-sm text-rose-700">{exportError}</p>}

          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2" role="tablist">
            {TABS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === id ? "bg-slate-900 text-white" : "bg-white text-slate-700 shadow-sm hover:bg-slate-50"}`}
              >
                {label}
                {tabCount(id) != null && <span className="ml-1.5 opacity-70">{tabCount(id)}</span>}
              </button>
            ))}
          </div>

          {tab === "input" && (
            <p className="text-sm text-slate-600">
              These duties cannot be checked from outside your organisation, so they are not counted in the score. Tick each one
              once you have confirmed it internally.
            </p>
          )}
          {(tab === "fail" || tab === "pass" || tab === "note") && (
            <ul className="space-y-3">
              {byStatus(tab).map((f) => <FindingCard key={f.id} f={f} categoryLabel={categoryLabel[f.category]} />)}
              {!byStatus(tab).length && <li className="text-sm text-slate-500">Nothing here.</li>}
            </ul>
          )}
          {tab === "input" && (
            <ul className="space-y-3">
              {byStatus("input").map((f) => (
                <InputItem key={f.id} f={f} categoryLabel={categoryLabel[f.category]} checked={Boolean(done[f.id])} onToggle={() => setDone({ ...done, [f.id]: !done[f.id] })} />
              ))}
            </ul>
          )}
          {tab === "tracking" && <TrackingTab report={report} />}
          {tab === "method" && <MethodTab report={report} />}
          {tab === "penalties" && <PenaltyTable report={report} />}
        </div>
      )}

      {!report && !busy && (
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            ["Real-browser check", "We load your homepage like a visitor and record every tracker, cookie and storage item set before any click."],
            ["Finds your legal pages", "Footer links, sitemaps and common paths are searched for your privacy notice, cookie policy, terms, contact and sign-up pages."],
            ["Clear priorities", "An overall risk level, a score you can trace, the gaps to fix first, and evidence for every finding."],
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
