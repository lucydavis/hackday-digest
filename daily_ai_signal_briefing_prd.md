# Product Requirements Document: Daily AI Signal Briefing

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

  * **Headlines & Masthead:** *Newsreader* or *Playfair Display* (`22px–26px`, tight `-0.02em` tracking, `1.2` line-height) for authoritative editorial presence.

  * **Body & UI:** *Inter* (`15px–16px`, generous `1.6` line-height, `65ch` max measure) for effortless scanning.

  * **Kicker Eyebrows & Badges:** `11px` uppercase tracked labels (`0.08em` letter-spacing) with `1px` crisp borders—replacing bulky emoji-heavy pills with refined editorial tags.

* **Layout, Sticky Controls & Micro-Interactions:**

  * **Single-Column Editorial Sheet:** Centered reading column (`max-width: 680px`) with generous vertical breathing room (`28px–32px` per story row) separated by `1px` hairline dividers (`#E2DFD9`) rather than heavy drop-shadow boxes.

  * **Tactile Segmented Depth Switcher (No Raw Range Input):** Replace the default browser `<input type="range">` with a modern, sticky **3-stop tactile segmented track** (`30 Secs` • `2 Mins` • `Deep Dive`) featuring a smooth sliding crimson indicator pill, bold active text, and full drag/click/arrow-key support.

  * **Sticky 3px Progress Line:** Anchored directly beneath the sticky depth switcher so the reader sees live progress (`X of 5 read`) while scrolling.

  * **Smooth Transitions (`200ms ease-out`):** Story cards smoothly expand/collapse when changing depth and glide out gracefully when marked **Done**; hovering a headline shifts it to crimson with a subtle `+` / `−` peek indicator.

  * **Clean Editorial Colophon:** Any curation stats sit quietly as a single italicized line in the masthead subtitle (*"Curated from 42 AI stories • 5 that actually matter"*), with zero warning banners or placeholder clutter.

## 3. Main User Journey

1. **Scan the Signal Feed:** User lands on today's edition (December 1, 2026) under a 4px crimson-topped masthead, sees the curation colophon, and views **5 clean story rows** defaulted to **30 Seconds** depth. Each row displays an uppercase crimson kicker, serif headline, 1-line "So What" takeaway, low-profile action tag, and a subtle **Done** button.

2. **Adjust Depth Globally (1 Master Slider):** Dragging or clicking the sticky **3-Stop Depth Switcher** dynamically morphs all 5 stories in place:

   * **30 Seconds (Default):** Headline + 1-line punchy "So What" takeaway.

   * **2 Minutes:** Smoothly expands every card to reveal plain-English *What Happened* + *Why It Matters*.

   * **Deep Dive:** Smoothly expands every card to reveal technical specs, architectural context, and clickable source links.

3. **Single-Card Tap-to-Peek Override:** While the master switcher is set to `30 Seconds` (or `2 Minutes`), tapping any individual headline expands *just that story* in place so the user can read deeper without expanding the rest of the page; tapping it again collapses it back to the global level.

4. **Dismiss & Reach the Finish Line:** Clicking **Done** on a story smoothly checks it off and advances the sticky progress bar (`X of 5 read`). Once all 5 stories are cleared, the feed transitions into a celebratory **"You're caught up on AI for December 1"** completion card (featuring a crimson checkmark seal, subtle confetti burst, and a **"Reset Briefing"** button for stage demos).

5. **Check What Was Skipped (Footer):** Below the feed sits a minimal, collapsible **"Skipped Today (Hype & Fluff)"** editorial footnote listing 3–4 ignored headlines with 1-line reasons why they were filtered out.

## 4. What’s in the First Release (and Why)

* **5 Headlines + 1 Master Depth Switcher:** Keeps the interface radically simple and clutter-free on a single page while giving readers full control over reading depth.

* **Single-Card Tap-to-Peek Override:** Lets users inspect one intriguing story in full detail without losing the compact overview of the remaining headlines.

