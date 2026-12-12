# Living Archive — Darkroom Table & Spatial Index Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the homepage (`/`) 10-shot / horizontal-reel flow with an interactive `#000000` **Darkroom Table & Spatial Index** featuring a keyboard- and pointer-driven 4-project stage, scattered radial-blended and `motion`-draggable photographs wired to `LighttableModal`, a `2.39:1` screening gate, an illuminated verse manuscript, and compact nocturnal desk marginalia.

**Architecture:** `app/page.js` stays a pure Next.js Server Component fetching Neon content through `lib/content.js` and shaping clean fallback props via `lib/homeData.js`. `<HomeShowcase>` wraps five semantic beats (`OpeningThreshold`, `ProjectSpatialIndex`, `ScreeningGate`, `IlluminatedVerse` + `DarkroomProofCluster`, `DeskMarginalia`) inside `<MotionConfig reducedMotion="user">` and shares a single `LighttableModal` overlay across all six homepage photographs.

**Tech Stack:** Next.js `16.3.4`, React `19.2.8`, `motion` (`motion/react` `^14.14.0`), `gsap` (`^3.15.1`), `lenis` (`^1.3.29`), CSS Modules, Node `node:test`, Playwright (`@playwright/test`).

**Spec:** `docs/superpowers/specs/2026-12-12-living-archive-darkroom-index-design.md`

## Global Constraints

- Solid `#000000` page background (`--background: #000000`), `#0a0a09` surface, `#1c1c1a` hairline borders, `#e0ddd7` foreground, `#7a7873` muted metadata, `#732626` restrained crimson accent.
- Zero CMS database or `/control` route modifications; preserve `www.yashvirafterhours.me` canonicals, `CollectionPage` JSON-LD, and signature phrases (`02:17 AM`, `If any of this makes sense, let me know.`, `Anyway, here we are.`, `that's about it.`).
- Never import `lib/db/index.js` in Client Components; keep `ArchiveMedia` optimizing `/images/*` via `next/image` (`fetchPriority="high"` strictly on Opening photo #1) and rendering remote CDN URLs directly via `<img>`.
- Never place CSS `mask-image` or `clip-path` directly on focusable `<button>` or `<a>` elements; keep focus outlines visible on an unclipped parent at >= 3:1 contrast against `#000000`.
- Use `motion/react` (`drag`, `layout`, `layoutId`, `AnimatePresence`, `useScroll`, `useTransform`, `useSpring`), `gsap` (`ScrollTrigger`), and native CSS (`scroll-snap-type`) instead of hand-rolled drag/physics loops or WebGL canvases.
- Zero console errors, zero GSAP `rotateX/Y not eligible for reset` warnings, zero failed network requests, zero mid-word line breaks, and `scrollWidth <= innerWidth` across `1440×900`, `768×1024`, and `390×844`.

## Review Focus

- **Drag-vs-Click ambiguity on `ScatteredPhoto` (`variant="proof"`):** Dragging >= `6px` repositions the print on desktop without triggering `LighttableModal`; pointer clicks `< 6px` or `Enter`/`Space` open `LighttableModal` at that photo's index. *(Pinned in Task 4 & Task 7)*
- **Mid-word line wrapping & glyph clipping (`ScrubType`, `KineticLine`):** Splitting characters for `Anyway, here we are.` or `UNTITLED FILM IDEA` must wrap whole words (`white-space: nowrap`) and complete to `opacity: 1; translateY(0)` near the bottom of the page. *(Pinned in Task 2 & Task 7)*
- **Keyboard navigation & focus visibility (`ProjectSpatialIndex`, `LighttableModal`):** `ArrowUp`/`ArrowDown` and `Tab` navigate project items cleanly; `LighttableModal` `Escape` restores focus to the triggering photo button; unclipped focus rings stay visible. *(Pinned in Task 3, Task 6 & Task 7)*
- **Partial/empty Neon queries & `"UNKNOWN"` noise resilience:** `< 6` DB photos, single-item writing lists, missing `location`/`duration`, or DB errors fall back cleanly without undefined props or `"UNKNOWN / UNKNOWN"` labels. *(Pinned in Task 1 & Task 7)*
- **Reduced motion & mobile touch safety (`390×844`):** `prefers-reduced-motion: reduce` resolves all animated sections at `opacity: 1`; mobile project disclosures and scroll-snap photo decks stay within `innerWidth` and footer links clear `REEL 05 / 05`. *(Pinned in Task 5, Task 6 & Task 7)*

---

### Task 1: Home Server Data Normalization (`lib/homeData.js` & `app/page.js`)

**Files:**
- Create: `lib/homeData.js`
- Modify: `app/page.js:1-302`
- Test: `tests/home-data.test.mjs`

**Interfaces:**
- Consumes: Raw query arrays from `lib/content.js` (`getPublishedContent`, `getPublishedContentMultiType`).
- Produces: Pure formatter `buildHomeData({ projects, films, writings, photos, notes, notYet })` returning `{ featuredProjects, activeFilm, featuredWritings, featuredPhotos, activeNotes, activeNotYet }` with non-empty curated fallbacks, sanitized optional metadata (`location` / `duration` omitted rather than `"UNKNOWN"` when empty), and exact `6` photo objects (`{ id, title, hero_image, location, year, excerpt }`) compatible with `LighttableModal`.

- [ ] **Step 1: Write the failing unit tests in `tests/home-data.test.mjs`**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildHomeData } from '../lib/homeData.js';

