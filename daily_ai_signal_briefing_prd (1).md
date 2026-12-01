# Product Requirements Document: Daily AI Signal Briefing

## 1. The User, Problem & Desired Outcome

* **Primary User:** Busy builder/enthusiast who wants high-signal AI updates without information overload.

* **Secondary User:** Fellow AI enthusiasts at a hack day (comfortable with core AI concepts, allergic to dense research jargon and fluff).

* **The Problem:** Staying current on AI takes too much time, generic news feeds are full of hype and press releases, and raw AI chat summaries dump walls of text without editorial curation or clear next steps.

* **Desired Outcome:** In under 3 minutes, a reader can scan the top 5 actionable AI developments in plain English, understand *why* each matters to them, optionally dive deeper into a single story, and reach a clear, satisfying "caught up" finish line.

## 2. Visual & Editorial Direction (*The Economist* Inspiration)

* **Color Palette:**

  * **Canvas:** Warm off-white / newsprint cream (`#F8F7F4`) rather than stark digital white, reducing eye strain and evoking print authority.

  * **Primary Ink:** Deep charcoal (`#121212`) for headlines and body copy; muted slate (`#595959`) for metadata and timestamps.

  * **Signature Accent:** *Economist* crimson red (`#E3120B`) used sparingly for the top masthead rule, category/kicker eyebrows, active progress bar, and the completion celebration accent.

* **Typography & Hierarchy:**

  * **Headlines & Masthead:** Authoritative editorial serif (*Merriweather*, *Playfair Display*, or *Georgia*) with tight line-height for gravitas and clarity.

  * **Body, UI & Tags:** Clean humanist sans-serif (*Inter* or *IBM Plex Sans*) for effortless scanning of "So What" summaries and buttons.

  * **Kicker Eyebrows:** Uppercase crimson category labels above every headline (e.g., `INFRASTRUCTURE`, `AI SAFETY`, `PRICING`) paired with a crisp `1px` top border rule.

* **Layout & Density:**

  * Single-column centered reading column (`max-width: 680px`) with generous whitespace, hairline dividers (`#E2DFD9`), and zero visual clutter (no heavy drop shadows, neon gradients, or boxy SaaS widgets).

## 3. Main User Journey

1. **Scan the Signal Feed:** User lands on today's edition (December 1, 2026) under a classic crimson-ruled masthead showing the noise-filter stat (*"Filtered 42 headlines down to the 5 that actually matter today"*), a thin crimson progress bar (`0 of 5 read`), and 5 editorial story cards. Each card displays a crimson kicker, serif headline, 1-line "So What" hook, and action tag.

2. **Focus on a Story:** User taps any headline to isolate that single story (all other cards disappear). The focus view presents all three depth tiers cleanly on one screen, separated by hairline rules:

   * **30 Seconds:** The punchy executive takeaway.

   * **2 Minutes:** Plain-English *What Happened* + *Why It Matters*.

   * **Deep Dive:** Technical context, specs, and original source links.

3. **Return & Dismiss:** User hits a **Back to Briefing** button (or presses `Escape`) to return to the feed, and can mark/dismiss stories as read via an explicit **"Mark Done"** action on each card or at the bottom of Focus Mode.

4. **Reach the Finish Line:** Once all 5 cards are dismissed, the feed transitions into a refined, celebratory **"You're caught up on AI for December 1"** edition-complete card (featuring an animated crimson seal/checkmark, subtle confetti burst, and a **"Reset Briefing"** button for demoing).

5. **Check What Was Skipped (Footer):** Below the main feed sits a collapsible **"Skipped Today (Hype & Fluff)"** drawer styled like a brief editorial footnote, listing 3–4 ignored headlines with 1-line reasons why they didn't make the cut.

## 4. What’s in the First Release (and Why)

