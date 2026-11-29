import { useState } from "react";
import { Link } from "react-router-dom";
import { useDocumentMeta } from "./pages.jsx";
import { DPDP_COMMENCEMENT, DPDP_PENALTIES, DPDP_SOURCES } from "../api/_lib/dpdp-checks.js";
import { DpdpDeadlineBanner } from "./DpdpCheck.jsx";

const chapters = [
  {
    title: "Who the Act applies to",
    ref: "Sections 2, 3 and 17",
    points: [
      "Digital personal data processed within India, whether collected online or collected offline and later digitised.",
      "Processing outside India if it is connected with offering goods or services to Data Principals in India.",
      "A Data Fiduciary decides the purpose and means of processing; a Data Processor processes on its behalf. The Data Fiduciary remains responsible for its processors.",
      "Excluded: personal or domestic use, and data made publicly available by the Data Principal or under a legal duty.",
      "Section 17 exempts some processing (for example enforcing legal rights, court functions, preventing offences, and certain mergers), but security safeguards under Section 8(5) still apply.",
    ],
  },
  {
    title: "Notice to the Data Principal",
    ref: "Section 5; Rule 3",
    points: [
      "Every request for consent must be accompanied or preceded by a notice.",
      "Rule 3: the notice must be understandable independently of any other information, in clear and plain language.",
      "It must give an itemised description of the personal data and the specified purpose, and an itemised description of the goods, services or uses enabled by the processing.",
      "It must give a communication link (website or app) and other means to withdraw consent, exercise rights and complain to the Data Protection Board.",
      "Give the option to read the notice in English or any language in the Eighth Schedule to the Constitution (Section 5(3)).",
      "If you hold data on consent given before the Act commenced, give those users a notice as soon as reasonably practicable (Section 5(2)).",
    ],
  },
  {
    title: "Consent, withdrawal and legitimate uses",
    ref: "Sections 4, 6 and 7; Rule 4",
    points: [
      "Process personal data only for a lawful purpose, with consent or for a 'certain legitimate use' listed in Section 7. There is no general 'legitimate interests' ground.",
      "Consent must be free, specific, informed, unconditional and unambiguous, given by a clear affirmative action, and limited to the data necessary for the purpose. Continued use of a site, pre-ticked boxes and bundled consent do not qualify.",
      "Each consent request must be in clear and plain language, offer English or an Eighth Schedule language, and give the contact details of the DPO or authorised person (Section 6(3)).",
      "Withdrawing consent must be as easy as giving it. After withdrawal, stop processing and make your processors stop within a reasonable time (Section 6(4)–(6)).",
      "The Data Fiduciary must prove that notice was given and consent obtained (Section 6(10)). Keep consent records.",
      "Consent Managers are registered with the Board, must be Indian companies, and let users give, manage, review and withdraw consent (Section 6(7)–(9); Rule 4, from 13 Nov 2026).",
      "Section 7 legitimate uses include data voluntarily provided for a specified purpose, State benefits and services, legal obligations, medical emergencies, disasters and employment purposes.",
    ],
  },
  {
    title: "Security safeguards and personal data breaches",
    ref: "Sections 8(5)–(6); Rules 6–7",
    points: [
      "Take reasonable security safeguards to prevent personal data breaches, including for processing done by your processors.",
      "Rule 6 minimum measures: encryption, obfuscation, masking or virtual tokens; access control; logs, monitoring and review to detect unauthorised access; backups and continuity measures; keep logs and relevant data for at least one year; and security terms in processor contracts.",
      "On a breach, inform each affected Data Principal without delay in plain language: what happened, likely consequences, steps taken, safety measures they can take, and a contact person.",
      "Inform the Board without delay, and send a detailed report within 72 hours of becoming aware of the breach (or longer if the Board allows).",
    ],
  },
  {
    title: "Retention and erasure",
    ref: "Section 8(7)–(8); Rule 8 and Third Schedule",
    points: [
      "Erase personal data when consent is withdrawn or once the specified purpose is no longer being served, unless the law requires retention, and make your processors erase it too.",
      "Large platforms must erase data after 3 years of user inactivity: e-commerce entities and social media intermediaries with at least 2 crore registered users in India, and online gaming intermediaries with at least 50 lakh. Users must be told at least 48 hours before erasure.",
      "Keep personal data, associated traffic data and processing logs for at least one year for the purposes set out in the Rules.",
    ],
  },
  {
    title: "Contact details and grievance redressal",
    ref: "Sections 8(9)–(10), 13; Rule 9",
    points: [
      "Publish, prominently on your website or app, the business contact information of the DPO (if applicable) or a person who can answer questions about processing, and include it in every response to a Data Principal.",
      "Set up an effective grievance redressal mechanism. Users must use it before approaching the Board.",
      "Respond to grievances within the period you publish, which must not exceed 90 days.",
    ],
  },
  {
    title: "Children and persons with disability",
    ref: "Section 9; Rules 10–12 and Fourth Schedule",
    points: [
      "Obtain verifiable consent of a parent before processing a child's (under 18) data. Use due diligence to check that the person is an adult and the parent, using reliable identity and age details or a virtual token (for example through DigiLocker).",
      "For a person with disability who has a lawful guardian, verify that the guardian is appointed by a court, designated authority or local committee under applicable law (Rule 11).",
      "Do not process data in a way likely to harm a child's well-being.",
      "No tracking, behavioural monitoring or targeted advertising directed at children.",
      "Rule 12 and the Fourth Schedule partly exempt some classes (for example healthcare, educational institutions and crèches) and purposes (for example real-time location for safety). Check before relying on them.",
    ],
  },
  {
    title: "Rights of Data Principals",
    ref: "Sections 11–15; Rule 14",
    points: [
      "Right to a summary of the personal data processed and the processing activities, and the identities of other Data Fiduciaries and Processors it was shared with (Section 11).",
      "Right to correction, completion, updating and erasure (Section 12).",
      "Right to grievance redressal (Section 13) and to nominate one or more individuals to act on death or incapacity (Section 14).",
      "Rule 14: publish on your website or app how to make a request and the details (such as username or customer ID) needed to identify the user. Respond within your published period, not more than 90 days.",
      "Duties of Data Principals include not impersonating others, not suppressing material information and not filing false or frivolous complaints (penalty up to ₹10,000).",
    ],
  },
  {
    title: "Processors, accuracy and accountability",
    ref: "Section 8(1)–(4)",
    points: [
      "Engage Data Processors only under a valid contract. You remain responsible for their processing.",
      "Ensure completeness, accuracy and consistency of data used to make decisions about a person or disclosed to another Data Fiduciary.",
      "Implement appropriate technical and organisational measures to comply with the Act and Rules.",
    ],
  },
  {
    title: "Significant Data Fiduciaries",
    ref: "Section 10; Rule 13",
    points: [
      "Notified by the Government based on the volume and sensitivity of data, risk to Data Principals' rights, and impact on sovereignty, security and public order.",
      "Must appoint a DPO based in India who answers to the board, and an independent data auditor.",
      "Must carry out a Data Protection Impact Assessment and an audit every 12 months and report key findings to the Board.",
      "Must check that algorithmic software used for processing does not risk Data Principals' rights, and follow any restrictions on transferring specified data outside India.",
    ],
  },
  {
    title: "Transfers outside India",
    ref: "Section 16; Rule 15",
    points: [
      "Transfers are allowed except to countries or territories the Government restricts by notification, and subject to any requirements the Government sets for making data available to foreign States.",
      "Sector laws with stricter rules continue to apply, for example RBI storage of payment system data in India (Section 16(2)).",
    ],
  },
  {
    title: "Data Protection Board, appeals and penalties",
    ref: "Sections 18–34, 44 and the Schedule; Rules 16–23",
    points: [
      "The Data Protection Board of India inquires into breaches and imposes penalties. It functions as a digital office, with online complaints.",
      "Appeals lie to the Telecom Disputes Settlement and Appellate Tribunal (TDSAT) within 60 days.",
      "Penalties are civil and set in the Schedule, up to ₹250 crore per instance. The Board may accept a voluntary undertaking.",
      "Section 44(2) omits Section 43A of the IT Act, so the SPDI Rules, 2011 regime falls away. Update notices that still rely on it.",
    ],
  },
  {
    title: "Related Indian laws for websites",
    ref: "Other laws",
    points: [
      "CERT-In Directions, 2022 (under Section 70B(6) of the IT Act): report specified cyber incidents to CERT-In within 6 hours, keep ICT logs for 180 days within India, and synchronise clocks with NIC/NPL time servers.",
      "Consumer Protection (E-Commerce) Rules, 2020: e-commerce entities must display legal name, address, customer care details and a grievance officer, acknowledge complaints within 48 hours and resolve them within one month.",
      "IT (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021: intermediaries must publish rules, a privacy policy and user agreement, and a Grievance Officer's name and contact details.",
    ],
  },
];

