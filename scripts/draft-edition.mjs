// Drafts today's edition from the collected headlines using the Claude API.
//
// Reads:   out/candidates.json (from collect-feeds.mjs) and briefing.json (the previous edition)
// Writes:  out/draft-briefing.json  the draft edition, same shape as briefing.json
//          out/draft-preview.md     a readable preview for the editor (used as the pull request text)
//          out/draft-usage.json     tokens used and estimated cost
//
// Usage:   node scripts/draft-edition.mjs            (needs ANTHROPIC_API_KEY; costs about $0.11)
//          node scripts/draft-edition.mjs --dry-run  (free: writes the prompt to out/draft-prompt.txt)

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "out");
const dryRun = process.argv.includes("--dry-run");

const MODEL = "claude-sonnet-5-5";
// Prices per million tokens for the cost estimate (listed 3 Nov 2026; check Anthropic's pricing page).
const PRICE = { input: 2.0, output: 10.0 };

const candidates = JSON.parse(await readFile(join(outDir, "candidates.json"), "utf8"));
const previous = JSON.parse(await readFile(join(root, "briefing.json"), "utf8"));

// The edition date is today in the UK.
const ukDate = d => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
const editionDate = ukDate(new Date(candidates.generatedAt));
const ukTime = iso => new Date(iso).toLocaleString("en-GB", { timeZone: "Europe/London", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

if (candidates.items.length < 8) {
  console.error(`Only ${candidates.items.length} headlines collected; not enough to draft an edition.`);
  process.exit(1);
}

// ---------- The editorial brief ----------

const SYSTEM = `You are the editor of "The Daily AI Signal", a 3-minute daily briefing for busy builders and AI enthusiasts who know the basics of AI but hate jargon, hype and fluff. Each edition has exactly 5 stories, chosen because the reader can act on them or should know about them today, plus 3 headlines you deliberately skipped.

Choosing stories
- Pick the 5 developments that matter most to a builder today: new tools to try, price or access changes, workflow shifts, AI safety news, and important things to watch.
- Skip hype, funding rounds and valuations, listicles, opinion pieces, sponsored or "partner" content, entertainment pieces that only mention AI, and minor product posts, unless there is something concrete the reader can do.
- Strongly prefer stories covered by two or more different outlets (ideally an official source plus an independent outlet). Two headlines from the same outlet count as one source. Use every headline that covers the story as a source.
- Do not repeat a story from the previous edition unless there is a significant new development, and say so in editorNotes if you do.

Accuracy
- Only state facts about the news that appear in the headlines and summaries you are given. Never invent numbers, prices, dates, names, quotes or availability. If a detail isn't in the material, leave it out.
- Background explanations of well-established concepts (what a token is, what open-weight means) are fine.
- If a story was announced before today, say when in whatHappened (for example "On 30 November, ...").

Writing (British English, plain words)
- kicker: one or two words naming the category, e.g. Pricing, Tools, AI Safety, Open Models, Policy, Research, Access.
- headline: under 12 words, sentence case, says what happened.
- soWhat: one sentence, under 20 words, telling the reader how to react (try it, budget for it, be careful, watch for it).
- whatHappened: 1 to 3 plain-English sentences.
- whyItMatters: 2 or 3 sentences on why a builder should care.
- deepDive: 50 to 100 words of extra context and caveats for curious readers.
- Explain any technical term the first time it appears in soWhat, whatHappened or whyItMatters. No unexplained acronyms.

Skipped headlines
- Choose 3 headlines a reader might have seen and wondered about, with a one-line reason each, e.g. "Big money, but nothing you can use or do differently."
- Paraphrase the headline briefly; don't copy long headlines word for word.

Editor notes (for the human editor only; never published)
- You are made by Anthropic. If any chosen story is about Anthropic, say so, so the editor can judge it independently.
- Flag any story backed by only one outlet, anything you were unsure about, and anything that needs checking before publishing.
- Don't comment on the output format or source numbers; they are handled automatically.

Sources are given by the number in square brackets before each headline.`;

const prevList = previous.stories.map(s => `- ${s.headline}`).join("\n");
const candidateList = candidates.items
  .map((c, i) => `[${i}] ${c.title}\n    ${c.source} (${c.sourceType}), ${ukTime(c.published)}${c.summary ? `\n    ${c.summary}` : ""}`)
  .join("\n");

const USER = `Today is ${new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(`${editionDate}T12:00:00Z`))}.

Previous edition (${previous.date}):
${prevList}

Today's ${candidates.items.length} collected headlines (newest first, UK times):
${candidateList}

Draft today's edition.`;

// Structured output: the model can only cite sources by their number, so it can't invent links.
const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["stories", "skipped", "editorNotes"],
  properties: {
    stories: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["kicker", "headline", "soWhat", "whatHappened", "whyItMatters", "deepDive", "sourceIds"],
        properties: {
          kicker: { type: "string" },
          headline: { type: "string" },
          soWhat: { type: "string" },
          whatHappened: { type: "string" },
          whyItMatters: { type: "string" },
          deepDive: { type: "string" },
          sourceIds: { type: "array", items: { type: "integer" } }
        }
      }
    },
    skipped: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["headline", "why", "sourceId"],
        properties: {
          headline: { type: "string" },
          why: { type: "string" },
          sourceId: { type: "integer" }
        }
      }
    },
    editorNotes: { type: "array", items: { type: "string" } }
  }
};

