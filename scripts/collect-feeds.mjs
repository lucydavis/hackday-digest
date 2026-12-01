// Feed collector: gathers the last N hours of AI headlines from the feeds in
// feeds.json and writes them to out/candidates.json (for the drafting step)
// and out/candidates.md (for a person to read).
//
// Usage:  node scripts/collect-feeds.mjs [--hours 24]
// Needs Node 18 or newer. No packages to install.

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(await readFile(join(root, "scripts", "feeds.json"), "utf8"));
const outDir = join(root, "out");

const hoursArg = process.argv.indexOf("--hours");
const windowHours = hoursArg > -1 ? Number(process.argv[hoursArg + 1]) : config.windowHours;
const now = new Date();
const cutoff = new Date(now.getTime() - windowHours * 60 * 60 * 1000);

const USER_AGENT = "daily-ai-signal-collector/1.0";
const TIMEOUT_MS = 20000;
const SUMMARY_MAX = 280;

// ---------- Tiny RSS / Atom reader (no dependencies) ----------

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code) => {
    if (code[0] === "#") {
      const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : match;
    }
    return ENTITIES[code.toLowerCase()] ?? match;
  });
}

// Text inside a tag, with CDATA unwrapped, entities decoded and HTML stripped.
function cleanText(raw) {
  if (!raw) return "";
  let text = raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  text = decodeEntities(text);          // feeds often escape their HTML once...
  text = text.replace(/<[^>]+>/g, " "); // ...so strip tags after decoding
  text = decodeEntities(text);          // ...and decode anything left inside
  return text.replace(/\s+/g, " ").trim();
}

function firstTag(block, names) {
  for (const name of names) {
    const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
    if (m) return m[1];
  }
  return "";
}

function linkOf(block) {
  // Atom: <link href="..."/> (prefer rel="alternate" or no rel)
  const atomLinks = [...block.matchAll(/<link\b([^>]*)\/?>/gi)].map(m => m[1]);
  for (const attrs of atomLinks) {
    const href = attrs.match(/href\s*=\s*["']([^"']+)["']/i);
    const rel = attrs.match(/rel\s*=\s*["']([^"']+)["']/i);
    if (href && (!rel || rel[1] === "alternate")) return decodeEntities(href[1]);
  }
  // RSS: <link>https://...</link>
  const rss = cleanText(firstTag(block, ["link"]));
  if (rss) return rss;
  const guid = cleanText(firstTag(block, ["guid", "id"]));
  return /^https?:\/\//.test(guid) ? guid : "";
}

function parseFeed(xml) {
  const blocks = [...xml.matchAll(/<(item|entry)\b[\s\S]*?<\/\1>/gi)].map(m => m[0]);
  return blocks.map(block => {
    const dateText = cleanText(firstTag(block, ["pubDate", "published", "updated", "dc:date"]));
    const date = dateText ? new Date(dateText) : null;
    return {
      title: cleanText(firstTag(block, ["title"])),
      link: linkOf(block),
      published: date && !Number.isNaN(date.getTime()) ? date : null,
      summary: cleanText(firstTag(block, ["description", "summary", "content:encoded", "content"]))
    };
  });
}

// ---------- Collect ----------

async function collect(feed) {
  const res = await fetch(feed.url, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml" },
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const all = parseFeed(await res.text());
  const filter = feed.onlyIfMatches ? new RegExp(feed.onlyIfMatches, "i") : null;
  const items = all
    .filter(item => item.title && item.link && item.published)
    .filter(item => item.published >= cutoff && item.published <= new Date(now.getTime() + 60 * 60 * 1000))
    .filter(item => !filter || filter.test(`${item.title} ${item.summary}`));
  return { total: all.length, undated: all.filter(i => !i.published).length, items };
}

function shorten(text) {
  if (text.length <= SUMMARY_MAX) return text;
  return text.slice(0, SUMMARY_MAX).replace(/\s+\S*$/, "") + "…";
}

// Same story URL with tracking bits or a trailing slash counts as one item.
function urlKey(link) {
  try {
    const u = new URL(link);
    return (u.hostname.replace(/^www\./, "") + u.pathname.replace(/\/+$/, "")).toLowerCase();
  } catch {
    return link;
  }
}
function titleKey(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

const results = await Promise.allSettled(config.feeds.map(collect));

const feeds = [];
const seenUrls = new Set();
const seenTitles = new Set();
const items = [];

config.feeds.forEach((feed, i) => {
  const r = results[i];
  if (r.status === "rejected") {
    feeds.push({ name: feed.name, url: feed.url, ok: false, error: String(r.reason?.message ?? r.reason) });
    return;
  }
  let kept = 0;
  for (const item of r.value.items) {
    const uk = urlKey(item.link);
    const tk = titleKey(item.title);
    if (seenUrls.has(uk) || seenTitles.has(tk)) continue;
    seenUrls.add(uk);
    seenTitles.add(tk);
    kept++;
    items.push({
      title: item.title,
      link: item.link,
      published: item.published.toISOString(),
      source: feed.name,
      sourceType: feed.type,
      summary: shorten(item.summary)
    });
  }
  feeds.push({ name: feed.name, url: feed.url, ok: true, itemsInFeed: r.value.total, undated: r.value.undated, inWindow: kept });
});

items.sort((a, b) => b.published.localeCompare(a.published));

const output = {
  generatedAt: now.toISOString(),
  windowHours,
  from: cutoff.toISOString(),
  feeds,
  items
};

// ---------- Write ----------

await mkdir(outDir, { recursive: true });
await writeFile(join(outDir, "candidates.json"), JSON.stringify(output, null, 2) + "\n", "utf8");

const london = d => new Date(d).toLocaleString("en-GB", { timeZone: "Europe/London", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const md = [
  `# Candidate headlines`,
  ``,
  `${items.length} items from the last ${windowHours} hours (${london(cutoff)} to ${london(now)}, UK time).`,
  ``,
  `## Feeds`,
  ``,
  `| Feed | Status | In window |`,
  `|---|---|---|`,
  ...feeds.map(f => `| ${f.name} | ${f.ok ? "OK" : `FAILED: ${f.error}`} | ${f.ok ? f.inWindow : "-"} |`),
  ``,
  `## Headlines (newest first)`,
  ``,
  ...items.map(it =>
    `- **${it.title}** (${it.source}, ${it.sourceType}, ${london(it.published)})  \n  ${it.summary ? it.summary + "  \n  " : ""}${it.link}`
  ),
  ``
].join("\n");
await writeFile(join(outDir, "candidates.md"), md, "utf8");

// ---------- Report ----------

console.log(`Window: last ${windowHours}h (since ${cutoff.toISOString()})`);
for (const f of feeds) {
  console.log(f.ok
    ? `  OK    ${f.name.padEnd(28)} ${String(f.inWindow).padStart(3)} in window (of ${f.itemsInFeed}${f.undated ? `, ${f.undated} undated` : ""})`
    : `  FAIL  ${f.name.padEnd(28)} ${f.error}`);
}
console.log(`${items.length} unique candidates written to out/candidates.json and out/candidates.md`);

// Fail loudly if too few feeds worked, so a scheduled run doesn't draft from scraps.
const working = feeds.filter(f => f.ok).length;
if (working < Math.ceil(config.feeds.length / 2)) {
  console.error(`Only ${working} of ${config.feeds.length} feeds worked.`);
  process.exitCode = 1;
}