* **5 Action-Oriented "So What" Tags:** Forces every story to answer *how* the reader should react rather than offering generic summaries:

  * 🛠️ **New Tool to Try**

  * 💸 **Price / Access Change**

  * ⚠️ **Workflow Shift**

  * 🛡️ **AI Safety**

  * 👀 **Watch Later**

* **Completion Gamification:** Progress bar (`X / 5`), smooth card dismissal, and a celebratory completion state when 5/5 are cleared (plus a **Reset Briefing** button for live demos).

* **Authentic Static Dataset (`briefing.json` / inline data):** Pre-populated with real AI news from December 1, 2026 so the site loads instantaneously on GitHub Pages with zero API failures or placeholder notices.

## 5. What’s Left Out (Cut for Hack Day)

* Separate single-story Focus Mode screen / Back-button navigation (replaced by in-place card expansion + master depth switcher to eliminate screen transitions and clutter).

* Topic/category filter pills (reserved for v2 so today's 5-story edition stays focused).

* Live RSS scraping, cron jobs, backend databases, user accounts, search bars, or dark/light mode toggles.

## 6. Accessibility & UX Guardrails

* **Responsive layout:** Works cleanly on both laptop (demo screen) and mobile viewports with generous `44px` minimum touch targets on the depth switcher and **Done** buttons.

* **High contrast:** Charcoal `#121212` on warm cream `#F8F7F4` exceeds WCAG AAA contrast (`>15:1`).

* **Keyboard & screen-reader friendly:** The 3-stop depth switcher uses proper `role="radiogroup"` / `aria-checked` semantics (supporting Left/Right arrow keys), and all headlines and **Done** buttons are semantic `<button>` elements reachable via `Tab` and `Enter`.

* **Non-color cues:** Editorial tags pair distinct icons/emojis and uppercase text labels with `1px` borders so meaning never relies on color alone.

* **Reduced motion:** Card expand/collapse transitions and completion confetti respect `prefers-reduced-motion`.

## 7. Assumptions We Still Need to Test

* **Assumption A (Global Slider + Tap-to-Peek Harmony):** Combining a master 3-stop depth switcher with individual headline tap-to-peek feels intuitive rather than confusing when a user overrides one card and then moves the master switcher.

* **Assumption B (Manual Done Dismissal):** Requiring an explicit **Done** click prevents accidental dismissal while scanning and makes reaching 5/5 feel intentional.

* **Assumption C (Demo Reset):** Persisting dismissed state in `localStorage` with a visible **Reset Briefing** button on the completion card works seamlessly for repeated stage demos.

## 8. Four Checks That Show It Works

1. **The 3-Minute Comprehension Test:** Hand the live GitHub Pages link to 2–3 fellow hack day participants with zero verbal instructions; they scan the 5 headlines, use the depth switcher or tap a headline to peek deeper, and name 2 concrete takeaways in under 3 minutes without asking how the UI works.

2. **Depth Switcher & Tap-to-Peek Check:** Switching between *30 Secs*, *2 Mins*, and *Deep Dive* smoothly morphs all visible cards, and tapping a single headline on *30 Secs* cleanly expands/collapses just that story on both desktop and mobile.

3. **Finish Line & Reset Loop Check:** Clicking **Done** on all 5 cards smoothly dismisses them and triggers the celebratory completion state, and clicking **Reset Briefing** cleanly restores all 5 stories for repeated demos.

4. **Plain-English & Editorial Polish Check:** Every *30 Seconds* and *2 Minutes* summary passes a cold read with zero unexplained jargon, and zero raw browser inputs or placeholder banners appear on screen.

## 9. Publishing & What Comes Next

* **How We Will Publish (v1):** Hosted as a static website on **GitHub Pages** (`lucydavis.github.io/hackday-digest`) via a self-contained `index.html` with relative paths and Google Fonts (`Newsreader` + `Inter`) so it deploys reliably with zero build failures.

* **What Comes Next (v2):** Add interactive **topic/tag filters** (e.g., filtering by *New Models*, *AI Safety*, *Tools*, *Pricing*) as the dataset expands beyond 5 daily stories, followed by an automated daily RSS-to-JSON ingestion script.