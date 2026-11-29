# pleadlaw

## Startup Guide and team

The website's **Startup Guide** is available from the main navigation and at
`/startup-guide`. It provides a plain-English overview of entity choices,
founder and business documents, conditional compliance topics, reporting,
intellectual property, funding, online business, dispute prevention, and
expansion or closure. It links to official government resources and includes a
questionnaire-driven checklist that can be printed or downloaded. Checklist
completion marks are stored only in the visitor's browser.

The guide is general information, not legal, tax, accounting, or investment
advice. It does not determine which requirements apply to a particular
business. Review the current law, applicable rules, commencement notifications,
thresholds, exemptions, and State or local requirements before publishing
substantive legal updates.

The **Our Team** page is available at `/team`. Profiles are shown in this order:
Amirah Rizvi, Advocate Akash Singh, Aman Rizvi, and Luv Tripathi. The page also
links to the supplied Pleadlaw Facebook and Instagram profiles.

To edit guide copy or official-resource links, update `src/StartupGuide.jsx`.
To edit team bios or social links, update `src/Team.jsx`. Route and navigation
changes belong in `src/App.jsx`.

## Updating jobs and articles

There is currently no public admin panel or CMS. Website content is maintained
in the repository, and changes reach the site after they are committed to the
production branch and Vercel finishes a deployment.
For routine edits in the GitHub website, open the target file, choose the
pencil/Edit control, make the content change, review the diff, and commit it to
`main`. Then check Vercel's Deployments page for a **Ready** production
deployment before considering the live update complete.

### Update a job listing manually

1. Open `public/jobs.json` on GitHub and choose **Edit**.
2. Add or update an entry inside the existing `jobs` array. Use a unique `id`,
   an accurate `title`, `organisation`, `type` or `sector`, a valid ISO `posted`
   date, an HTTPS `url` to the announcement, and a concise `description`.
   Include `location`, `lastDate`, and a positive integer `vacancyCount` only
   when the source explicitly states them. An optional image must be an HTTPS
   image URL.
3. Keep manually managed listings without `autoCollected: true`; that flag is
   reserved for the RSS importer. Listings should have a recent `posted` date,
   an identifiable sector, and a working source link to display on the site.
4. Save the JSON and commit the edit to `main`. Check that the Vercel deployment
   for that commit is **Ready**, then refresh the Jobs page.

The importer removes expired auto-collected listings and can deduplicate
similar announcements. It does not verify that a vacancy is still open; check
the employer's notice before publishing or applying.

### Update a legal-news article manually

1. Open `public/news.json` on GitHub and choose **Edit**.
2. Add an item to the existing array with a unique `id`, `title`, brief
   `summary`, `source`, HTTPS `url`, ISO `date`, and `category`. An optional
   `image` should be an HTTPS image URL that the publisher permits other sites
   to display.
3. Save valid JSON and commit the edit to `main`. Check the Vercel deployment
   and confirm the story appears on the News page. The homepage only displays
   articles with a usable image.

The scheduled feed workflow runs every six hours and also supports a manual
run from GitHub **Actions → Update feeds → Run workflow**. It discovers items
from the feeds in `scripts/feeds.config.json`, updates the feed-generated JSON
files, and commits generated changes. Check the workflow log for rejected
items or fetch errors. To add an automated source, add a working RSS feed to
that configuration and preserve the existing JSON shape. The importer may
remove old or over-limit auto-published stories, so do not treat feed-managed
JSON as a permanent archive.

For either workflow, use **Preview changes** before committing, avoid editing
the JSON punctuation or enclosing array/object, and verify the resulting
deployment. A CMS or protected editorial dashboard would be a separate future
feature; do not put passwords, API keys, or other secrets in these public
content files.

## Automatic job listings

The scheduled feed workflow runs every six hours. Job announcements from
`jobLeads` are saved to `public/jobs-pending.json` and auto-published to
`public/jobs.json` when they have an HTTPS link, a relevant role, a recognizable
sector, and were published within the previous 20 days. Discovery includes legal
roles and internships, ministry and government openings, Big Four legal/tax/
audit/compliance opportunities, and government law-college teaching positions.
Items with a missing or invalid publication date are not published.
Old auto-collected listings are removed on each run; manually maintained
records are preserved in the JSON file, but the website only displays records
with a publication date in the 20-day window, a source link, and an identifiable
sector. The Jobs page shows up to 50 results, including at least 20 preferred
opportunities from internships, ministries, Big Four firms, and government law
colleges when enough eligible listings are available. A stated vacancy count
must be no more than 2,000 and can appear on only one listing; listings without
a stated count remain eligible. Syndicated auto-collected posts with
substantially matching job-title terms are deduplicated. Broad vacancy stories
still need a relevant role or one of the targeted opportunity types, and
auto-collected listings older than 20 days are removed on the next feed run.
Job cards display publisher-provided HTTPS images when available and use a
branded, text-led career banner otherwise. The banner links to the source
listing. Feed images can be added to existing
listings during a later feed refresh. Job cards do not show a generic employer
placeholder or an auto-collected badge; applicants are still reminded to
confirm details with the employer. The job-card grid uses the same three-column
desktop layout and landscape image ratio as the News cards, with long text
clamped to keep cards compact.