const basics = [
  {
    q: "What is the DPDP Act?",
    a: "It is India's law on how businesses and organisations may use people's personal information online, such as names, phone numbers, email addresses, locations or payment details. It was passed in August 2023, and the detailed rules came out in November 2025.",
  },
  {
    q: "Why does it matter to me?",
    a: "If your website, app or business collects any personal information from people in India, you must follow the law. Most of the duties apply from 13 May 2027. The Data Protection Board can impose penalties of up to ₹250 crore for serious failures.",
  },
  {
    q: "What is the main idea?",
    a: "Tell people clearly what you collect and why, ask before you use it, let them change their mind, keep it safe, delete it when you no longer need it, and give them someone to complain to.",
  },
];

const glossary = [
  ["Personal data", "Any information about a person who can be identified from it, for example a name, mobile number, email, IP address, photo or order history."],
  ["Data Principal", "The person the information is about: your customer, user, visitor or employee. For a child, the parent acts for them."],
  ["Data Fiduciary", "You: the business or organisation that decides why and how the information is used."],
  ["Data Processor", "A vendor that handles the information for you, such as a hosting, email, CRM, analytics or payment company. You remain responsible for them."],
  ["Consent", "A clear 'yes' given by the person, for example ticking an empty box or clicking 'I agree'. Silence, pre-ticked boxes or 'by using this site you agree' do not count."],
  ["Privacy notice", "A plain-language page that tells people what you collect, why, and how they can withdraw consent, use their rights and complain."],
  ["Personal data breach", "Any unauthorised access, loss, sharing or change of personal information, such as a hack or a misdirected email."],
  ["Data Protection Board", "The government body that hears complaints and imposes penalties. It works online."],
  ["Consent Manager", "A registered company that helps people give and withdraw consent across services. Using one is optional."],
];

