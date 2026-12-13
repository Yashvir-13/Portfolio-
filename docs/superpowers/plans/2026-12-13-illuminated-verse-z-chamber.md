# IlluminatedVerse Sticky Z-Axis Manuscript Chamber Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign `IlluminatedVerse` (`components/IlluminatedVerse.js`) into a sticky 3D Z-axis darkroom manuscript chamber that preserves continuous vertical scroll momentum after `ScreeningGate`, renders poems with real stanza lineation and essays/fragments with editorial typography, and morphs titles into `/writing/[slug]`.

**Architecture:** `app/page.js` fetches up to 5 writings (`poem`, `fragment`, `essay`) and normalizes them in `lib/homeData.js` (preserving existing `preview` / `bodyLines` contracts while adding `stanzaLines`, `pullQuote`, and still-only `backdropImage`). `components/IlluminatedVerse.js` renders a CSS `position: sticky` `100svh` `#000000` 3D chamber driven by a single reversible GSAP `ScrollTrigger` timeline (`start: 'top top'`, `end: 'bottom bottom'`, zero `pin: true`) with `KineticTokens` filament ignition (`#732626` → `#e0ddd7`) and React `<ViewTransition>` title morphs into `app/writing/[slug]/page.js`.

**Tech Stack:** Next.js 16.3.4 (App Router), React 19 (`ViewTransition`), GSAP + `ScrollTrigger`, `KineticTokens`, CSS Modules, Playwright, Node test runner.