* **5 Action-Oriented "So What" Tags:** Forces every story to answer *how* the user should react rather than offering generic summaries:

  * 🛠️ **New Tool to Try**

  * 💸 **Price / Access Change**

  * ⚠️ **Workflow Shift**

  * 🛡️ **AI Safety**

  * 👀 **Watch Later**

* **Single-Story Focus Mode:** Isolates the selected story and shows all 3 depth tiers (*30s*, *2m*, *Deep Dive*) cleanly on one page with a prominent Back control—preventing feed clutter while rewarding curiosity.

* **Completion Gamification:** Progress counter (`X / 5`), card dismissal, and a celebratory completion screen when 5/5 are cleared (plus a "Reset Briefing" control for stage demos)—providing psychological closure that chat interfaces lack.

* **Static Curated Dataset (`briefing.json` / inline data):** Pre-populated with real AI news from December 1, 2026 so the site loads instantaneously on GitHub Pages with zero API keys, CORS issues, or live failure risks during the demo.

## 5. What’s Left Out (Cut for Hack Day)

* Topic/category filtering UI (reserved for v2 so today's 5-story edition stays focused).

* Live RSS scraping, cron jobs, or backend databases.

* User accounts, login, preferences, or saved history across days.

* Search bars or dark/light mode switches.

* Global feed-level depth slider (kept strictly inside Focus Mode to preserve the clean editorial front page).

## 6. Accessibility & UX Guardrails

* **Responsive layout:** Works cleanly on both laptop (demo screen) and mobile viewport.

* **High contrast:** Charcoal `#121212` on cream `#F8F7F4` exceeds WCAG AAA contrast (`>15:1`).

* **Keyboard & screen-reader friendly:** All story cards, dismiss buttons, and the Back button are semantic `<button>` or `<a>` elements reachable via `Tab` and `Enter`; pressing `Escape` exits Focus Mode back to the feed.

* **Non-color cues:** Tags pair distinct emojis and text labels with subtle borders so meaning never relies on color alone.

* **Reduced motion:** Celebration animation respects `prefers-reduced-motion`.

## 7. Assumptions We Still Need to Test

* **Assumption A (Manual vs. Auto-Dismiss):** Users prefer an explicit **"Mark Done"** button click (on the card or inside Focus Mode) rather than auto-dismissing merely on opening, preventing accidental loss of unread stories.

* **Assumption B (3-Tier Stacking):** Showing *30s*, *2m*, and *Deep Dive* stacked cleanly inside Focus Mode feels effortless to scan without needing extra sub-tabs.

* **Assumption C (Demo Reset):** Storing dismissed state in `localStorage` with a visible **"Reset Briefing"** button on the completion screen works smoothly both for personal use and live stage resets.

## 8. Four Checks That Show It Works

1. **The 3-Minute Comprehension Test:** Hand the live link to 2–3 fellow hack day participants with zero verbal instructions; they scan the feed, open at least one story, and name 2 concrete takeaways in under 3 minutes without asking how the UI works.

2. **Focus & Escape Navigation Check:** Tapping any headline isolates all 3 depth tiers cleanly, and both the **Back to Briefing** button and the `Escape` key return to the feed with zero layout breaks on laptop and mobile screens.

3. **Finish Line & Reset Loop Check:** Dismissing all 5 cards triggers the celebratory completion screen, and clicking **Reset Briefing** cleanly restores all 5 stories for repeated demos.

4. **Plain-English Jargon Check:** Every *30 Seconds* and *2 Minutes* summary passes a cold read by a non-technical enthusiast with zero unexplained acronyms or technical buzzwords.

## 9. Publishing & What Comes Next

* **How We Will Publish (v1):** Hosted as a static website on **GitHub Pages** from a public repository (self-contained `index.html` with relative paths so it deploys immediately with zero build-step failures).

* **What Comes Next (v2):** Add interactive **topic/tag filters** (e.g., filtering by *New Models*, *AI Safety*, *Tools*, *Pricing*) as the dataset expands beyond 5 daily stories, followed by an automated daily RSS-to-JSON ingestion script.