test('buildHomeData supplies 4 projects, 6 Lighttable-ready photos, and clean fallbacks on empty DB', () => {
  const result = buildHomeData({});
  assert.equal(result.featuredProjects.length, 4);
  assert.equal(result.featuredPhotos.length, 6);
  assert.ok(result.featuredWritings.length >= 1);
  assert.ok(result.activeFilm.slug);
  assert.equal(result.activeNotes.length, 2);
  assert.equal(result.activeNotYet.length, 2);
  for (const photo of result.featuredPhotos) {
    assert.ok(photo.id);
    assert.ok(photo.hero_image);
    assert.notEqual(photo.location, 'UNKNOWN');
  }
});

test('buildHomeData strips UNKNOWN metadata noise and deduplicates DB photos against fallbacks', () => {
  const result = buildHomeData({
    films: [{ slug: 'test-film', title: 'Test Film', metadata: { duration: 'UNKNOWN' }, date: new Date('2025-05-01') }],
    photos: [
      { id: 'p1', title: 'Sky', hero_image: '/images/sky.jpg', metadata: { location: 'UNKNOWN' }, date: new Date('2026-02-01') },
      { id: 'p2', title: 'Rain', hero_image: 'https://cdn.example/rain.jpg', metadata: { location: 'ARCHIVE' }, date: new Date('2026-02-02') },
    ],
    writings: [
      { slug: 'an-old-man', title: 'An Old Man', type: 'fragment', body: 'I saw an old man.\nI saw him weep.', date: new Date('2025-01-01') },
      { slug: 'second-verse', title: 'Second', type: 'poem', excerpt: 'Rain against the glass.', date: new Date('2025-02-01') },
    ],
  });
  assert.equal(result.activeFilm.duration, '');
  assert.equal(result.featuredPhotos[0].location, '');
  assert.equal(result.featuredPhotos[1].location, 'ARCHIVE');
  assert.equal(result.featuredPhotos.length, 6);
  assert.equal(result.featuredWritings.length, 2);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/home-data.test.mjs`  
Expected: FAIL (`Cannot find module '../lib/homeData.js'`).

- [ ] **Step 3: Implement `lib/homeData.js` and wire `app/page.js` to use it**

Extract `getThumbnail`, `selectFeaturedProjects`, and curated fallback pools (`6` local photos across `/images/sky.jpg`, `/images/tree.jpg`, `/images/flames.jpg`, `/images/frame-interpolation.jpg`, `/images/darwin-swarm.jpg`, `/images/nyayabot.jpg`, film, poems, notes, Not Yet) into `buildHomeData(raw)` in `lib/homeData.js`, normalizing `"UNKNOWN"` strings to `''`. Update `app/page.js` to query `getPublishedContent('photograph', { limit: 6 })` and `getPublishedContentMultiType(['poem', 'fragment', 'essay'], { limit: 3 })`, compute `homeData = buildHomeData(...)`, update `homeJsonLd`, and pass `{ featuredProjects, activeFilm, featuredWritings, featuredPhotos, activeNotes, activeNotYet }` to `<HomeShowcase />`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/home-data.test.mjs`  
Expected: PASS (2/2 tests passing).

- [ ] **Step 5: Commit**

```powershell
git add lib/homeData.js app/page.js tests/home-data.test.mjs; git commit -m "feat(home): extract normalized 6-photo and multi-verse homeData builder"
```

---

### Task 2: Word-Safe Kinetic Text & 5-Beat Telemetry (`ScrubType`, `KineticLine`, `ReelTelemetry`)

**Files:**
- Modify: `components/ScrubType.js:16-102`
- Modify: `components/ScrubType.module.css:1-23`
- Modify: `components/KineticLine.js:87-119`
- Modify: `components/ReelTelemetry.js:15-63`
- Test: `tests/primitives.spec.js`

**Interfaces:**
- Consumes: `text`, `as`, `className`, `splitBy` (`'chars' | 'words'`), `totalShots = 5`.
- Produces: Word-grouped character spans (`<span data-word="true" style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>`) when `splitBy="chars"`, unclipped `ScrubType` `.mask` (`vertical-align: baseline`) that settles near bottom scroll (`end = 'top 72%'`), and `[data-shot]` scroll telemetry (`REEL 01 / 05` through `REEL 05 / 05`).

- [ ] **Step 1: Add word-wrap integrity assertion to `tests/primitives.spec.js`**

Add a Playwright test checking that on `/`, every `[data-testid="scrub-type"]` and `[data-testid="kinetic-line"]` keeps every `[data-word="true"]` element's character spans on the same horizontal line (all `.getBoundingClientRect().top` differences within `<= 4px` on `mobile` `390×844` and `desktop` `1440×900`).

- [ ] **Step 2: Run test to verify it fails**

Run: `npx playwright test tests/primitives.spec.js --project=mobile`  
Expected: FAIL (`[data-word="true"]` count is `0` / non-wrapped mid-word splits).

- [ ] **Step 3: Update `ScrubType.js`, `ScrubType.module.css`, `KineticLine.js`, and `ReelTelemetry.js`**

- In `ScrubType.js` and `KineticLine.js`: when `splitBy === 'chars'`, split each line on `/(\s+)/`, keep whitespace verbatim, and wrap each non-whitespace word in `<span data-word="true" style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>` containing per-character `.mask > .glyph` spans.
- In `ScrubType.module.css`: set `.mask { display: inline-block; vertical-align: baseline; }` (no `overflow: hidden` clipping descenders) and tune default `ScrubType` `start = 'top 94%'`, `end = 'top 70%'`, initial `yPercent: 20`.
- In `ReelTelemetry.js`: add fallback boundary clamping on `ScrollTrigger` `onLeaveBack` / bottom-of-page scroll so Beat `5` cleanly registers `REEL 05 / 05` when scrolled to the bottom even on tall viewports.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx playwright test tests/primitives.spec.js`  
Expected: PASS across `desktop`, `tablet`, and `mobile`.

- [ ] **Step 5: Commit**

```powershell
git add components/ScrubType.js components/ScrubType.module.css components/KineticLine.js components/ReelTelemetry.js tests/primitives.spec.js; git commit -m "fix(primitives): prevent mid-word breaks in ScrubType/KineticLine and sync 5-beat telemetry"
```

---

### Task 3: Beat 1 (`OpeningThreshold`) & Beat 2 (`ProjectSpatialIndex`)

**Files:**
- Create: `components/OpeningThreshold.js`
- Create: `components/OpeningThreshold.module.css`
- Create: `components/ProjectSpatialIndex.js`
- Create: `components/ProjectSpatialIndex.module.css`
- Test: `tests/home.spec.js` (isolated unit/component verification via mounted `/` once integrated in Task 6, or dedicated component spec test via test harness; wait — write test specs targeting `[data-testid="opening-threshold"]` and `[data-testid="project-spatial-index"]` in `tests/spatial-index.spec.js`? Wait: if `/` isn't wired until Task 6, testing them in isolation requires either wiring Beats 1-2 or creating a clean smoke test once wired! Better: wire Beats incrementally into `HomeShowcase.js` OR create a lightweight dev-only/Next route or test helper? Wait: we shouldn't leave throwaway test routes in `app/`! Instead, let's build `OpeningThreshold` + `ProjectSpatialIndex` cleanly with unit/render checks OR wire Beats progressively? No — remember `HomeShowcase.js` still needs to pass `npx playwright test` cleanly at the end of Task 6! Wait: `writing-plans` says "Each task ends with an independently testable deliverable." Let's check how we can test pure React components in Node or Playwright without throwaway app routes: or wire `HomeShowcase` cleanly in Task 6 while verifying helper logic (`getNextProjectIndex`, `formatLeadPhotoMeta`) via `node --test` in Task 3–5, OR wire each section progressively into `HomeShowcase.js`!).
Wait — wiring each section cleanly into `HomeShowcase.js` or verifying pure state/logic with `node --test` + building? Actually, **extracting pure interaction logic (e.g., keyboard index navigation, drag-threshold math, proof scatter coordinates) into tiny pure functions + testing with `node --test` AND `npm run build` / lint** in Tasks 3–5, then full E2E Playwright integration in Task 6–7 gives instant 0.2s TDD feedback in EVERY task without leaving any temporary routes! Let's check: Task 3 has pure keyboard/step helper (`resolveProjectStep(currentIndex, key, total)`), Task 4 has pure drag-vs-click guard (`isClickWithinThreshold(dx, dy, maxPx = 6)`), Task 5 has pure verse cycling helper (`cycleVerseIndex(current, dir, total)`). Let's include those exact pure helpers + `node --test` steps in Tasks 3, 4, and 5!

Let's finalize Task 3 details:
**Files:**
- Create: `components/OpeningThreshold.js`, `components/OpeningThreshold.module.css`
- Create: `components/ProjectSpatialIndex.js`, `components/ProjectSpatialIndex.module.css`
- Create: `lib/spatialHelpers.js`
- Create: `tests/spatial-helpers.test.mjs`

**Interfaces:**
- Consumes: `leadPhoto` (`featuredPhotos[0]`), `onInspectPhoto(index)`, `projects` (`featuredProjects`), `resolveProjectStep(index, key, count)` from `lib/spatialHelpers.js`.
- Produces:
  - `OpeningThreshold({ leadPhoto, onInspectPhoto })` (`data-shot="1"`, `data-testid="opening-threshold"`): renders `YASHVIR` (`KineticLine`), `02:17 AM / ENTER ARCHIVE` (`DecodeText`), clickable unclipped `<button data-testid="opening-photo-trigger">` wrapping a radial CSS `mask-image` `motion.div` (`useMotionValue` + `useSpring` pointer aperture + `useScroll`/`useTransform` scale/opacity) over `<ArchiveMedia isLcp />`, and `"If any of this makes sense,\nlet me know."` (`ScrubType`).
  - `ProjectSpatialIndex({ projects })` (`data-shot="2"`, `data-testid="project-spatial-index"`): renders `01–04` typographic ledger buttons (`ArrowUp`/`ArrowDown`/hover/focus switch `activeIndex`, defaulting to `0`), `AnimatePresence` dimmed backdrop plate (`opacity: 0.14` feathered into `#000000`), floating pointer-reactive `TactileFrame` preview + `VIEW ARTIFACT →` link on desktop, and accessible `aria-expanded` accordion disclosure panels on `<= 768px`.

- [ ] **Step 1: Write failing unit tests for keyboard/step navigation in `tests/spatial-helpers.test.mjs`**

Test `resolveProjectStep(currentIndex, key, total)` for `'ArrowDown'`, `'ArrowUp'`, `'Home'`, `'End'`, wrapping cleanly within `[0, total - 1]`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/spatial-helpers.test.mjs`  
Expected: FAIL (`Cannot find module '../lib/spatialHelpers.js'`).

- [ ] **Step 3: Implement `lib/spatialHelpers.js`, `OpeningThreshold`, and `ProjectSpatialIndex`**

- Implement `resolveProjectStep(currentIndex, key, total)` in `lib/spatialHelpers.js`.
- Build `OpeningThreshold.js` + CSS Module: keep `mask-image` radial beam strictly inside a non-focusable wrapper inside an unclipped `<button>` (`:focus-visible` outline visible on `#000000`); wire `useMotionValue`/`useSpring` cursor glow (`--mx`, `--my`) on `(pointer: fine)` and `useScroll`/`useTransform` scroll reveal.
- Build `ProjectSpatialIndex.js` + CSS Module: rack-focus opacity (`0.28` inactive / `1` active), `motion` `layoutId="project-active-indicator"`, `AnimatePresence` background crossfade (`pointer-events: none`, radial vignette), floating `TactileFrame` preview (`data-testid="featured-work-card"`), and mobile `@media (max-width: 768px)` expandable preview panel.

- [ ] **Step 4: Run test & ESLint check**

Run: `node --test tests/spatial-helpers.test.mjs; npx eslint components/OpeningThreshold.js components/ProjectSpatialIndex.js lib/spatialHelpers.js`  
Expected: PASS and 0 ESLint errors.

- [ ] **Step 5: Commit**

```powershell
git add lib/spatialHelpers.js components/OpeningThreshold.js components/OpeningThreshold.module.css components/ProjectSpatialIndex.js components/ProjectSpatialIndex.module.css tests/spatial-helpers.test.mjs; git commit -m "feat(home): add OpeningThreshold aperture and ProjectSpatialIndex ledger stage"
```

---

### Task 4: Reusable `ScatteredPhoto` Primitive (`variant="bleed"` & `variant="proof"`)

**Files:**
- Modify: `lib/spatialHelpers.js` (add `isClickWithinDragThreshold(dx, dy, maxPx = 6)`)
- Modify: `tests/spatial-helpers.test.mjs`
- Create: `components/ScatteredPhoto.js`
- Create: `components/ScatteredPhoto.module.css`

**Interfaces:**
- Consumes: `photo` (`{ id, title, hero_image, location, year, excerpt }`), `index` (Lighttable index `0..5`), `variant` (`'bleed' | 'proof'`), `constraintsRef` (optional container ref for bounded drag), `className`, `sizes`, `initialTilt` (degrees, e.g. `-4` / `3`), `onInspect(index)`.
- Produces: `<ScatteredPhoto />` rendering either:
  - `variant="bleed"`: feathered darkroom `mask-image` memory using `motion` `useScroll` + `useTransform` vertical parallax (`y`) and an unclipped `<button data-testid="photo-trigger">` calling `onInspect(index)`.
  - `variant="proof"`: `motion.figure` with `drag` (when `constraintsRef` and fine pointer, disabled under `reducedMotion`), `dragConstraints={constraintsRef}`, `dragElastic={0.14}`, `whileDrag={{ scale: 1.03, zIndex: 20 }}`, pointer-displacement check (`isClickWithinDragThreshold`) so drags `>= 6px` never fire `onInspect`, and unclipped keyboard-focusable `<button data-testid="photo-trigger">`.

- [ ] **Step 1: Add failing unit tests for `isClickWithinDragThreshold` to `tests/spatial-helpers.test.mjs`**

Assert `(0, 0) -> true`, `(3, 4) -> true` (`5px < 6px`), `(6, 0) -> false`, `(-5, 5) -> false`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/spatial-helpers.test.mjs`  
Expected: FAIL (`isClickWithinDragThreshold` not exported).

- [ ] **Step 3: Implement `isClickWithinDragThreshold`, `ScatteredPhoto.js`, and `ScatteredPhoto.module.css`**

Write `isClickWithinDragThreshold(dx, dy, maxPx = 6)` in `lib/spatialHelpers.js`, build `ScatteredPhoto.js` using `motion/react` + `ArchiveMedia` with crisp darkroom typography metadata (`location` / `year` rendered only when non-empty) and unclipped `:focus-visible` outline (`2px solid #e0ddd7`, `outline-offset: 4px`).

- [ ] **Step 4: Run tests & ESLint check**

Run: `node --test tests/spatial-helpers.test.mjs; npx eslint components/ScatteredPhoto.js lib/spatialHelpers.js`  
Expected: PASS and 0 ESLint errors.

- [ ] **Step 5: Commit**

```powershell
git add lib/spatialHelpers.js components/ScatteredPhoto.js components/ScatteredPhoto.module.css tests/spatial-helpers.test.mjs; git commit -m "feat(home): add motion-powered ScatteredPhoto bleed and draggable proof component"
```

---

### Task 5: Beat 3 (`ScreeningGate`) & Beat 4 (`IlluminatedVerse`, `DarkroomProofCluster`)

**Files:**
- Modify: `lib/spatialHelpers.js` (add `cycleIndex(current, delta, total)`)
- Modify: `tests/spatial-helpers.test.mjs`
- Create: `components/ScreeningGate.js`, `components/ScreeningGate.module.css`
- Create: `components/IlluminatedVerse.js`, `components/IlluminatedVerse.module.css`
- Create: `components/DarkroomProofCluster.js`, `components/DarkroomProofCluster.module.css`

**Interfaces:**
- Consumes:
  - `ScreeningGate({ bleedPhoto, onInspectPhoto, film, filmImage })`: renders `data-shot="3"` with `<ScatteredPhoto variant="bleed" photo={bleedPhoto} index={1} onInspect={onInspectPhoto} />` beside *"Anyway, here we are."* (`ScrubType`) and the `2.39:1` cinema gate (`ZoomAperture` preserved + scroll-driven `motion.span` letterbox mattes + link to `/films/[slug]`).
  - `IlluminatedVerse({ writings, proofPhoto, onInspectPhoto })`: renders centered verse lines (`ScrubType`), `AnimatePresence` switcher tabs when `writings.length > 1`, link to `/writing/[slug]`, and floating draggable `<ScatteredPhoto variant="proof" photo={proofPhoto} index={2} constraintsRef={verseStageRef} onInspect={onInspectPhoto} />`.
  - `DarkroomProofCluster({ photos, onInspectPhoto })`: renders `photos.slice(3, 6)` via `<ScatteredPhoto variant="proof" onInspect={onInspectPhoto} />` inside a bounded container (`data-testid="darkroom-proof-cluster"`) with a `<button data-testid="scatter-gather-toggle">` toggling `layout` positions (`scattered` vs `gathered` with `motion` springs) on desktop (`> 768px`) and a CSS `scroll-snap-type: x mandatory` horizontal card strip (`scrollbar-width: none`) on mobile (`<= 768px`), plus link to `/photography`.

- [ ] **Step 1: Add failing test for `cycleIndex` to `tests/spatial-helpers.test.mjs`**

Assert wrapping across `0..total-1` for forward (`+1`), backward (`-1`), and single-item (`total = 1`) edge cases.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/spatial-helpers.test.mjs`  
Expected: FAIL (`cycleIndex` not exported).

- [ ] **Step 3: Implement `cycleIndex`, `ScreeningGate`, `IlluminatedVerse`, and `DarkroomProofCluster`**

Implement all three components and CSS Modules, ensuring `ZoomAperture` wraps the film still inside `ScreeningGate`, `IlluminatedVerse` handles single or multi-item `writings` cleanly, and `DarkroomProofCluster` uses `<div role="region" aria-label="Darkroom proofs" tabIndex={0}>` on mobile scroll snap with unclipped `:focus-visible` outlines.

- [ ] **Step 4: Run unit tests & ESLint check**

Run: `node --test tests/spatial-helpers.test.mjs; npx eslint components/ScreeningGate.js components/IlluminatedVerse.js components/DarkroomProofCluster.js lib/spatialHelpers.js`  
Expected: PASS and 0 ESLint errors.

- [ ] **Step 5: Commit**

```powershell
git add lib/spatialHelpers.js components/ScreeningGate.js components/ScreeningGate.module.css components/IlluminatedVerse.js components/IlluminatedVerse.module.css components/DarkroomProofCluster.js components/DarkroomProofCluster.module.css tests/spatial-helpers.test.mjs; git commit -m "feat(home): add ScreeningGate, IlluminatedVerse, and DarkroomProofCluster components"
```

---

### Task 6: Beat 5 (`DeskMarginalia`) & Full `HomeShowcase` Integration

**Files:**
- Create: `components/DeskMarginalia.js`, `components/DeskMarginalia.module.css`
- Modify: `components/HomeShowcase.js:1-555`
- Modify: `app/page.module.css:1-509`

**Interfaces:**
- Consumes: All props produced by `app/page.js` (`featuredProjects`, `activeFilm`, `featuredWritings`, `featuredPhotos`, `activeNotes`, `activeNotYet`).
- Produces:
  - `DeskMarginalia({ activeNotes, activeNotYet })` (`data-shot="5"`): compact 2-column nocturnal desk layout on `#000000` (left: *Notes* hairline links; right: *Not Yet* word-safe `ScrubType` headings sized with `clamp(1.75rem, 3.2vw, 2.75rem)` clear of fixed top navigation) + footer (`"that's about it."` + all 10 nav links including `Notes` and `Not Yet`) with `padding-bottom: 6.5rem` (`5.5rem` mobile) above `REEL 05 / 05`.
  - `HomeShowcase`: wraps Beats `1–5` in `<MotionConfig reducedMotion="user">`, manages `lighttableIndex` state (`null | 0..5`) opening `LighttableModal` across `featuredPhotos`, and restores focus to the triggering photo button on close.

- [ ] **Step 1: Replace legacy horizontal-reel test in `tests/home.spec.js` with failing Darkroom Index assertions**

Replace the obsolete `[data-testid="horizontal-work-track"]` / `[data-testid="horizontal-photo-track"]` checks in `tests/home.spec.js` with assertions targeting the new beats before editing `HomeShowcase.js`:

```js
// In tests/home.spec.js:
test('Spatial Index switches active project, scattered/clustered photos open Lighttable, and Not Yet / Footer avoid collisions', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-testid="project-spatial-index"]')).toBeVisible();
  const projectBtns = page.locator('[data-testid="project-index-item"]');
  await expect(projectBtns).toHaveCount(4);
  await projectBtns.nth(1).click();
  await expect(page.locator('[data-testid="active-project-title"]')).toContainText('Fathom');

  await expect(page.locator('[data-testid="darkroom-proof-cluster"]')).toBeVisible();
  await page.locator('[data-testid="scatter-gather-toggle"]').click();
  await page.locator('[data-testid="darkroom-proof-cluster"] [data-testid="photo-trigger"]').first().click();
  await expect(page.locator('[data-testid="lighttable-modal"]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-testid="lighttable-modal"]')).toBeHidden();
});
```

- [ ] **Step 2: Run `tests/home.spec.js` to verify it fails**

Run: `npx playwright test tests/home.spec.js --project=desktop`  
Expected: FAIL (`locator('[data-testid="project-spatial-index"]')` not found).

- [ ] **Step 3: Implement `DeskMarginalia`, update `HomeShowcase.js`, and streamline `app/page.module.css`**

- Build `DeskMarginalia.js` + CSS Module with 2-column grid (`grid-template-columns: 1fr 1fr`, stacking to `1fr` on `<= 768px`), word-safe `ScrubType`, all 10 footer links (`Work`, `Films`, `Writing`, `Photography`, `Notes`, `Not Yet`, `About`, `GitHub`, `LinkedIn`, `Contact`), and safe bottom padding.
- Rewrite `HomeShowcase.js` to wrap `<MotionConfig reducedMotion="user">` around `<ReelTelemetry totalShots={5} />`, `OpeningThreshold`, `ProjectSpatialIndex`, `ScreeningGate` (`data-shot="3"`), `<section data-shot="4">` (`IlluminatedVerse` + `DarkroomProofCluster`), `DeskMarginalia` (`data-shot="5"`), and `LighttableModal` (`photos={featuredPhotos}`, focus-return tracked via `lastTriggerRef`).
- Clean `app/page.module.css` down to the `#000000` page container and Beat 4 wrapper styles (removing unused legacy horizontal-reel rules).

- [ ] **Step 4: Run `tests/home.spec.js` and `tests/primitives.spec.js` to verify they pass**

Run: `npx playwright test tests/home.spec.js tests/primitives.spec.js --project=desktop`  
Expected: PASS.

- [ ] **Step 5: Commit**

```powershell
git add components/DeskMarginalia.js components/DeskMarginalia.module.css components/HomeShowcase.js app/page.module.css tests/home.spec.js; git commit -m "feat(home): integrate Darkroom Table & Spatial Index across HomeShowcase"
```

---

### Task 7: Full Cross-Viewport E2E Regression, Production Build & Live Browser QA

**Files:**
- Modify: `tests/home.spec.js` (cover all 5 Review Focus conditions: drag-vs-click threshold, mid-word non-wrapping, keyboard `ArrowDown` project switching + `Escape` Lighttable focus return, `reducedMotion`, footer vs `REEL 05 / 05` bounding-box clearance, `0` GSAP warnings, `0` proxied `neon.tech` images)
- Verify: `tests/home-data.test.mjs`, `npx playwright test`, `npm run build`, and `/browser` visual QA across `1440×900`, `768×1024`, and `390×844`

**Interfaces:**
- Consumes: Built application on `http://localhost:3000/` and Playwright multi-viewport matrix (`desktop`, `tablet`, `mobile`).
- Produces: Clean passing test suite, clean `next build`, and verified live screenshots/checks with `0` console/network errors.

- [ ] **Step 1: Expand `tests/home.spec.js` with full Review Focus assertions**

Add explicit tests in `tests/home.spec.js` verifying:
1. Keyboard `ArrowDown` on `[data-testid="project-index-item"]` advances `activeProjectIndex` cleanly (`Sonus` → `Fathom`).
2. Dragging a desktop `variant="proof"` card `>= 30px` moves it WITHOUT opening `lighttable-modal`, while clicking `< 6px` opens `lighttable-modal` and pressing `Escape` restores focus to the trigger.
3. On `mobile` (`390×844`), tapping a project row expands its preview in-place, `[data-testid="darkroom-proof-cluster"]` scroll-snaps without horizontal page overflow (`scrollWidth <= innerWidth`), and footer `Contact` bounding box bottom sits cleanly above `[data-testid="reel-telemetry"]` top (`footerLink.bottom < telemetry.top` or non-intersecting).
4. Zero `not eligible for reset` warnings, zero `/_next/image?...neon.tech` requests, `fetchpriority="high"` on LCP image, and all signature phrases visible under `reducedMotion: 'reduce'`.

- [ ] **Step 2: Run full test suite & `next build`**

Run: `node --test tests/home-data.test.mjs; npx playwright test; if ($?) { npm run build }`  
Expected: All unit tests pass, all Playwright specs pass across `desktop`, `tablet`, and `mobile`, and `next build` exits `0`.

- [ ] **Step 3: Run live `/browser` visual & functional QA**

Inspect `http://localhost:3000/` via `/browser` at `1440×900`, `768×1024`, and `390×844`: verify opening radial blend, `01–04` Spatial Index switching, scattered photo bleed + draggable prints + `[SCATTER / GATHER]`, `2.39:1` ScreeningGate, IlluminatedVerse, LighttableModal, DeskMarginalia clearance above `REEL 05 / 05`, `0` console errors, and `0` failed HTTP requests. Fix any visual polish issue discovered and re-run Step 2.

- [ ] **Step 4: Commit final regression polish**

```powershell
git add -A; git commit -m "test(home): complete cross-viewport E2E and browser QA verification for Darkroom Index"
```