Auto-published listings are marked `autoCollected`, not verified. The website
shows the source and tells readers to confirm the vacancy before applying.
RSS summaries are shown as descriptions when the feed supplies useful text.
Vacancy counts and application deadlines are extracted only when explicitly
stated in the feed; missing details are not guessed. Many Google News RSS
results provide only a headline and a Google News article link, not the full
vacancy notice. In those cases, the card links to the article and asks readers
to check the employer's notice for complete details.

News RSS sources include SCC Online, Bar & Bench, LiveLaw, Verdictum, and a
Google News legal-news search that identifies the publisher in each item.
News feeds are capped at three fetched entries per source per run and five
published entries per publisher. The website also interleaves stories from
different publishers so one source does not fill the first page.

News cards show an image when the RSS item provides one through
`media:content`, `media:thumbnail`, an image enclosure, or an image embedded
in its description/content. Only HTTPS image URLs are accepted, and images
are loaded directly from the publisher rather than copied or proxied. Some
publishers may block external display; cards use branded artwork when an
image is missing or cannot be loaded. Existing stories gain an image the next
time their RSS item is fetched with usable image metadata. The homepage only
shows news with an image URL; the News page still includes stories without one.

Recruitment RSS searches cover Supreme Court and High Court recruitment,
legal vacancies, judicial-services opportunities, internships, ministry/legal
and policy roles, Big Four opportunities, and government law-college teaching
in India through Google News. Results must include a relevant role and job,
vacancy, recruitment, or internship signal, a recognizable sector, a valid link,
and a publication date no older than 20 days. These are discovery feeds, not official sources,
so matching results remain marked as auto-collected and unverified. Exclusion
counts are logged by reason in the GitHub Actions run log.

The importer currently reads RSS 2.0 `<item>` entries. A source without an RSS
feed needs a dedicated parser or an API integration before it can be automated.

Example official source:

```json
{
  "name": "Example Court Vacancies",
  "url": "https://example.gov.in/vacancies/feed.xml",
  "type": "rss",
  "category": "job-lead",
  "organisation": "Example Court",
  "jobType": "Government",
  "location": "India"
}
```

The workflow commits the generated JSON files to `main`; if the Vercel project
deploys from `main`, those commits trigger the website update.

## Consultation request form

The consultation form collects the visitor's name, age, city/state, Indian
mobile number, email, requested service, query, preferred contact method, and
consent. It does not take payment. A Vercel serverless endpoint sends the
submission to the site owner's inbox using Resend; submissions are not saved
in the website repository or a database. The visitor's email is set as the
reply-to address so the owner can respond directly.

To enable email delivery:

1. Create a Resend account and verify a sender domain/address as required by
   Resend.
2. In Vercel, open the Pleadlaw project settings and add these Environment
   Variables for Production (and Preview if needed):
   - `OWNER_EMAIL`: the inbox that should receive consultation requests.
   - `RESEND_API_KEY`: the private Resend API key. Keep it in Vercel only; do
     not put it in frontend code or commit it.
   - `RESEND_FROM_EMAIL`: the verified sender, for example
     `Pleadlaw <consultations@your-verified-domain>`.
3. Redeploy the site after saving the variables, then submit a test request.

The endpoint validates the form and checks that the request comes from the
same site. Configure rate limiting or bot protection in Vercel for the API
route before sharing the form publicly. Email delivery depends on the Resend
account and verified sender being configured correctly.

## AI drafting

The AI Drafter sends the selected document type and visitor-provided details to
a Vercel serverless endpoint, which calls Google Gemini. Draft details are not
saved by the website. Visitors should avoid entering unnecessary confidential
or personal information and should have every generated draft reviewed by a
qualified advocate. The required fields change with the document type: for
example, petitions ask for court/place, parties, facts, and relief; agreements
ask for the parties and agreement terms; RTI applications ask for the public
authority and information requested. The endpoint validates the selected
document's fields before sending a concise prompt to Gemini. Field length and
output limits help control token usage.
For consumer complaints, the form also asks for complainant and seller details
and the commission level (including "Not sure"). The prompt instructs Gemini
not to invent a complaint number, verification, declaration, legal citations,
or a compensation amount based on the purchase price.
Each document type has its own output instructions: petitions, notices,
agreements, affidavits, NDAs, consumer complaints, and RTI applications receive
different headings and section structures, and Gemini is instructed not to
claim that an unsigned document has been filed, served, sworn, or executed.
The drafter asks for state and city/place context and, where applicable, a
court or commission selection. These location and forum entries are user
provided; the tool does not determine jurisdiction or confirm that a selected
court is legally appropriate. The interface tells users to confirm the forum
with a qualified advocate.