**Spec:** [2026-12-13-illuminated-verse-z-chamber-design.md](file:///d:/Projects/Portfolio/docs/superpowers/specs/2026-12-13-illuminated-verse-z-chamber-design.md)

## Global Constraints
- Solid `#000000` background only; never introduce `#0e0d0b` textured grays, SaaS cards, click-gated portals, or HUD bleeds.
- 100% scroll-driven via CSS `position: sticky` runways + scrubbed GSAP `ScrollTrigger` (`zero .pin-spacer` / `pin: true`).
- Preserve `OpeningPortal`, `DiagonalProjectsShowcase`, `ObservedSilenceBridge`, `PhotographyExperience`, `ScreeningGate`, and `DeskMarginalia` intact; keep `data-testid="illuminated-verse"` below `ScreeningGate` (`order.screening < order.writing`).
- Render any remote `backdropImage` via `ArchiveMedia` (`<img>`) bypassing `/_next/image`.
- Word-safe `KineticTokens` only for character splitting; under `prefers-reduced-motion: reduce`, render static vertical stack at `opacity: 1` and `transform: none`.

## Review Focus
- Existing `tests/home-data.test.mjs` expects `preview` (`'others jumped in vain. They all stood'`, `'Verse line Imagine drawing a picture.'`) and `bodyLines` exact match — must remain 100% intact when adding `stanzaLines` and `pullQuote`.
- Poem body contains Devanagari or combining Unicode characters — `KineticTokens` must never split complex scripts mid-ligature, and `stanzaLines` must preserve `\n` line breaks without camelCase splitting breaking lines.
- `hero_image` is an `.mp4`/`.webm`/`.ogg` video URL or YouTube watch link — `backdropImage` must exclude videos (`null`) and map YouTube links to `maxresdefault.jpg`.
- Reverse scrolling from `DeskMarginalia` back into `IlluminatedVerse` — GSAP `ScrollTrigger` scrubbed timeline + `onUpdate` `setActiveIdx` must restore focal manuscript to `opacity: 1, z: 0` cleanly.
- Single-writing fallback or reduced-motion viewport — chamber must not render dead empty `200svh` black space or trap keyboard focus on `inert` slides.

---

### Task 1: Pure Writing Chamber Helpers & Extended `lib/homeData.js` Contracts

**Files:**
- Create: `lib/writingChamber.js`
- Modify: `lib/homeData.js:117-125,226-268`
- Modify: `tests/home-data.test.mjs`
- Create: `tests/writing-chamber.test.mjs`

**Interfaces:**
- Consumes: raw rows from `getPublishedContentMultiType(['poem', 'fragment', 'essay'], { limit: 5 })`.
- Produces:
  - `getWritingActiveIndex(progress: number, count: number): number`
  - `buildHomeData(...)` returning `featuredWritings` items with `{ slug, title, preview, bodyLines, stanzaLines, pullQuote, backdropImage, kind, year }` (plus 3-item fallback when DB is empty).

- [ ] **Step 1: Write failing tests in `tests/writing-chamber.test.mjs` and extend `tests/home-data.test.mjs`**

Add `tests/writing-chamber.test.mjs` testing `getWritingActiveIndex` across `0`, `0.25`, `0.6`, `1`, out-of-bounds `-0.2` / `1.5`, and `count = 1`. Extend `tests/home-data.test.mjs` to assert:
  - `buildHomeData({})` returns 3 curated fallback writings led by `'again'` (`POEM`) with `stanzaLines.length >= 2`.
  - Poem preserves up to 5 real lines in `stanzaLines` (with `…` on line 5 when `> 5`).
  - Essay decodes HTML entities (`&rsquo;`, `&amp;`) in `pullQuote`, excludes `.mp4` `hero_image` from `backdropImage`, and resolves YouTube thumbnail URLs.
  - Existing assertions on `preview` and `bodyLines` remain untouched and pass.

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test tests/writing-chamber.test.mjs tests/home-data.test.mjs`
Expected: FAIL because `lib/writingChamber.js` does not exist yet and `stanzaLines` / `pullQuote` / `backdropImage` are undefined.

- [ ] **Step 3: Implement `lib/writingChamber.js` and extend `lib/homeData.js`**

- `lib/writingChamber.js`: export `getWritingActiveIndex(progress, count = 1)` clamping `0..1` into `0..count-1` deterministically.
- `lib/homeData.js`:
  - Expand `FALLBACK_WRITINGS` to 3 entries (`again` poem, `on-silence-in-interfaces` essay, `0217-transmission` fragment).
  - Add HTML entity decoding + `stanzaLines` (for `POEM`, capped at 5 lines) + `pullQuote` (word-boundary `<= 175` chars for `ESSAY` / `FRAGMENT`) + `backdropImage` (still images & YouTube thumbnails only, `null` for `.mp4`/`.webm`/`.ogg`) in `normalizeWritings(writings)` while keeping `preview` and `bodyLines` compatible with existing tests, and slice up to 5 items (`writings.slice(0, 5)`).

- [ ] **Step 4: Run unit tests to verify all pass**

Run: `node --test tests/*.test.mjs`
Expected: PASS (all existing + new unit tests pass, 0 failures).

- [ ] **Step 5: Commit**

```bash
git add lib/writingChamber.js lib/homeData.js tests/writing-chamber.test.mjs tests/home-data.test.mjs
git commit -m "feat(writing): extend homeData stanza formatting and Z-chamber index helper"
```

---

### Task 2: Sticky Z-Axis `IlluminatedVerse` Chamber & `<ViewTransition>` Continuity

**Files:**
- Modify: `app/page.js:19` (increase `limit: 3` → `limit: 5`)
- Modify: `components/IlluminatedVerse.js`
- Modify: `components/IlluminatedVerse.module.css`
- Modify: `app/writing/[slug]/page.js`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: `writings` array from `HomeShowcase` (`featuredWritings`), `getWritingActiveIndex` from `@/lib/writingChamber`, `KineticTokens` from `./KineticTokens`, `ArchiveMedia` from `./ArchiveMedia`, `usePrefersReducedMotion` from `@/lib/useReducedMotion`, and `ViewTransition` from `'react'`.
- Produces: `IlluminatedVerse({ writings })` rendering `<section data-testid="illuminated-verse" data-active-index={safeIdx}>` with zero `pin: true` spacers.

- [ ] **Step 1: Implement Sticky Z-Axis Chamber in `components/IlluminatedVerse.js` & `.module.css`**

- Remove unrelated `featuredPhotos[2]` / `DarkroomLens3D` clutter; render the pure `#000000` sticky runway (`min-height: calc(110svh + (count - 1) * 75svh)`, `--chamber-steps` inline CSS var) with `position: sticky; top: 0; height: 100svh; perspective: 1300px; transform-style: preserve-3d;`.
- Render every writing slide in 3D Z-space (`inert={!isFocal}`, `tabIndex={isFocal ? 0 : -1}`) with:
  - Per-piece still `backdropImage` via `ArchiveMedia` (`opacity: 0.11` radial-masked into `#000000`) or quiet oversized ghost numeral (`01`..`05`).
  - Metadata row (`01 / 05 · POEM · 2026`) with `--accent-red` (`#732626`) dot and `1px` hairline rule.
  - Poem slides: quiet italic `--font-serif` title + multi-line `stanzaLines` wrapped in `KineticTokens` (character-level crimson `#732626` → bone `#e0ddd7` ignition on entry, script-safe for Devanagari).
  - Essay/Fragment slides: `--font-display` title (`clamp(2.4rem, 5.4vw, 5rem)`) + `--font-serif` `pullQuote`.
  - Title wrapped in `<ViewTransition name={`writing-title-${piece.slug}`} share="morph" default="none">` linking to `/writing/${piece.slug}` (`READ MANUSCRIPT →`).
  - Quiet right-edge depth index ticks on desktop (`>= 900px`) indicating active focal slide without blocking scroll.
- Scrub one `gsap.context()` timeline across `start: 'top top'`, `end: 'bottom bottom'`, `scrub: 0.5`:
  - Enters from `z: -340, opacity: 0` → `0` (`0.00..0.12`), hands over manuscripts along Z (`+280` past lens for outgoing, `-480 → 0` unblurring `4px → 0px` for incoming) while updating `activeIdx` via `getWritingActiveIndex`, and exits gently to `-420` (`0.88..1.00`).
  - Under `prefers-reduced-motion: reduce`, collapses cleanly to a static `#000000` editorial stack (`opacity: 1`, `transform: none`, all slides interactive).

- [ ] **Step 2: Wire `limit: 5` in `app/page.js` and matching `<ViewTransition>` in `app/writing/[slug]/page.js` + `app/globals.css`**

- Update `app/page.js` line 19 to `{ limit: 5 }`.
- Wrap `<h1>` in `app/writing/[slug]/page.js` with `<ViewTransition name={`writing-title-${piece.slug}`} share="morph" default="none">`.
- Add `::view-transition`, `::view-transition-group(.morph)` (`380ms`), and `prefers-reduced-motion: reduce` view-transition duration override in `app/globals.css`.

- [ ] **Step 3: Run ESLint, unit tests, and standalone production build**

Run: `node --test tests/*.test.mjs ; npx.cmd eslint components/IlluminatedVerse.js lib/homeData.js lib/writingChamber.js app/page.js app/writing/[slug]/page.js ; npm run build`
Expected: All unit tests pass, 0 ESLint errors on touched files, and `next build` exits 0.

- [ ] **Step 4: Commit**

```bash
git add app/page.js app/globals.css app/writing/[slug]/page.js components/IlluminatedVerse.js components/IlluminatedVerse.module.css
git commit -m "feat(home): rebuild IlluminatedVerse as sticky Z-axis manuscript chamber"
```

---

### Task 3: End-to-End Playwright Suite & Live Browser Visual Verification

**Files:**
- Modify: `tests/home.spec.js` (add assertion verifying `IlluminatedVerse` cycles focal manuscripts on scroll, updates cleanly on reverse scroll, and preserves `0` horizontal overflow)

**Interfaces:**
- Verifies live `next start` server across `tests/home.spec.js` + `browser` subagent at `1440×900`, `768×1024`, and `390×844`.

- [ ] **Step 1: Add Playwright assertion for `IlluminatedVerse` Z-chamber scroll progression & reversibility in `tests/home.spec.js`**

- Confirm `[data-testid="illuminated-verse"]` transitions `data-active-index` forward on scroll and returns cleanly to `0` (`opacity >= 0.95`) on reverse scroll, with `scrollWidth <= innerWidth` and zero console errors.

- [ ] **Step 2: Run Playwright test suite (`npx playwright test tests/home.spec.js`)**

Run: `npx.cmd playwright test tests/home.spec.js`
Expected: All tests in `tests/home.spec.js` PASS (0 failures).

- [ ] **Step 3: Visual QA with `/browser` subagent across Desktop (`1440×900`), Tablet (`768×1024`), and Mobile (`390×844`)**

Start `npm run start` as a daemon and inspect `ScreeningGate` → `IlluminatedVerse` → `DeskMarginalia` visually in the browser, checking typography legibility, stanza lineation, Z-depth transitions, zero overlap, zero console errors, and link navigation into `/writing/[slug]`. Fix any visual issues found and re-verify.

- [ ] **Step 4: Final Commit & Fresh Code Review**

Commit any final Playwright/polish edits, run `node --test tests/*.test.mjs`, `npm run build`, and `npx.cmd playwright test tests/home.spec.js` after the final edit, then perform a fresh diff review against `AGENTS.md` and `immersive-frontend`.