const appliesSteps = [
  { q: "Do you collect personal information digitally, or collect it on paper and then type it into a computer?", no: "The Act does not apply to purely non-digital records." },
  { q: "Is it collected in India, or do you offer goods or services to people in India?", no: "The Act is unlikely to apply, but check the laws of the countries you serve." },
  { q: "Is it only for your own personal or household use?", yes: "Purely personal or domestic use is outside the Act.", invert: true },
];

const starter = [
  ["Make a list of the personal information you collect", "Write down every place you collect it (forms, sign-up, checkout, WhatsApp, apps, cookies), what you collect and why."],
  ["Publish a clear privacy notice", "Its own page, in plain language, listing each item of data and its purpose, how to withdraw consent, how to use rights and how to complain to the Data Protection Board."],
  ["Ask for consent properly", "Use unticked boxes or an 'I agree' button for each purpose. Never assume consent from use of the site."],
  ["Fix cookies and trackers", "Do not load analytics, advertising or session-recording tools until the visitor says yes. Offer 'Reject' as easily as 'Accept'."],
  ["Make withdrawing consent easy", "A link or setting that is as easy as giving consent, and actually stop the processing afterwards."],
  ["Name a contact person", "Publish the contact details of your Data Protection Officer or a person who can answer privacy questions, and set up a grievance channel."],
  ["Handle requests within 90 days", "People can ask for a summary of their data, correction, deletion or to nominate someone. Publish how to ask, and reply within your stated period."],
  ["Keep data safe and plan for breaches", "Use HTTPS, encryption, access control and logs (kept at least a year). If there is a breach, tell affected people and the Board quickly, with a detailed report within 72 hours."],
  ["Delete what you no longer need", "Set retention periods and erase data when the purpose is over or consent is withdrawn. Make your vendors do the same."],
  ["Take extra care with children", "Get verifiable parental consent for under-18s, and do not track them or show them targeted ads."],
];

