# IlluminatedVerse Sticky Z-Axis Manuscript Chamber — Design Specification

**Date:** 2026-12-13  
**Project:** Yashvir Singh — Living Archive (`d:\Projects\Portfolio`)  
**Stack:** Next.js 16.3.4 (App Router), React 19 (`ViewTransition`), GSAP + `ScrollTrigger`, Lenis, CSS Modules, Neon Postgres (`lib/homeData.js`)  
**Supersedes:** `2026-12-13-home-writing-showcase-design.md` (written prior to syncing `origin/main` PR #1)

---

## 1. Context & Non-Negotiable Invariants

On `origin/main` (`3339360`), Beats 1 through 4 (`OpeningPortal`, `DiagonalProjectsShowcase`, `ObservedSilenceBridge`, `PhotographyExperience`, and `ScreeningGate` featuring *Where Nothing Happens*) use solid `#000000` sticky Z-axis runways, word-safe `KineticTokens` filament reveals (`#732626` → `#e0ddd7`), and local `Cormorant Garamond` (`--font-display`), `Newsreader` (`--font-serif`), `IBM Plex Mono` (`--font-mono`), and `Noto Serif Devanagari` (`--font-devanagari`).

Immediately below `ScreeningGate`, `IlluminatedVerse` currently drops into an ordinary static 2-column grid with flattened single-line previews and an unrelated `DarkroomLens3D` photograph (`featuredPhotos[2]`).

### Hard Constraints (from `AGENTS.md` & `.agents/skills/immersive-frontend/SKILL.md`)
1. **Solid `#000000` Only:** Never introduce `#0e0d0b` textured grays, SaaS cards, click-gated portals, or numbered section HUD bleeds.
2. **100% Scroll-Driven (Zero Mandatory Clicks):** Use CSS `position: sticky` runways scrubbed by GSAP `ScrollTrigger` (zero `pin: true` `.pin-spacer` wrappers).
3. **Preserve Preceding Beats & Contracts:** Keep `OpeningPortal`, `DiagonalProjectsShowcase`, `ObservedSilenceBridge`, `PhotographyExperience`, `ScreeningGate`, and `DeskMarginalia` intact. Preserve `data-testid="illuminated-verse"` below `ScreeningGate` (`order.screening < order.writing`).
4. **Word-Safe & Script-Safe Text:** Use `KineticTokens` (`hasComplexScript` + `Intl.Segmenter`) for character/word reveals so Devanagari and multi-byte words never break mid-word.
5. **Reduced Motion & Focus:** Under `prefers-reduced-motion: reduce`, collapse sticky Z-depth into a static vertical stack (`opacity: 1`, `transform: none`); keep non-focal manuscripts `inert` and `tabIndex={-1}` on links.

---

## 2. Data Pipeline (`app/page.js` & `lib/homeData.js`)

1. **Fetch Limit:** Update `app/page.js` line 19 from `getPublishedContentMultiType(['poem', 'fragment', 'essay'], { limit: 3 })` to `{ limit: 5 }` so up to 5 recent poems, essays, and fragments cycle through the manuscript chamber (with backward-compatible fallbacks).
2. **Preserve Existing `normalizeWritings` Fields & Tests:**
   - Keep `preview` and `bodyLines` behavior intact for `tests/home-data.test.mjs` (`others jumped in vain. They all stood`, `Verse line Imagine drawing a picture.`).
   - Decode common HTML entities (`&amp;`, `&rsquo;`, `&lsquo;`, `&ldquo;`, `&rdquo;`, `&mdash;`, `&ndash;`) safely after tag stripping without disturbing existing whitespace/Unsplash rules.
3. **Add New Rich Fields per Writing Item:**
   - `stanzaLines`: for `'POEM'`, up to 5 non-empty lines (`body` preferred, falling back to `excerpt`), appending `…` to line 5 if truncated, preserving real verse lineation; empty array for non-poems.
   - `pullQuote`: for `'ESSAY'` / `'FRAGMENT'`, clean excerpt/opening prose capped cleanly on a word boundary (`<= 175` chars).
   - `backdropImage`: resolved via `getThumbnail(piece.hero_image || piece.thumbnail)`, returning `null` for video URLs (`.mp4`, `.webm`, `.ogg`).
   - Provide 3 curated fallback entries (`Again` poem, `On Silence in Interfaces` essay, `02:17 Transmission` fragment) when `writings` is empty so empty DBs still demonstrate the multi-manuscript chamber.

---

## 3. Sticky Z-Axis Manuscript Chamber (`components/IlluminatedVerse.js` & `.module.css`)

### 3.1 Runway & Sticky Geometry
- **Outer Runway (`data-testid="illuminated-verse"`):** `position: relative; width: 100%; background: #000000; overflow-x: clip;` with height scaled cleanly to item count (`min-height: calc(110svh + (count - 1) * 75svh)`, e.g. `~260svh` for 3 items, `~335svh` for 4 items). Sits cleanly below `ScreeningGate` (`margin-top: 4vh`) so `order.screening < order.writing` holds cleanly.
- **Sticky Chamber:** `position: sticky; top: 0; height: 100svh; perspective: 1300px; transform-style: preserve-3d; overflow: hidden;`
- **Pure Scroll Index Helper (`lib/writingChamber.js`):**
  - `getWritingActiveIndex(progress, count)` maps continuous scroll progress `0..1` cleanly to focal index `0..count-1` (matching `getDiagonalActiveIndex` discipline so reverse scroll is deterministic).

### 3.2 Z-Depth Choreography (Inspired by *Hemispherical Stacks* + *Codrops ScrollTextMotion* + *InlineHoverReveals*)
- Inside a single `gsap.context()` scrubbed timeline (`start: 'top top'`, `end: 'bottom bottom'`, `scrub: 0.5`, strictly inside sticky bounds per `immersive-frontend`):
  - **Entry (`0.00 → 0.12`):** Chamber stage glides forward from `z: -340, scale: 0.86, opacity: 0` into `z: 0, scale: 1, opacity: 1`.
  - **Per-Manuscript Z-Handover:** All slides coexist in 3D space:
    - Focal manuscript rests crisp at `z: 0, opacity: 1, filter: blur(0px)`.
    - Next manuscript sits dimly behind it in depth (`z: -480, opacity: 0.18, filter: blur(4px)`), creating an uncanny optical depth-of-field echo.
    - As scroll advances between segments, the outgoing manuscript drifts forward/past the lens (`z: +280, yPercent: -8, opacity: 0, filter: blur(3px)`) while the incoming manuscript glides smoothly from `-480 → 0` and unblurs to crisp bone `#e0ddd7`, igniting its `KineticTokens` filament characters from `#732626` → `#e0ddd7`.
  - **Exit (`0.88 → 1.00`):** Final manuscript recedes gently into `-Z` (`z: -420, opacity: 0`) right before unsticking cleanly into `DeskMarginalia`.
- **Reversible Scroll:** Because everything lives in one deterministic scrubbed GSAP timeline + `onUpdate` `setActiveIdx`, scrolling up restores every manuscript cleanly with zero faded-opacity traps.

### 3.3 Manuscript Layout & Literary Nuance
- **Poem Slides (`kind === 'POEM'`):**
  - Italic `--font-serif` (`Newsreader`) title tucked quietly above the stanza (`clamp(1.2rem, 2vw, 1.65rem)`, `color: var(--muted)`).
  - Real multi-line verse (`stanzaLines`) rendered in `--font-display` / `--font-serif` (`clamp(1.75rem, 3.6vw, 3.2rem)`, `line-height: 1.38`) with `KineticTokens` word-safe grapheme ignition.
- **Essay & Fragment Slides:**
  - Oversized `--font-display` (`Cormorant Garamond`) title (`clamp(2.4rem, 5.4vw, 5rem)`) with `--font-serif` pull-quote (`pullQuote`) underneath.
- **Per-Piece Atmospheric Backdrop (`backdropImage`) vs. Ghost Numeral:**
  - If the piece has its own still `backdropImage`, render it via `ArchiveMedia` behind the manuscript (`opacity: 0.11`, radial mask dissolving into `#000000`, `pointer-events: none`).
  - Otherwise render a subtle oversized `--font-display` index numeral (`01`..`05`) at `opacity: 0.04` drifting softly in depth.
- **Marginal Quiet Counter & Hairline:**
  - A restrained `--font-mono` counter (`01 / 04 · POEM · 2026`) with a `6px` `--accent-red` (`#732626`) dot and `1px` hairline rule sits cleanly above each focal slide, plus a subtle right-side vertical tick list on desktop (`>= 900px`) tracking active focal depth (zero clickable gates required).
- **Click & `<ViewTransition>` Morph:**
  - Each slide wraps its interactive `<Link href={`/writing/${piece.slug}`}>` cleanly (only focal slide active via `inert={!isFocal}` and `tabIndex={isFocal ? 0 : -1}`).
  - Wrap the title in React 19 `<ViewTransition name={`writing-title-${piece.slug}`} share="morph" default="none">` paired with `<h1>` in `app/writing/[slug]/page.js` (and `prefers-reduced-motion: reduce` zero-duration view-transition rules in `app/globals.css`).

---

## 4. Verification Plan
1. **Unit Tests (`node --test tests/*.test.mjs`):**
   - Preserve all 9 existing tests (including `tests/home-data.test.mjs`).
   - Add tests for `lib/writingChamber.js` (`getWritingActiveIndex` progress clamping/reversibility) and `lib/homeData.js` new `stanzaLines` / `pullQuote` / `backdropImage` / multi-fallback fields.
2. **Lint & Production Build:**
   - `npm run lint` (confirm zero errors introduced in modified/added files) and `npm run build` (standalone without concurrent `next dev`).
3. **Playwright E2E (`tests/home.spec.js` + `tests/inner-pages.spec.js`):**
   - Verify existing zero-pin, reduced-motion, order, and reverse-scroll assertions pass, plus verify `IlluminatedVerse` cycles focal manuscripts on scroll, updates active index cleanly on reverse scroll, and navigates to `/writing/[slug]`.
4. **Live Browser Visual QA (`browser` subagent):**
   - Inspect Desktop (`1440×900`), Tablet (`768×1024`), and Mobile (`390×844`) over `ScreeningGate` → `IlluminatedVerse` → `DeskMarginalia` with screenshots and zero console/overflow errors.
