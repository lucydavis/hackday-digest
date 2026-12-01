// Automatic checks for an edition file (briefing.json or a draft).
//
// Usage:
//   node scripts/check-edition.mjs [file] [--candidates out/candidates.json]
//                                  [--previous briefing.json] [--links] [--date YYYY-MM-DD]
//                                  [--edition breakfast]   (story and skipped counts come from the edition)
//
//   --candidates  every source link must come from the collected headlines
//   --previous    flag stories that repeat the previous edition
//   --links       check that every link actually opens
//   --date        the edition must be for this date
//
// Errors stop the edition (exit code 1). Warnings are shown to the editor.

import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { loadEdition } from "./edition.mjs";

const args = process.argv.slice(2);
const flag = name => args.includes(name);
const option = name => {
  const i = args.indexOf(name);
  return i > -1 ? args[i + 1] : undefined;
};
const optionValues = new Set(["--candidates", "--previous", "--date", "--edition"].map(option).filter(Boolean));
const file = args.find(a => !a.startsWith("--") && !optionValues.has(a)) ?? "briefing.json";

export async function checkEdition(edition, { candidates, previous, links, date, storyCount = 5, skippedCount = 3 } = {}) {
  const errors = [];
  const warnings = [];
  const err = msg => errors.push(msg);
  const warn = msg => warnings.push(msg);

  const isText = v => typeof v === "string" && v.trim().length > 0;
  const isUrl = v => {
    try { return ["http:", "https:"].includes(new URL(v).protocol); } catch { return false; }
  };

  // ---- Edition basics ----
  if (!/^\d{4}-\d{2}-\d{2}$/.test(edition.date ?? "")) err(`date must look like 2026-12-01 (got ${JSON.stringify(edition.date)})`);
  if (date && edition.date !== date) err(`date is ${edition.date}, expected ${date}`);
  if (!Number.isInteger(edition.storiesScanned) || edition.storiesScanned < 5) err("storiesScanned must be a whole number of at least 5");

  // ---- Stories ----
  const stories = Array.isArray(edition.stories) ? edition.stories : [];
  if (stories.length !== storyCount) err(`there must be exactly ${storyCount} stories (found ${stories.length})`);

  const ids = new Set();
  const allLinks = [];
  stories.forEach((s, i) => {
    const name = `Story ${i + 1}${isText(s.headline) ? ` ("${s.headline.slice(0, 50)}")` : ""}`;
    for (const field of ["id", "kicker", "headline", "soWhat", "whatHappened", "whyItMatters", "deepDive"]) {
      if (!isText(s[field])) err(`${name}: missing ${field}`);
    }
    if (ids.has(s.id)) err(`${name}: duplicate id ${s.id}`);
    ids.add(s.id);

    if (isText(s.headline) && s.headline.length > 110) warn(`${name}: headline is long (${s.headline.length} characters)`);
    if (isText(s.soWhat) && s.soWhat.length > 160) warn(`${name}: "So What" line is long (${s.soWhat.length} characters)`);
    if (isText(s.kicker) && s.kicker.length > 20) warn(`${name}: kicker is long ("${s.kicker}")`);

    const sources = Array.isArray(s.sources) ? s.sources : [];
    // Two links from the same outlet are one source, not two.
    const outlets = new Set(sources.filter(src => isUrl(src.url)).map(src => outletOf(src.url)));
    if (sources.length === 0) err(`${name}: needs at least one source`);
    else if (outlets.size === 1) {
      warn(`${name}: only one outlet (${[...outlets][0]})${sources.length > 1 ? ` across ${sources.length} links` : ""}; check it before publishing`);
    }
    sources.forEach(src => {
      if (!isText(src.label)) err(`${name}: a source is missing its label`);
      if (!isUrl(src.url)) err(`${name}: source link is not a web address (${src.url})`);
      else allLinks.push({ where: name, url: src.url });
    });
  });

  // ---- Skipped ----
  const skipped = Array.isArray(edition.skipped) ? edition.skipped : [];
  if (skipped.length < skippedCount || skipped.length > skippedCount + 1) {
    err(`there must be ${skippedCount} or ${skippedCount + 1} skipped headlines (found ${skipped.length})`);
  }
  skipped.forEach((k, i) => {
    const name = `Skipped ${i + 1}`;
    if (!isText(k.headline)) err(`${name}: missing headline`);
    if (!isText(k.why)) err(`${name}: missing reason`);
    if (!isUrl(k.url)) err(`${name}: link is not a web address (${k.url})`);
    else allLinks.push({ where: name, url: k.url });
  });

  // ---- Links must come from the collected headlines ----
  if (candidates) {
    const known = new Set(candidates.items.map(c => normaliseUrl(c.link)));
    for (const { where, url } of allLinks) {
      if (!known.has(normaliseUrl(url))) err(`${where}: link is not one of today's collected headlines (${url})`);
    }
  }

  // ---- No repeats from the previous edition ----
  if (previous && previous.date !== edition.date) {
    const prevUrls = new Set(previous.stories.flatMap(s => s.sources.map(x => normaliseUrl(x.url))));
    const prevHeadlines = new Set(previous.stories.map(s => words(s.headline)));
    stories.forEach((s, i) => {
      const repeatedLink = (s.sources ?? []).some(x => prevUrls.has(normaliseUrl(x.url)));
      if (repeatedLink || prevHeadlines.has(words(s.headline ?? ""))) {
        warn(`Story ${i + 1}: may repeat a story from the ${previous.date} edition`);
      }
    });
  }

  // ---- Links open ----
  if (links) {
    const results = await Promise.all(allLinks.map(async l => ({ ...l, status: await linkStatus(l.url) })));
    for (const r of results) {
      if (r.status === "error" || (typeof r.status === "number" && r.status >= 400 && ![401, 403, 429].includes(r.status))) {
        err(`${r.where}: link doesn't open (${r.status}) ${r.url}`);
      } else if ([401, 403, 429].includes(r.status)) {
        warn(`${r.where}: site refused the automatic check (${r.status}); open it yourself: ${r.url}`);
      }
    }
  }

  return { errors, warnings };
}