To enable drafting:

1. Create a Gemini API key in Google AI Studio. If a key has been exposed in a
   chat, source file, or public repository, revoke it and create a replacement.
   Use an authorization key or restrict a standard key to the Gemini API.
2. Add the replacement as `GEMINI_API_KEY` in the Vercel project's Environment
   Variables. Keep it server-side; do not add it to frontend code or commit it.
3. The endpoint defaults to the current budget-oriented `gemini-3.1-flash-lite`
   model. If you set an optional `GEMINI_MODEL` environment variable, use a
   model ID currently available to your Gemini API key.
4. Redeploy the Vercel project. The `/api/draft-petition` endpoint reads the
   key from the server environment and does not return it to the browser.

The endpoint and form use the same document schema in `src/draft-schema.js`.
The endpoint validates the selected document's required fields and options,
limits input and output size, and only accepts same-origin POST requests.
Google Gemini usage is subject to Google's terms, privacy policy, model
availability, and API quotas. The draft generator does not process payments.
Set usage quotas and configure rate limiting or bot protection before making
the endpoint widely available.

If generation fails, the form displays guidance for common Gemini HTTP errors.
For the exact failure status, open the Vercel project's **Deployments**, select
the active deployment, and inspect its **Functions** logs for
`/api/draft-petition`. Confirm `GEMINI_API_KEY` is set for the deployment's
environment and redeploy after changing it.
The endpoint retries transient network failures and Gemini 429/5xx responses
up to two times with short exponential backoff. Persistent quota or service
errors still require waiting or checking the Gemini project limits/status.

## DPDP Check (website scanner)

`/dpdp-check` scans a public website for indicators of readiness under the Digital Personal Data
Protection Act, 2023 and the DPDP Rules, 2025. `/dpdp-guide` is a plain-language guide.

**How it works:** `api/dpdp-scan.js` fetches the homepage and, in parallel, finds the privacy notice,
terms, cookie policy, contact/grievance and sign-up/login pages (homepage links first, then common
paths). It also tests the HTTP-to-HTTPS redirect and `/.well-known/security.txt`, and reads the cookies set
on first load. `api/_lib/dpdp-checks.js` then runs about 70 checks in 12 groups, each citing its section
or rule and the maximum penalty:

- Applicability and governing law (s. 3, s. 44(2) repeal of IT Act s. 43A / SPDI, GDPR-only notices)
- Notice: s. 5 and Rule 3 (standalone, itemised data, purposes, withdrawal link, Board complaint, plain
  language, Eighth Schedule languages, legacy consents under s. 5(2))
- Consent: ss. 6–7 and Rule 4 (implied consent, pre-ticked and bundled boxes, notice at forms, easy
  withdrawal, no "legitimate interests", Consent Managers, consent records)
- Cookies and tracking (25 trackers, consent tool and script gating, reject option, cookies set before
  consent, session-replay tools)
- Rights: ss. 11–14 and Rule 14 (access, correction/erasure, nomination, request method and identifiers,
  response time of no more than 90 days, account deletion)
- Contact and grievance: ss. 8(9)–(10), 13 and Rule 9
- Security and breaches: ss. 8(5)–(6) and Rules 6–7 (HTTPS, redirect, HSTS, CSP, other headers, mixed
  content, form transport, cookie flags, version disclosure, security.txt, breach process)
- Retention: s. 8(7)–(8), Rule 8 and Third Schedule
- Children and persons with disability: s. 9, Rules 10–12
- Processors, sharing and transfers: ss. 8(1)–(2), 11(1)(b), 16 and Rule 15
- Accountability and Significant Data Fiduciaries: ss. 8(3)–(4), 10 and Rule 13
- Related laws: CERT-In Directions 2022, Consumer Protection (E-Commerce) Rules 2020, IT Intermediary
  Rules 2021

Obligations that cannot be seen from public pages are returned as "Verify internally" items, so the report
covers every requirement. Reports can be downloaded as .docx or printed to PDF (`src/dpdp-report.js`).

**Safety:** only http/https on ports 80/443; credentials in URLs are rejected; every resolved IP is checked
at connect time (blocks localhost, private, link-local/metadata, CGNAT, multicast and IPv6 local ranges,
including after redirects); max 4 redirects, 8 s timeout per request, 1.5 MB response cap; same-origin
requests only; 10 scans per IP per hour (uses Upstash when `UPSTASH_REDIS_REST_URL` /
`UPSTASH_REDIS_REST_TOKEN` are set, otherwise a per-instance memory limit). No new env vars are required.

**Limits:** keyword and pattern matching on server-rendered HTML only. It cannot see JavaScript-rendered
content, consent records, contracts or internal controls. Results are indicators, not legal conclusions.
