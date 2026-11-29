import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Routes, Route, Link, NavLink, useLocation } from "react-router-dom";
import { Home } from "./pages.jsx";
import ErrorBoundary from "./ErrorBoundary.jsx";

const named = (name) => () => import("./pages.jsx").then((m) => ({ default: m[name] }));
const News = lazy(named("News"));
const Jobs = lazy(named("Jobs"));
const KnowYourLaw = lazy(named("KnowYourLaw"));
const KnowYourLawDetail = lazy(named("KnowYourLawDetail"));
const Consultation = lazy(named("Consultation"));
const Drafter = lazy(named("Drafter"));
const Policies = lazy(named("Policies"));
const StartupGuide = lazy(() => import("./StartupGuide.jsx"));
const Team = lazy(() => import("./Team.jsx"));
const DpdpCheck = lazy(() => import("./DpdpCheck.jsx"));
const DpdpGuide = lazy(() => import("./DpdpGuide.jsx"));

const links = [
  { to: "/dpdp-check", label: "DPDP Check" },
  { to: "/dpdp-guide", label: "DPDP Guide" },
  { to: "/consultation", label: "Book Consultation" },
];

const resourceLinks = [
  { to: "/news", label: "News" },
  { to: "/jobs", label: "Jobs" },
  { to: "/startup-guide", label: "Startup Guide" },
  { to: "/drafter", label: "AI Drafter" },
  { to: "/know-your-law", label: "Know Your Law" },
  { to: "/team", label: "Our Team" },
];

function ResourcesMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const location = useLocation();
  const active = resourceLinks.some((l) => location.pathname.startsWith(l.to));

  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (e.type === "keydown" ? e.key === "Escape" : !ref.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="true"
        className={`rounded-full px-3 py-2 text-sm font-medium transition ${
          active ? "bg-violet-50 text-brand-700" : "text-slate-600 hover:bg-slate-50 hover:text-brand-700"
        }`}
      >
        Resources ▾
      </button>
      {open && (
        <ul className="absolute right-0 mt-2 w-52 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
          {resourceLinks.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                className={({ isActive }) =>
                  `block rounded-xl px-3 py-2 text-sm ${isActive ? "bg-violet-50 text-brand-700" : "text-slate-700 hover:bg-slate-50"}`
                }
              >
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Navbar() {
  const [open, setOpen] = useState(false);
  const linkClass = ({ isActive }) =>
    `rounded-full px-3 py-2 text-sm font-medium transition ${
      isActive ? "bg-violet-50 text-brand-700" : "text-slate-600 hover:bg-slate-50 hover:text-brand-700"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/85 shadow-sm backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6">
        <Link to="/" className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-slate-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-700 text-sm text-white shadow-md shadow-violet-200">
            P
          </span>
          Pleadlaw
        </Link>
        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} className={linkClass}>
                {l.label}
              </NavLink>
            </li>
          ))}
          <li>
            <ResourcesMenu />
          </li>
        </ul>
        <button
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold shadow-sm md:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          Menu
        </button>
      </nav>
      {open && (
        <ul id="mobile-menu" className="space-y-2 border-t bg-white px-4 py-3 md:hidden">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                className={linkClass}
                onClick={() => setOpen(false)}
              >
                {l.label}
              </NavLink>
            </li>
          ))}
          <li className="px-3 pt-2 text-xs font-bold uppercase tracking-wider text-slate-400">Resources</li>
          {resourceLinks.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} className={linkClass} onClick={() => setOpen(false)}>
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-12 border-t border-slate-800 bg-[#11182f] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-10 text-sm md:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:justify-between">
          <div>
            <p className="font-bold tracking-wide text-white">Pleadlaw</p>
            <p className="mt-1 max-w-md">
              DPDP Act compliance checks and guidance for Indian websites, plus legal information, career resources and AI drafting support.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link to="/dpdp-check" className="hover:text-white">DPDP Check</Link>
            <Link to="/dpdp-guide" className="hover:text-white">DPDP Guide</Link>
            <Link to="/news" className="hover:text-white">News</Link>
            <Link to="/startup-guide" className="hover:text-white">Startup Guide</Link>
            <Link to="/team" className="hover:text-white">Our Team</Link>
            <Link to="/drafter" className="hover:text-white">AI Drafter</Link>
            <Link to="/policies" className="hover:text-white">Policies</Link>
          </div>
        </div>
        <p className="mt-6 border-t border-slate-700 pt-4 text-xs leading-relaxed text-slate-400">
          Content on this website is for general information only and does not constitute legal advice.
          Submitting a consultation form does not by itself establish an advocate-client relationship.
          AI-generated drafts must be reviewed by a qualified advocate. DPDP scan results are automated
          indicators from public pages, not legal conclusions. This website does not process
          payments; any professional service fees are communicated in advance.
        </p>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow"
      >
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="flex-1" tabIndex={-1}>
        <ErrorBoundary>
        <Suspense fallback={<p className="px-4 py-12 text-center text-slate-500">Loading...</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dpdp-check" element={<DpdpCheck />} />
          <Route path="/dpdp-guide" element={<DpdpGuide />} />
          <Route path="/news" element={<News />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/startup-guide" element={<StartupGuide />} />
          <Route path="/team" element={<Team />} />
          <Route path="/know-your-law" element={<KnowYourLaw />} />
          <Route path="/know-your-law/:slug" element={<KnowYourLawDetail />} />
          <Route path="/consultation" element={<Consultation />} />
          <Route path="/drafter" element={<Drafter />} />
          <Route path="/policies" element={<Policies />} />
        </Routes>
        </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}