await mkdir(outDir, { recursive: true });

if (dryRun) {
  const prompt = `SYSTEM:\n${SYSTEM}\n\nUSER:\n${USER}\n`;
  await writeFile(join(outDir, "draft-prompt.txt"), prompt, "utf8");
  const estTokens = Math.round(prompt.length / 4);
  console.log(`Dry run: prompt written to out/draft-prompt.txt`);
  console.log(`About ${estTokens.toLocaleString()} input tokens (rough estimate), ${candidates.items.length} headlines, edition date ${editionDate}.`);
  console.log(`Estimated cost per run with ${MODEL}: about $${((estTokens * PRICE.input + 10000 * PRICE.output) / 1e6).toFixed(2)} (assuming ~10,000 output tokens including thinking).`);
  process.exit(0);
}

// ---------- Call Claude ----------

// --replay <file>: rebuild the edition from a saved model reply, without calling the API (free; for testing).
const replayIndex = process.argv.indexOf("--replay");
const replayPath = replayIndex > -1 ? process.argv[replayIndex + 1] : null;

const { default: Anthropic } = await import("@anthropic-ai/sdk");

let message;
if (replayPath) {
  message = {
    model: `${MODEL} (replayed from ${replayPath})`,
    stop_reason: "end_turn",
    usage: { input_tokens: 0, output_tokens: 0 },
    content: [{ type: "text", text: await readFile(replayPath, "utf8") }]
  };
} else try {
  const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment
  message = await client.beta.messages
    .stream({
      model: MODEL,
      max_tokens: 32000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default", // if the model declines, the API retries on a fallback model
      thinking: { type: "adaptive" },
      output_config: {
        effort: "high",
        format: { type: "json_schema", schema: SCHEMA }
      },
      system: SYSTEM,
      messages: [{ role: "user", content: USER }]
    })
    .finalMessage();
} catch (error) {
  if (error instanceof Anthropic.AuthenticationError) {
    console.error("The API key was rejected. Check the ANTHROPIC_API_KEY secret.");
  } else if (error instanceof Anthropic.RateLimitError) {
    console.error("Rate limited by the API (or out of credit). Try again later.");
  } else if (error instanceof Anthropic.APIError) {
    console.error(`API error ${error.status}: ${error.message}`);
  } else {
    console.error(error);
  }
  process.exit(1);
}

if (message.stop_reason === "refusal") {
  console.error(`The model declined to draft (${message.stop_details?.category ?? "no category"}).`);
  process.exit(1);
}
if (message.stop_reason === "max_tokens") {
  console.error("The draft was cut off (max_tokens). Not publishing a partial edition.");
  process.exit(1);
}
const text = message.content.filter(b => b.type === "text").map(b => b.text).join("");
let draft;
try {
  draft = JSON.parse(text);
  if (!replayPath) await writeFile(join(outDir, "draft-raw.json"), text, "utf8"); // kept for --replay
} catch {
  console.error("The model's reply wasn't valid JSON.");
  await writeFile(join(outDir, "draft-raw.txt"), text, "utf8");
  process.exit(1);
}

