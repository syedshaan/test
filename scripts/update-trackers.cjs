// Builds api/_data/trackers.json from DuckDuckGo Tracker Radar (tracker blocklist) plus
// api/_data/trackers-extra.json. Keeps only what the scanner needs: owner, group and
// CNAME aliases. Run: node scripts/update-trackers.cjs
//
// Tracker Radar data © DuckDuckGo, licensed CC BY-NC-SA 4.0:
// https://github.com/duckduckgo/tracker-radar

const fs = require("fs");
const path = require("path");

const SOURCE = "https://staticcdn.duckduckgo.com/trackerblocking/v6/current/extension-tds.json";
const OUT = path.join(__dirname, "..", "api", "_data", "trackers.json");
const EXTRA = path.join(__dirname, "..", "api", "_data", "trackers-extra.json");

// Most privacy-relevant group wins when a domain has several categories.
const GROUP_ORDER = ["session_replay", "advertising", "marketing", "analytics", "social", "functional"];
const CATEGORY_GROUP = {
  "Session Replay": "session_replay",
  Advertising: "advertising",
  "Ad Motivated Tracking": "advertising",
  "Action Pixels": "advertising",
  "Ad Fraud": "advertising",
  "Third-Party Analytics Marketing": "marketing",
  Analytics: "analytics",
  "Audience Measurement": "analytics",
  "Social Network": "social",
  "Social - Share": "social",
  "Social - Comment": "social",
  Badge: "social",
  "Federated Login": "functional",
  SSO: "functional",
  "Online Payment": "functional",
  "Content Delivery": "functional",
  "Embedded Content": "functional",
  "Support Chat Widget": "functional",
  "Tag Manager": "analytics",
};

function pickGroup(categories) {
  const groups = categories.map((c) => CATEGORY_GROUP[c]).filter(Boolean);
  return GROUP_ORDER.find((g) => groups.includes(g)) || (categories.length ? "functional" : "analytics");
}

async function main() {
  const response = await fetch(SOURCE);
  if (!response.ok) throw new Error(`Tracker Radar HTTP ${response.status}`);
  const tds = await response.json();

  const trackers = {};
  for (const [domain, t] of Object.entries(tds.trackers || {})) {
    trackers[domain] = {
      owner: t.owner?.displayName || t.owner?.name || domain,
      group: pickGroup(t.categories || []),
      source: "ddg",
    };
  }
  const extraFile = JSON.parse(fs.readFileSync(EXTRA, "utf8"));
  for (const [domain, t] of Object.entries(extraFile.trackers)) trackers[domain] = { ...t, source: "pleadlaw" };

  // CNAME cloaking: first-party subdomains that point at a tracker.
  const cnames = {};
  for (const [alias, target] of Object.entries(tds.cnames || {})) cnames[alias] = target;

  const out = {
    generatedAt: new Date().toISOString(),
    source: SOURCE,
    attribution: "Tracker data from DuckDuckGo Tracker Radar (CC BY-NC-SA 4.0) and Pleadlaw additions.",
    trackers,
    cnames,
    pathRules: extraFile.pathRules || [],
  };
  fs.writeFileSync(OUT, JSON.stringify(out));
  console.log(`Wrote ${Object.keys(trackers).length} trackers and ${Object.keys(cnames).length} CNAMEs to ${OUT}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
