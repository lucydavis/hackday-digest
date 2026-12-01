// Fetches a news article and returns its readable text (no dependencies).
// Used by the drafter so Claude can read the actual articles, not just headlines.
//
// Free test:  node scripts/article-text.mjs <url> [<url> ...]

import { pathToFileURL } from "node:url";

const USER_AGENT = "Mozilla/5.0 (compatible; daily-ai-signal/1.0)";
const MAX_CHARS = 9000;       // about 2,200 tokens per article
const MIN_USEFUL_CHARS = 400; // less than this usually means a paywall or a blocked page

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", mdash: "—", ndash: "–", hellip: "…" };

function decode(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, code) => {
    if (code[0] === "#") {
      const n = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return ENTITIES[code.toLowerCase()] ?? m;
  });
}

const BOILERPLATE = /^(sign up|subscribe|advertisement|related:|read more|share this|follow us|image:|photo:|credit:|©|all rights reserved)/i;

export function extractText(html) {
  let h = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|svg|nav|header|footer|aside|form|figure|iframe|button)\b[\s\S]*?<\/\1>/gi, " ");

  // Prefer the <article> (largest one), then <main>, then the whole body.
  const articles = [...h.matchAll(/<article\b[\s\S]*?<\/article>/gi)].map(m => m[0]);
  const main = h.match(/<main\b[\s\S]*?<\/main>/i)?.[0];
  const scope = articles.sort((a, b) => b.length - a.length)[0] ?? main ?? h;

  const blocks = [...scope.matchAll(/<(p|h2|h3|li|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/gi)]
    .map(m => decode(m[2].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim())
    .filter(t => t.length >= 40 && !BOILERPLATE.test(t));

  // Drop exact repeats (menus and pull quotes often appear twice).
  const seen = new Set();
  const text = blocks.filter(t => !seen.has(t) && seen.add(t)).join("\n\n");
  return text.length > MAX_CHARS ? text.slice(0, MAX_CHARS).replace(/\s+\S*$/, "") + " […]" : text;
}

// Returns { ok, text, reason }.
export async function fetchArticle(url) {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "text/html" },
      redirect: "follow",
      signal: AbortSignal.timeout(15000)
    });
    if (!res.ok) return { ok: false, text: "", reason: `HTTP ${res.status}` };
    const type = res.headers.get("content-type") ?? "";
    if (!type.includes("html")) return { ok: false, text: "", reason: `not a web page (${type})` };
    const html = (await res.text()).slice(0, 3_000_000);
    const text = extractText(html);
    if (text.length < MIN_USEFUL_CHARS) return { ok: false, text: "", reason: "too little readable text (paywall or blocked?)" };
    return { ok: true, text, reason: "" };
  } catch (error) {
    return { ok: false, text: "", reason: error.name === "TimeoutError" ? "timed out" : error.message };
  }
}

// ---- Free test from the command line ----
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const url of process.argv.slice(2)) {
    const r = await fetchArticle(url);
    console.log(`${r.ok ? "OK  " : "FAIL"} ${String(r.text.length).padStart(5)} chars  ${url}${r.ok ? "" : `  (${r.reason})`}`);
    if (r.ok) console.log(`     "${r.text.slice(0, 160).replace(/\n/g, " ")}…"`);
  }
}