// ---------- Build the edition ----------

const shortName = source => source.replace(/ (AI|blog|News|Newsroom)$/i, "").replace(/ Machine Learning blog$/i, "");
const shortTitle = title => {
  const words = title.split(/\s+/);
  return words.length <= 6 ? title : `${words.slice(0, 6).join(" ")}…`;
};
const candidateAt = id => {
  const c = candidates.items[id];
  if (!c) throw new Error(`The draft cited source [${id}], which doesn't exist.`);
  return c;
};

const edition = {
  date: editionDate,
  storiesScanned: candidates.items.length,
  stories: draft.stories.map((s, i) => {
    const seen = new Set();
    const picked = s.sourceIds.filter(id => !seen.has(id) && seen.add(id)).map(candidateAt);
    // If one outlet appears twice, add a short title so readers can tell the links apart.
    const nameCount = picked.reduce((m, c) => m.set(c.source, (m.get(c.source) ?? 0) + 1), new Map());
    const sources = picked.map(c => ({
      label: nameCount.get(c.source) > 1 ? `${shortName(c.source)}: ${shortTitle(c.title)}` : shortName(c.source),
      url: c.link
    }));
    return {
      id: `s${i + 1}`,
      kicker: s.kicker,
      headline: s.headline,
      soWhat: s.soWhat,
      whatHappened: s.whatHappened,
      whyItMatters: s.whyItMatters,
      deepDive: s.deepDive,
      sources
    };
  }),
  skipped: draft.skipped.map(k => ({ headline: k.headline, why: k.why, url: candidateAt(k.sourceId).link }))
};

// ---------- Preview for the editor ----------

const usage = message.usage;
const cost = (usage.input_tokens * PRICE.input + usage.output_tokens * PRICE.output) / 1e6;
const preview = [
  `## The Daily AI Signal: draft for ${editionDate}`,
  ``,
  `Drafted by ${message.model} from ${candidates.items.length} collected headlines. Merge to publish; edit \`briefing.json\` in this pull request to change anything; close it to keep the current edition.`,
  ``,
  ...(draft.editorNotes.length ? [`### Notes for the editor`, ``, ...draft.editorNotes.map(n => `- ${n}`), ``] : []),
  `### Stories`,
  ``,
  ...edition.stories.flatMap((s, i) => [
    `**${i + 1}. ${s.kicker.toUpperCase()}: ${s.headline}**  `,
    `_${s.soWhat}_`,
    ``,
    `- **What happened:** ${s.whatHappened}`,
    `- **Why it matters:** ${s.whyItMatters}`,
    `- **Deep dive:** ${s.deepDive}`,
    `- **Sources:** ${s.sources.map(x => `[${x.label}](${x.url})`).join(" · ")}`,
    ``
  ]),
  `### Skipped`,
  ``,
  ...edition.skipped.map(k => `- [${k.headline}](${k.url}): ${k.why}`),
  ``,
  `<sub>${usage.input_tokens.toLocaleString()} input + ${usage.output_tokens.toLocaleString()} output tokens, about $${cost.toFixed(3)}.</sub>`,
  ``
].join("\n");

await writeFile(join(outDir, "draft-briefing.json"), JSON.stringify(edition, null, 2) + "\n", "utf8");
await writeFile(join(outDir, "draft-preview.md"), preview, "utf8");
await writeFile(join(outDir, "draft-usage.json"), JSON.stringify({ model: message.model, usage, estimatedCostUSD: Number(cost.toFixed(4)) }, null, 2) + "\n", "utf8");

console.log(`Draft for ${editionDate} written to out/draft-briefing.json and out/draft-preview.md`);
console.log(`Tokens: ${usage.input_tokens} in, ${usage.output_tokens} out. Estimated cost $${cost.toFixed(3)}.`);