function normaliseUrl(link) {
  try {
    const u = new URL(link);
    return (u.hostname.replace(/^www\./, "") + u.pathname.replace(/\/+$/, "")).toLowerCase();
  } catch {
    return String(link);
  }
}

// The outlet behind a link, e.g. "techcrunch.com" (subdomains like blogs.nvidia.com count as nvidia.com).
function outletOf(link) {
  const parts = new URL(link).hostname.replace(/^www\./, "").split(".");
  const twoPartSuffix = /^(co|com|org|gov|ac)\.[a-z]{2}$/.test(parts.slice(-2).join("."));
  return parts.slice(twoPartSuffix ? -3 : -2).join(".");
}

function words(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

async function linkStatus(url) {
  const opts = { redirect: "follow", headers: { "User-Agent": "daily-ai-signal-checker/1.0" }, signal: AbortSignal.timeout(20000) };
  try {
    let res = await fetch(url, { ...opts, method: "HEAD" });
    if (res.status === 405 || res.status === 501) res = await fetch(url, { ...opts, method: "GET" });
    return res.status;
  } catch {
    return "error";
  }
}

// ---- Run from the command line ----
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const readJson = async p => JSON.parse(await readFile(p, "utf8"));
  const edition = await readJson(file);
  const candidatesPath = option("--candidates");
  const previousPath = option("--previous");
  const profile = await loadEdition();
  const { errors, warnings } = await checkEdition(edition, {
    storyCount: profile.stories,
    skippedCount: profile.skipped,
    candidates: candidatesPath ? await readJson(candidatesPath) : undefined,
    // A first edition has no previous file yet; that's fine.
    previous: previousPath ? await readJson(previousPath).catch(() => undefined) : undefined,
    links: flag("--links"),
    date: option("--date")
  });

  console.log(`Checked ${file} (${edition.date})`);
  for (const e of errors) console.log(`  ERROR    ${e}`);
  for (const w of warnings) console.log(`  WARNING  ${w}`);
  if (!errors.length && !warnings.length) console.log("  All checks passed.");
  else console.log(`  ${errors.length} error(s), ${warnings.length} warning(s).`);
  if (errors.length) process.exitCode = 1;
}