const faq = [
  ["I am a small business or startup. Does this apply to me?", "Yes. There is no general exemption for small businesses. The Government may exempt some classes of startups from certain duties by notification, so check for any notification that covers you."],
  ["Is a privacy policy copied from another website enough?", "No. It must describe your own data, purposes, vendors and contact details, and meet the DPDP requirements. Many older policies were written for the IT Act SPDI rules or the EU GDPR and miss DPDP items."],
  ["Do I need a cookie banner?", "If you use cookies or tools that are not strictly necessary, such as analytics, advertising pixels or session recording, you need consent first, and a banner is the usual way to ask."],
  ["Do I need a Data Protection Officer?", "Only Significant Data Fiduciaries (notified by the Government) must appoint a DPO based in India. Everyone else must publish the contact of a person who can answer privacy questions."],
  ["What happens if I do not comply?", "People can complain to the Data Protection Board after using your grievance channel. The Board can inquire and impose penalties for each breach, up to ₹250 crore depending on the type and seriousness."],
  ["Is this website check enough to be compliant?", "No. It checks what is visible on your public website. Internal processes, contracts and security also matter; the report lists these as 'Needs your input'. Have an advocate review your position."],
];

export default function DpdpGuide() {
  useDocumentMeta(
    "DPDP Act, 2023 explained simply | Pleadlaw",
    "A plain-language guide to India's Digital Personal Data Protection Act, 2023 and DPDP Rules, 2025: what it means, whether it applies to you, a 10-step checklist, key dates and penalties.",
    "/dpdp-guide"
  );
  const fmt = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  const [answers, setAnswers] = useState({});
  const outcome = (() => {
    for (let i = 0; i < appliesSteps.length; i += 1) {
      const a = answers[i];
      if (a === undefined) return null;
      const s = appliesSteps[i];
      if (!s.invert && a === "no") return { applies: false, text: s.no };
      if (s.invert && a === "yes") return { applies: false, text: s.yes };
    }
    return { applies: true, text: "The DPDP Act is likely to apply to you. Start with the 10-step checklist below, and scan your website." };
  })();

  return (
    <section className="mx-auto max-w-4xl px-4 py-12">
      <div className="mb-6 rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-900 px-6 py-9 text-white md:px-9">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-200">Guide</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight">India's data protection law, explained simply</h1>
        <p className="mt-3 max-w-2xl leading-relaxed text-indigo-100/80">
          No legal background needed. Start with the basics, check whether it applies to you, then follow the 10 steps.
          The detailed legal section is at the end for your advocate or tech team.
        </p>
        <Link to="/dpdp-check" className="mt-6 inline-block rounded-xl bg-white px-5 py-3 font-semibold text-slate-900 hover:bg-cyan-50">
          Scan your website →
        </Link>
      </div>

      <nav aria-label="On this page" className="surface-card mb-8 rounded-2xl p-4 text-sm">
        <p className="font-semibold text-slate-900">On this page</p>
        <ol className="mt-2 grid gap-1 sm:grid-cols-2">
          {[["basics", "1. DPDP in 2 minutes"], ["words", "2. Key words explained"], ["applies", "3. Does it apply to me?"], ["steps", "4. 10 steps to get ready"], ["dates", "5. Key dates and penalties"], ["faq", "6. Common questions"], ["detail", "7. For your legal or tech team"]].map(([id, label]) => (
            <li key={id}><a href={`#${id}`} className="text-brand-700 hover:underline">{label}</a></li>
          ))}
        </ol>
      </nav>

      <h2 id="basics" className="scroll-mt-24 text-2xl font-bold text-slate-900">1. DPDP in 2 minutes</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {basics.map((b) => (
          <div key={b.q} className="surface-card rounded-2xl p-5">
            <h3 className="font-bold text-slate-900">{b.q}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{b.a}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-2xl bg-violet-50 p-5 text-sm leading-relaxed text-violet-950">
        <strong>An everyday example:</strong> a clothing website asks for your name, phone and address to deliver an order. Under the
        DPDP Act it must tell you why it needs them, use them only for that (not for marketing unless you agree), keep them
        safe, delete them when no longer needed, and tell you whom to contact if something goes wrong.
      </div>

      <h2 id="words" className="mt-12 scroll-mt-24 text-2xl font-bold text-slate-900">2. Key words explained</h2>
      <dl className="surface-card mt-4 divide-y divide-slate-100 rounded-2xl">
        {glossary.map(([term, meaning]) => (
          <div key={term} className="grid gap-1 p-4 sm:grid-cols-[200px_1fr]">
            <dt className="font-semibold text-slate-900">{term}</dt>
            <dd className="text-sm leading-relaxed text-slate-700">{meaning}</dd>
          </div>
        ))}
      </dl>

      <h2 id="applies" className="mt-12 scroll-mt-24 text-2xl font-bold text-slate-900">3. Does it apply to me?</h2>
      <div className="surface-card mt-4 space-y-4 rounded-2xl p-6">
        {appliesSteps.map((s, i) => {
          const reachable = appliesSteps.slice(0, i).every((prev, j) => (prev.invert ? answers[j] === "no" : answers[j] === "yes"));
          if (!reachable) return null;
          return (
            <div key={s.q}>
              <p className="font-semibold text-slate-900">{s.q}</p>
              <div className="mt-2 flex gap-2">
                {["yes", "no"].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setAnswers({ ...Object.fromEntries(Object.entries(answers).filter(([k]) => Number(k) < i)), [i]: v })}
                    aria-pressed={answers[i] === v}
                    className={`rounded-full px-4 py-1.5 text-sm font-semibold ${answers[i] === v ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
                  >
                    {v === "yes" ? "Yes" : "No"}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
        {outcome && (
          <p className={`rounded-xl p-4 text-sm font-semibold ${outcome.applies ? "bg-amber-50 text-amber-900" : "bg-emerald-50 text-emerald-900"}`}>
            {outcome.text}
          </p>
        )}
      </div>

      <h2 id="steps" className="mt-12 scroll-mt-24 text-2xl font-bold text-slate-900">4. 10 steps to get ready</h2>
      <ol className="mt-4 space-y-3">
        {starter.map(([title, body], i) => (
          <li key={title} className="surface-card flex gap-4 rounded-2xl p-5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-700 text-sm font-bold text-white">{i + 1}</span>
            <div>
              <h3 className="font-bold text-slate-900">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">{body}</p>
            </div>
          </li>
        ))}
      </ol>

      <h2 id="dates" className="mt-12 scroll-mt-24 text-2xl font-bold text-slate-900">5. Key dates and penalties</h2>
      <DpdpDeadlineBanner />
      <ol className="mt-4 space-y-3">
        {DPDP_COMMENCEMENT.map((c) => (
          <li key={c.date} className="surface-card rounded-2xl p-4">
            <p className="font-bold text-brand-700">{fmt(c.date)}</p>
            <p className="mt-1 text-sm text-slate-700">{c.label}</p>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-sm leading-relaxed text-slate-700">
        The Board decides penalties case by case, depending on how serious the breach was, how long it lasted and what you did
        to fix it. These are the maximums for each type of breach:
      </p>
      <div className="surface-card mt-3 overflow-x-auto rounded-2xl">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-700">
            <tr><th className="p-3">Type of breach</th><th className="p-3">Maximum penalty</th></tr>
          </thead>
          <tbody>
            {DPDP_PENALTIES.map((p) => (
              <tr key={p.breach} className="border-t border-slate-100">
                <td className="p-3 text-slate-700">{p.breach}</td>
                <td className="whitespace-nowrap p-3 font-semibold text-slate-900">{p.max}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 id="faq" className="mt-12 scroll-mt-24 text-2xl font-bold text-slate-900">6. Common questions</h2>
      <div className="mt-4 space-y-3">
        {faq.map(([q, a]) => (
          <details key={q} className="surface-card rounded-2xl p-5">
            <summary className="cursor-pointer font-semibold text-slate-900">{q}</summary>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{a}</p>
          </details>
        ))}
      </div>

      <h2 id="detail" className="mt-12 scroll-mt-24 text-2xl font-bold text-slate-900">7. For your legal or tech team</h2>
      <p className="mt-2 text-sm text-slate-600">The full obligations with section and rule references. Open any topic for detail.</p>
      <div className="mt-4 space-y-3">
        {chapters.map((ch) => (
          <details key={ch.title} className="surface-card rounded-2xl p-5">
            <summary className="flex cursor-pointer flex-wrap items-baseline justify-between gap-2">
              <span className="font-bold text-slate-900">{ch.title}</span>
              <span className="text-xs font-semibold text-slate-500">{ch.ref}</span>
            </summary>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
              {ch.points.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </details>
        ))}
      </div>

      <h2 className="mt-12 text-2xl font-bold text-slate-900">Official sources</h2>
      <ul className="mt-3 space-y-2 text-sm">
        {DPDP_SOURCES.filter((s) => !/tracker/i.test(s.label)).map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-brand-700 underline">{s.label}</a>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-xs leading-relaxed text-slate-500">
        This guide is a summary for general information and is not legal advice. Check the Act and Rules as notified and any
        later amendments, and consult a qualified advocate.{" "}
        <Link to="/consultation?service=dpdp" className="text-brand-700 underline">Book a DPDP compliance review</Link>.
      </p>
    </section>
  );
}
