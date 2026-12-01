# Product Requirements Document: AI for Breakfast

*Formerly "Daily AI Signal Briefing" / "The Daily AI Signal" (renamed in D23) · Status: v1 live at [lucydavis.github.io/hackday-digest](https://lucydavis.github.io/hackday-digest/); daily drafting pipeline built, first scheduled run Wednesday 2 December 2026 · Last updated: Tuesday 1 December 2026 · Changes since the agreed draft are recorded in the [Decision Log](#10-decision-log).*

## 1. The User, Problem & Desired Outcome

* **Primary User:** Busy builder/enthusiast who wants high-signal AI updates without information overload.

* **Secondary User:** Fellow AI enthusiasts at a hack day (comfortable with core AI concepts, allergic to dense research jargon and fluff).

* **The Problem:** Staying current on AI takes too much time, generic news feeds are full of hype and press releases, and raw AI chat summaries dump walls of text without editorial curation or clear next steps.

* **Desired Outcome:** In under 3 minutes on a single uncluttered page, a reader can scan the top 5 actionable AI developments in plain English, adjust reading depth globally with one tactile control (or peek into a single headline), understand *why* each story matters, and reach a clear, satisfying "caught up" finish line.

## 2. Visual & Editorial Direction (Modernized *The Economist* Inspiration)

Inspired by *The Economist*’s digital *Espresso* edition—combining print editorial authority with crisp, modern web micro-interactions:

* **Color Palette:**

  * **Canvas:** Warm newsprint cream (`#F8F7F4`) to eliminate harsh glare and evoke print gravitas.

  * **Surface / Elevated Pill:** Crisp warm white (`#FFFFFF`) with hairline borders (`#E2DFD9`) for the tactile depth switcher and completion card.

  * **Primary Ink:** Deep charcoal (`#121212`) for headlines and body copy; muted slate (`#595959`) for metadata and kickers.

  * **Signature Accent:** *Economist* crimson (`#E3120B`) used deliberately for the top 4px masthead bar, category kickers, the active slider pill, sticky progress bar, and completion seal.

* **Typography & Optical Hierarchy (Google Fonts):**

  * **Headlines & Masthead:** *Newsreader* (`22px–26px`, tight `-0.02em` tracking, `1.2` line-height) for authoritative editorial presence, falling back to Georgia. *(D5)*

  * **Body & UI:** *Inter* (`15px–16px`, generous `1.6` line-height, `65ch` max measure) for effortless scanning, falling back to the system sans-serif. *(D5)*

  * **Kicker Eyebrows:** `11px` uppercase tracked crimson labels (`0.08em` letter-spacing) above each headline. There are no separate action tags or badges. *(D6)*

* **Layout, Sticky Controls & Micro-Interactions:**

  * **Single-Column Editorial Sheet:** Centered reading column (`max-width: 680px`) with generous vertical breathing room (`28px–32px` per story row) separated by `1px` hairline dividers (`#E2DFD9`) rather than heavy drop-shadow boxes.

  * **Tactile Segmented Depth Switcher (No Raw Range Input):** Replace the default browser `<input type="range">` with a modern, sticky **3-stop tactile segmented track** (`30 Secs` • `2 Mins` • `Deep Dive`) featuring a smooth sliding crimson indicator pill, bold active text, and full drag/click/arrow-key support.

  * **Sticky 3px Progress Line:** Anchored directly beneath the sticky depth switcher so the reader sees live progress (`X of 5 read`) while scrolling.

  * **Smooth Transitions (`200ms ease-out`):** Story cards smoothly expand/collapse when changing depth and glide out gracefully when marked **Done**; hovering a headline shifts it to crimson with a subtle `+` / `−` peek indicator.

  * **Clean Masthead:** Title and edition date only, with no curation stats line, warning banners or placeholder clutter. *(D22, superseding D12)*

## 3. Main User Journey

1. **Scan the Signal Feed:** User lands on today's edition (Tuesday 1 December 2026) under a 4px crimson-topped masthead and views **5 clean story rows** defaulted to **30 Seconds** depth. Each row displays an uppercase crimson kicker, serif headline, 1-line "So What" takeaway, and a subtle **Done** button. *(D6)*

2. **Adjust Depth Globally (1 Master Slider):** Dragging or clicking the sticky **3-Stop Depth Switcher** dynamically morphs all 5 stories in place:

   * **30 Seconds (Default):** Headline + 1-line punchy "So What" takeaway.

   * **2 Minutes:** Smoothly expands every card to reveal plain-English *What Happened* + *Why It Matters*.

   * **Deep Dive:** Smoothly expands every card to reveal technical context and clickable source links.

3. **Single-Card Tap-to-Peek Override:** While the master switcher is set to `30 Seconds` (or `2 Minutes`), tapping any individual headline expands *just that story* to full depth in place; tapping it again collapses it back to the global level. Moving the master switcher resets any peeked stories so every card matches the chosen depth. At `Deep Dive` the peek indicator is hidden because every story is already fully open. *(D8, D9)*

4. **Dismiss & Reach the Finish Line:** Clicking **Done** on a story smoothly checks it off and advances the sticky progress bar (`X of 5 read`). Once all 5 stories are cleared, the feed transitions into a **"You're caught up on AI for December 1"** completion card featuring an animated crimson checkmark seal and a **"Reset Briefing"** button for stage demos. *(D13)*

5. **Check What Was Skipped (Footer):** Below the feed sits a minimal, collapsible **"Skipped Today (Hype & Fluff)"** editorial footnote listing 3–4 ignored headlines, each linked to its source, with 1-line reasons why they were filtered out. *(D15)*

## 4. What’s in the First Release (and Why)

* **5 Headlines + 1 Master Depth Switcher:** Keeps the interface radically simple and clutter-free on a single page while giving readers full control over reading depth.

* **Single-Card Tap-to-Peek Override:** Lets users inspect one intriguing story in full detail without losing the compact overview of the remaining headlines.

* **Action-Oriented "So What" Line:** Every story's one-line takeaway must tell the reader *how* to react (try it, budget for it, watch it, be careful), rather than offering a generic summary. This replaces the five emoji action tags from the earlier draft. *(D6)*

* **Completion Gamification:** Progress bar (`X / 5`), smooth card dismissal, and a celebratory completion state when 5/5 are cleared (plus a **Reset Briefing** button for live demos). Progress is remembered in each reader's own browser for that edition. *(D7)*

* **Authentic, Sourced Dataset (`briefing.json`):** Real AI news for the edition date in a single data file the page loads, so the site stays static on GitHub Pages with no live API calls from readers. The edition date, browser tab title and "caught up" message all come from this file. Every story should be covered by at least two different outlets (official pages where they exist), shows its source links in Deep Dive, and is approved by the editor before publishing. *(D10, D11, D14, D24)*

## 5. What’s Left Out (Cut for Hack Day)

* Separate single-story Focus Mode screen / Back-button navigation (replaced by in-place card expansion + master depth switcher to eliminate screen transitions and clutter). *(D4)*

* Emoji action tags under each story (cut to reduce clutter and cognitive load). *(D6)*

* Confetti on the completion card (the crimson tick is celebration enough). *(D13)*

* Topic/category filter pills (reserved for v2 so today's 5-story edition stays focused).

* Backend databases, user accounts, search bars, or dark/light mode toggles.

## 6. Accessibility & UX Guardrails

* **Responsive layout:** Works cleanly on both laptop (demo screen) and mobile viewports with generous `44px` minimum touch targets on the depth switcher and **Done** buttons.

* **High contrast:** Charcoal `#121212` on warm cream `#F8F7F4` exceeds WCAG AAA contrast (`>15:1`).

* **Keyboard & screen-reader friendly:** The 3-stop depth switcher uses proper `role="radiogroup"` / `aria-checked` semantics (supporting Left/Right arrow keys), and all headlines and **Done** buttons are semantic `<button>` elements reachable via `Tab` and `Enter`. Headline buttons announce whether their story is expanded or collapsed. After **Done**, focus moves to the next story so keyboard users keep their place.

* **Non-color cues:** Every kicker is a written uppercase label, and the peek indicator is a visible `+` / `−`, so meaning never relies on color alone. *(D6)*

* **Reduced motion:** Card expand/collapse, the Done glide-out and the completion tick respect `prefers-reduced-motion`.

* **Plain English:** Any technical term in the *30 Seconds* or *2 Minutes* text is explained at first use; deeper terms are explained in *Deep Dive*.

## 7. Assumptions We Still Need to Test

* **Assumption A (Global Slider + Tap-to-Peek Harmony):** Combining a master 3-stop depth switcher with individual headline tap-to-peek feels intuitive rather than confusing. v1 resets peeked stories when the master switcher moves *(D8)*; watch whether testers are surprised when a story they opened closes.

* **Assumption B (Manual Done Dismissal):** Requiring an explicit **Done** click prevents accidental dismissal while scanning and makes reaching 5/5 feel intentional.

* **Assumption C (Demo Reset):** Persisting dismissed state in `localStorage` with a visible **Reset Briefing** button on the completion card works seamlessly for repeated stage demos.

* **Assumption D (So What without tags):** With the action tags removed, readers can still tell from the "So What" line what to do about each story. *(D6)*

* **Assumption E (Morning drafts are good enough to merge):** Drafts written by Claude Sonnet 5.5 from the articles need only light edits most mornings, and the editor reliably reviews them before the day gets going. *(D18, D21)*

## 8. Checks That Show It Works

1. **The 3-Minute Comprehension Test:** Hand the live GitHub Pages link to 2–3 fellow hack day participants with zero verbal instructions; they scan the 5 headlines, use the depth switcher or tap a headline to peek deeper, and name 2 concrete takeaways in under 3 minutes without asking how the UI works.

2. **Depth Switcher & Tap-to-Peek Check:** Switching between *30 Secs*, *2 Mins*, and *Deep Dive* smoothly morphs all visible cards, and tapping a single headline on *30 Secs* cleanly expands/collapses just that story on both desktop and mobile.

3. **Finish Line & Reset Loop Check:** Clicking **Done** on all 5 cards smoothly dismisses them and triggers the completion state with the crimson tick, and clicking **Reset Briefing** cleanly restores all 5 stories for repeated demos.

4. **Plain-English & Editorial Polish Check:** Every *30 Seconds* and *2 Minutes* summary passes a cold read with zero unexplained jargon, every story has working source links, and zero raw browser inputs or placeholder banners appear on screen.

5. **Morning Pipeline Check (trial week):** For 5 mornings, the 5:30am run opens a pull request with zero check errors, the editor merges it with only light edits, and the edition is live before 8am. Track how often edits were needed and why.

## 9. Publishing & What Comes Next

* **How We Publish (v1, live):** Static website on **GitHub Pages** at [lucydavis.github.io/hackday-digest](https://lucydavis.github.io/hackday-digest/), served from the `main` branch of the public `lucydavis/hackday-digest` repository: `index.html` plus the edition data in `briefing.json`, with relative paths and Google Fonts, so it deploys with zero build step. Each working version is tagged in Git (`slice-1` … `slice-5a-real-stories`, `daily-1-json` … `daily-5-reads-articles`, `rename-ai-for-breakfast`) so any release can be rolled back. *(D1, D2, D3, D24)*

* **Daily Editions (built):** A GitHub Actions job (`.github/workflows/daily-edition.yml`) runs at 05:30 UTC (05:30 UK time in winter, 06:30 in summer) and on demand from the Actions tab:
  1. `scripts/collect-feeds.mjs` collects the last 26 hours of headlines from 11 RSS feeds. Each edition's feeds, editorial brief, story count and output file live in an edition profile (`editions/breakfast/edition.json` and `brief.md`), so the same engine can run more than one digest. *(D19, D26)*
  2. `scripts/draft-edition.mjs` asks Claude Sonnet 5.5 to group and shortlist stories, fetches the articles behind them (`scripts/article-text.mjs`), then has Claude write the edition. Claude cites sources only by number, so links always come from the collected headlines. *(D20, D21)*
  3. `scripts/check-edition.mjs` runs the automatic checks: exactly 5 stories, all fields, links from today's headlines that open, the right date, possible repeats, and distinct outlets per story. Errors stop the run; warnings go to the editor.
  4. The job opens a pull request ("Edition for YYYY-MM-DD") whose description is a readable preview with notes for the editor and the check results. **Merge** publishes; **close** keeps the current edition. The run's files are kept for 7 days. *(D18)*
  * **Running cost:** about $0.15 a run (about $4.50 a month) in Claude API usage, paid from prepaid credit with a monthly spending limit; GitHub Actions and Pages are free for public repositories.
  * **Editor's routine:** turn on GitHub email or mobile notifications for the repository (and for failed workflows) so the morning pull request isn't missed. A daily reminder is a useful backstop for the first week.

* **Marketing Site (built):** A one-page site selling AI for Breakfast lives in the public `lucydavis/hackday-website` repository, in the same visual style, and shows today's real headlines from the live `briefing.json`. *(D25)*

* **What Comes Next:**

  1. **Safety Weekly (built; first edition Friday 4 December 2026):** a weekly AI safety roundup on the shared engine, published every Friday at 06:30 UTC as a pull request for the editor. It has 5 stories and 3 skipped ("hype & doom"), drawn from 14 tested sources: safety institutes and regulators, lab safety posts, independent research groups, policy researchers, the AI Incident Database (capped at 8 a week) and safety-filtered news. A free daily job adds each day's headlines to a 7-day pool so the roundup covers the whole week. Readers open it at `/safety/` or with the "Safety Weekly →" link in the masthead. *(D26, D27)*
  2. **Trial week:** run Check 5 and tune the drafting brief from the editor's edits.
  3. **More independent outlets:** retry VentureBeat and add one or two more outlets so more stories have two independent sources.
  4. **Archive:** keep each day's edition (e.g. `archive/breakfast/2026-12-02.json`) for rollback and a "previous editions" link.
  5. **Kicker filters:** filter by kicker (e.g. *Pricing*, *AI Safety*, *Tools*, *Open Models*) once there are more than 5 stories a day.

## 10. Decision Log

Decisions made while building v1, newest last. "PRD impact" names the sections changed.

| # | Date | Decision | Why | PRD impact |
|---|---|---|---|---|
| D1 | 1 Dec 2026 | Build in thin slices and publish each one to GitHub Pages; tag every working version in Git. | Publish early, test each step on real devices, and always have a version to roll back to. | §9 |
| D2 | 1 Dec 2026 | One static `index.html` with inline data, no libraries, no build step, no backend. | Zero cost, nothing to break during a live demo, works on GitHub Pages as-is. | §9 |
| D3 | 1 Dec 2026 | Make the repository public; commits use a GitHub private "noreply" email address. | Free GitHub Pages needs a public repository; the noreply address keeps the editor's personal email out of the public history. | §9 |
| D4 | 1 Dec 2026 | Replace Focus Mode with a master depth switcher plus tap-to-peek (agreed in the PRD revision). | Avoids screen transitions and back-button navigation; keeps everything on one page. | §3, §5 |
| D5 | 1 Dec 2026 | Use Google Fonts (Newsreader + Inter) with Georgia / system-font fallbacks. | Matches the editorial look; fallbacks keep the page readable if Google Fonts is blocked. Note: loading Google Fonts shares each visitor's IP address with Google. | §2 |
| D6 | 1 Dec 2026 | Remove the five emoji action tags; the "So What" line carries the call to action. | Reduce clutter and cognitive load. Kickers remain as written labels, so nothing relies on colour. | §2, §3, §4, §5, §6, §7 |
| D7 | 1 Dec 2026 | Save "Done" progress in each reader's browser (`localStorage`), keyed by edition date. | Refreshing keeps your place; no accounts or server needed; a new edition starts fresh. | §4 |
| D8 | 1 Dec 2026 | Moving the master switcher resets any single-story peeks. | Simplest rule to explain: the switcher always wins. Tested as Assumption A. | §3, §7 |
| D9 | 1 Dec 2026 | At *Deep Dive*, hide the `+` / `−` peek indicator and ignore headline taps. | Every story is already fully open, so peeking has nothing to add. | §3 |
| D10 | 1 Dec 2026 | Until real stories existed, sample stories were clearly labelled as made up, with no invented source links. | Never present fabricated news as real, even on a demo page. | §4 |
| D11 | 1 Dec 2026 | Real stories are researched by web search, checked against at least two sources (official pages where they exist), linked in Deep Dive, and approved by the editor before publishing. | Accuracy and trust matter more than speed for a news product. | §4, §8 |
| D12 | 1 Dec 2026 | The colophon shows the real number of stories reviewed (21 for 1 December), not the illustrative 42. | The stat should be true. | §2 |
| D13 | 1 Dec 2026 | Cut the confetti; the animated crimson tick is the celebration. | Less visual noise; the tick already gives a clear finish line. | §3, §5, §6 |
| D14 | 1 Dec 2026 | Flag conflicts of interest to the editor: the AI assistant used to research stories is made by Anthropic, so Anthropic stories are called out for the editor's judgement. | Keeps editorial selection transparent. | §4 |
| D15 | 1 Dec 2026 | Skipped headlines link to their sources. | Readers can check why something was left out. | §3 |
| D16 | 1 Dec 2026 | Correct the edition weekday to Tuesday 1 December 2026. | The first draft said Monday, which was wrong. | §3 |
| D17 | 1 Dec 2026 | Daily editions will be generated and published fully automatically, with no editor review. This replaces the editor approval in D11 and the manual conflict-of-interest flag in D14 for automated editions. | No daily effort for the editor. Accepted risk: an AI mistake can go live unreviewed, so automatic checks (sources only from the collected feeds, at least two per story, working links, complete fields) must pass or the previous edition stays up. | §9 |
| D18 | 1 Dec 2026 | **Supersedes D17.** The editor checks each morning's AI-drafted edition before it goes live. D11 (editor approval) and D14 (conflict-of-interest flag) apply again. | The briefing is principally for the editor, who is happy to spend a few minutes each morning, and it keeps unreviewed AI mistakes off the site. Automatic checks still run first. | §9 |
| D19 | 1 Dec 2026 | Collect headlines from 11 tested RSS feeds: TechCrunch AI, MIT Technology Review AI, Wired AI, Ars Technica AI (independent outlets) and NVIDIA, OpenAI, Google AI, AWS Machine Learning, Hugging Face, Google DeepMind and Apple Newsroom (official sources, Apple filtered to AI items). Excluded: VentureBeat (rate-limited; retry later), Microsoft AI blog (feed shut down), Anthropic and Mistral (no feeds; covered by outlets), The Register (stale feed), The Verge and Reuters (they block AI tools, so we respect that), and Superhuman (no public feed, and copying another curator's daily picks would be unfair; use it only as an occasional benchmark). | Pairing outlets with official sources makes "two sources per story" achievable and gives every story a primary source. | §9 |
| D20 | 1 Dec 2026 | Draft each edition with the Claude API using Claude Sonnet 5.5, run by a scheduled GitHub Actions job early each morning; the editor reviews and merges a pull request. The API key lives only as a GitHub repository secret, created and added by the editor, with a monthly spending limit. | A draft is ready before the editor wakes, with no need for this computer to be on. Sonnet 5.5 balances editorial judgement and cost (estimated about $0.11 a day, about $3.50 a month, at prices listed 3 November 2026; confirm on Anthropic's pricing page). Alternatives considered: a no-cost morning session using the editor's Claude plan, Claude Haiku 5.5 (cheaper, weaker judgement) and Claude Opus 5.5 (about twice the cost). | §9 |
| D21 | 1 Dec 2026 | Draft in two passes: Claude first groups headlines about the same event and shortlists up to 8 stories; the script then fetches the articles behind them (top 2 per story); Claude reads them and writes the edition. The checker counts distinct outlets, not links. | The first automated draft (1 Dec test run, $0.07) worked from headlines and short summaries only, so it hedged and missed specifics, and it counted two links from one outlet as two sources. Reading the articles gives real detail; grouping shows which stories are widely covered. Cost rises to roughly $0.15 a run (about $4.50 a month). | §9 |
| D22 | 1 Dec 2026 | **Supersedes D12.** Remove the "Curated from N AI stories" line from the masthead. | Less clutter; the title and date are enough. | §2, §3 |
| D23 | 1 Dec 2026 | Rename the product from "The Daily AI Signal" to **AI for Breakfast** (masthead, browser tab title and drafting brief). Shortlisted alternatives: Signal, Not Noise; Five Before Coffee; Caught Up; Cut the Hype. | Warmer and more memorable; matches the early-morning draft and the 3-minute ritual, with a nod to "eating AI news for breakfast". A quick search found no newsletter or podcast with the same name (not a trademark search). The design keeps the editorial look, so the friendlier name doesn't lose credibility. | Title line |
| D24 | 1 Dec 2026 | **Supersedes the inline-data part of D2.** The edition lives in `briefing.json`, which the page loads; dates on the page are derived from it. | The daily job only has to replace one data file, and a bad edition can be rolled back by restoring that file. | §4, §9 |
| D25 | 1 Dec 2026 | Build a one-page marketing site for AI for Breakfast in a separate public repository, `lucydavis/hackday-website`, in the product's visual style. It shows today's real headlines from the live edition and makes only claims that are true of the product (no invented testimonials, reader numbers or press quotes). | A shareable page to explain and promote the product at the hack day without changing the product page itself. | §9 |
| D26 | 1 Dec 2026 | Add an AI safety digest as a **second edition on a shared engine**: each edition has a profile (`editions/<id>/edition.json` for feeds, story count, shortlist size, output file and kickers; `brief.md` for the editorial brief), and the collector, drafter, checker and workflow take `--edition <id>`. AI for Breakfast became the `breakfast` profile with no change in behaviour. | Mixing safety into AI for Breakfast would dilute its five-actionable-stories promise; a copied app would double maintenance. A shared engine keeps one codebase while each digest keeps its own sources, voice and rhythm. | §9 |
| D27 | 1 Dec 2026 | Build **AI for Breakfast: Safety Weekly** as a weekly roundup (editor's choice over 3 times a week): Fridays, 5 stories + 3 skipped, its own brief (calm, evidence-led, no hype or doom; forum posts flagged as not peer reviewed; Anthropic stories need a non-Anthropic source) and 14 feeds. Because most feeds only list their latest 10-20 items, a free daily job collects safety headlines into a rolling 7-day pool in the GitHub Actions cache; the AI Incident Database is capped at 8 items. The page serves both editions (`?edition=safety`, short link `/safety/`), with separate progress, dates and sign-off. Excluded sources: AISI blog direct, Apollo Research, Anthropic alignment blog, Epoch AI and FAR.AI (no working feed), Lawfare (blocked), MIRI, Partnership on AI and Ada Lovelace Institute (stale or empty); CAIS AI Safety Newsletter is a benchmark only. | Safety news has 1-3 strong stories a day, so a weekly roundup gives depth without padding. Cost about 25 cents a week. | §9 |
