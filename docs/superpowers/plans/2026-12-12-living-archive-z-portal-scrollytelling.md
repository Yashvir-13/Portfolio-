# Living Archive — Scroll-Only Z-Portal & Kinetic Scrollytelling Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to execute this plan task-by-task cleanly with TDD, full Playwright verification, `next build`, live `/browser` forward + reverse scroll QA, and one fresh whole-branch code review at the end.

**Goal:** Redesign `/` around a 100% scroll-only, zero-click-gating **Doctor-Strange Nested Z-Portal** for the 4 flagship projects, paired with reversible **tungsten filament kinetic write-ins**, `Staggered3DGridAnimations`-inspired **3D darkroom emergence** for scattered photographs, a `2.39:1` screening gate, scroll-revealed verse, and a portal-safe `LighttableModal`.

**Architecture:** Preserve `lib/homeData.js` and `app/page.js` (already delivering 4 projects, 1 film, up to 3 writings, 6 Lighttable-ready photos, 2 notes, 2 Not Yet items). Upgrade `ScrubType` and `LighttableModal`, create reusable `DarkroomLens3D` and pure timeline math helpers (`lib/portalTimeline.js`), replace Beat 1 (`OpeningPortal`), Beat 2 (`ProjectPortalTunnel`), Beat 3 (`ScreeningGate`), Beat 4 (`KineticVerse` + staggered 3D photostrip), and `HomeShowcase`, and verify forward + reverse scroll behavior in Playwright and `/browser`.

**Tech Stack:** Next.js `16.3.4`, React `19.2.8`, `gsap` (`^3.15.1` + `ScrollTrigger`), `motion` (`motion/react` `^14.14.0`), `lenis` (`^1.3.29`), CSS Modules, `node:test`, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-12-living-archive-z-portal-scrollytelling-design.md`

## Global Constraints

- Pure `#000000` background only; preserve `--foreground: #e0ddd7`, `--muted: #7a7873`, `--accent-red: #732626`.
- Zero required clicks to view any project, film, poem, or photograph on `/`; scrolling down reveals everything and scrolling up plays transitions in reverse.
- Zero CMS/DB modifications; keep `lib/homeData.js`, `ArchiveMedia.js` (remote URLs bypassing `/_next/image`), `TactileFrame.js` (zero GSAP `rotateX/Y` reset warnings), SEO JSON-LD, and signature phrases intact.
- Never place CSS `mask-image` or `clip-path` directly on focusable `<button>` or `<a>` elements.
- Respect `prefers-reduced-motion: reduce`: unpin stages, disable Z-flythrough/3D tilts, and resolve every beat immediately at `opacity: 1`.

## Review Focus

- **Portal pointer-events & click isolation (`ProjectPortalTunnel`):** Only the currently active portal layer (`idx === activePortalIdx`) may accept pointer/focus interactions (`pointer-events: auto`) so scaled-up/hidden layers (`scale > 2` or `scale: 0.14`) never intercept clicks or obscure links. *(Pinned in Task 3 & Task 6)*
- **Reverse scroll & bottom settlement (`ScrubType`, `DarkroomLens3D`, `ProjectPortalTunnel`):** Scrolling down and scrolling back up must smoothly scrub transforms/opacity both ways without getting stuck half-faded or leaving elements clipped near the footer. *(Pinned in Task 2, Task 4 & Task 6)*
- **`LighttableModal` stacking above fixed `<Navigation />` (`LighttableModal.js`):** Rendering the modal overlay inside `document.body` via `createPortal` ensures fixed `<Navigation />` never overlaps `[ESC / CLOSE]` even though `<main>` establishes a `z-index: 1` stacking context. *(Pinned in Task 2 & Task 6)*
- **Mobile (`390×844`) portal & 3D ribbon overflow:** Concentric Z-scales (`scale: 5.2`) and `DarkroomLens3D` skew/Z-depth transforms must remain clipped strictly inside `overflow: hidden` / `overflow-x: clip` stage wrappers so `document.documentElement.scrollWidth <= window.innerWidth` holds at every scroll depth. *(Pinned in Task 3, Task 4 & Task 6)*
- **Reduced motion & `ZoomAperture` contract (`tests/primitives.spec.js`):** `prefers-reduced-motion: reduce` must keep every heading, project portal, film, poem, and photo visible at `opacity: 1`, and `[data-testid="zoom-aperture"]` remains mounted inside `ScreeningGate`. *(Pinned in Task 5 & Task 6)*

---

### Task 1: Pure Portal Timeline & Active-Depth Math (`lib/portalTimeline.js`)

**Files:**
- Create: `lib/portalTimeline.js`
- Create: `tests/portal-timeline.test.mjs`

**Interfaces:**
- Produces:
  - `getActivePortalIndex(progress, count)` -> integer `0..count-1` mapping continuous scroll progress `0..1` cleanly to the focal project layer (accounting for the exit leg after the final layer).
  - `getPortalLayerSpecs(count)` -> array of `{ index, startHoldEnd, passThroughEnd, emergeStart, emergeEnd }` normalized `[0..1]` keyframes for concentric Z-portal transitions.

- [ ] **Step 1: Write failing unit tests in `tests/portal-timeline.test.mjs`**

Assert `getActivePortalIndex(0, 4) === 0`, `getActivePortalIndex(0.32, 4) === 1`, `getActivePortalIndex(0.6, 4) === 2`, `getActivePortalIndex(0.88, 4) === 3`, clamped bounds (`<0` -> `0`, `>1` -> `3`), and valid ordered keyframes from `getPortalLayerSpecs(4)`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/portal-timeline.test.mjs`  
Expected: FAIL (`Cannot find module '../lib/portalTimeline.js'`).

- [ ] **Step 3: Implement `lib/portalTimeline.js`**

Write deterministic pure functions `getActivePortalIndex` and `getPortalLayerSpecs`.

- [ ] **Step 4: Run tests to verify pass & commit**

Run: `node --test tests/portal-timeline.test.mjs`  
Expected: PASS; commit `lib/portalTimeline.js` and `tests/portal-timeline.test.mjs`.

---

### Task 2: Tungsten Filament `ScrubType` Upgrade & `LighttableModal` Body Portal

**Files:**
- Modify: `components/ScrubType.js`
- Modify: `components/ScrubType.module.css`
- Modify: `components/LighttableModal.js`
- Modify: `components/LighttableModal.module.css`
- Modify: `tests/primitives.spec.js`

**Interfaces:**
- Consumes: `text`, `splitBy`, `variant` (`'default' | 'filament'`), `start`, `end`.
- Produces: `ScrubType` scrubbing characters/words from muted `#732626` / `opacity: 0.14` / `blur(4px)` / `yPercent: 36` into `#e0ddd7` / `opacity: 1` / `blur(0px)` / `yPercent: 0` across `top 90% -> center 52%` (100% reversible on scroll up, word-safe `white-space: nowrap`), and `LighttableModal` rendered via `createPortal` into `document.body` at `z-index: 200` (with SSR-safe mount guard).

- [ ] **Step 1: Add failing assertions in `tests/primitives.spec.js` & `tests/inner-pages.spec.js`**

Assert `ScrubType` renders initial/end filament states cleanly and `LighttableModal` mounts above fixed `<nav>` (`modalBox` / `nav` top z-order check on `/photography`).

- [ ] **Step 2: Run `npx playwright test tests/primitives.spec.js tests/inner-pages.spec.js --project=desktop` to verify RED failure**

Expected: FAIL (`LighttableModal` inside `<main>` stacking context sits behind `<nav>` or missing filament attribute).

- [ ] **Step 3: Update `ScrubType.js`, `ScrubType.module.css`, `LighttableModal.js`, `LighttableModal.module.css`**

- In `ScrubType.js`: support `variant = 'filament'` (default `'filament'`) scrubbing `opacity`, `yPercent`, `filter: blur(...)`, and `color` (`#732626` -> `#e0ddd7`) across `start = 'top 90%'`, `end = 'center 52%'` (unless overridden), preserving `data-word="true"` non-wrapping word containers.
- In `LighttableModal.js`: portal overlay to `document.body` using `createPortal` once mounted (`useSyncExternalStore` or `useEffect` mount flag without ESLint `set-state-in-effect` violation — e.g. `useSyncExternalStore(() => () => {}, () => true, () => false)`!) and set `.overlay { z-index: 200; }`.

- [ ] **Step 4: Run `npx playwright test tests/primitives.spec.js tests/inner-pages.spec.js` across all 3 viewports & commit**

Expected: PASS across `desktop`, `tablet`, and `mobile`.

---

### Task 3: Beat 1 (`OpeningPortal`) & Beat 2 (`ProjectPortalTunnel` — Doctor Strange Z-Zoom)

**Files:**
- Create: `components/OpeningPortal.js`, `components/OpeningPortal.module.css`
- Create: `components/ProjectPortalTunnel.js`, `components/ProjectPortalTunnel.module.css`

**Interfaces:**
- Consumes: `leadPhoto`, `onInspectPhoto`, `projects` (`featuredProjects`), `getActivePortalIndex` & `getPortalLayerSpecs` from `lib/portalTimeline.js`.
- Produces:
  - `OpeningPortal({ leadPhoto, onInspectPhoto })` (`data-shot="1"`, `data-testid="opening-threshold"`): pinned `100svh` fly-through (`YASHVIR` scales `1 -> 4.2` & fades through center as `leadPhoto` rises `0.45 -> 1.0` out of `brightness(0%) contrast(380%) blur(6px)` with radial feathered `#000000` edges and LCP `fetchPriority="high"`), followed by `"If any of this makes sense,\nlet me know."` via `ScrubType`.
  - `ProjectPortalTunnel({ projects })` (`data-shot="2"`, `data-testid="project-portal-tunnel"`): pinned `100svh` concentric 4-layer 3D Z-portal (`perspective: 1400px`) scrubbed `1:1` forward and reverse via GSAP `ScrollTrigger` (`end: '+=3600'`), nesting layer `i + 1` at `scale: 0.14` inside layer `i`'s center window, isolating `pointer-events: auto` strictly to the focal layer (`activeIdx`), rendering live `PORTAL 01 / 04` HUD, and unpinning cleanly under `prefers-reduced-motion: reduce`.

- [ ] **Step 1: Implement `OpeningPortal` and `ProjectPortalTunnel`**
- [ ] **Step 2: Run `npx eslint components/OpeningPortal.js components/ProjectPortalTunnel.js` and `node --test tests/portal-timeline.test.mjs`**

Expected: 0 ESLint errors, all unit tests pass.

- [ ] **Step 3: Commit**

---

### Task 4: Scroll-Driven 3D Emergence (`DarkroomLens3D`), `ScreeningGate`, and `KineticVerse`

**Files:**
- Create: `components/DarkroomLens3D.js`, `components/DarkroomLens3D.module.css`
- Update: `components/ScreeningGate.js`, `components/ScreeningGate.module.css`
- Update: `components/IlluminatedVerse.js`, `components/IlluminatedVerse.module.css`
- Create: `components/DarkroomRibbonStrip.js`, `components/DarkroomRibbonStrip.module.css`

**Interfaces:**
- Consumes: `photo`, `index`, `lean` (`'left' | 'right'`), `aspect` (`'wide' | 'tall' | 'portrait'`), `onInspect(index, triggerEl)`.
- Produces:
  - `DarkroomLens3D`: `Staggered3DGridAnimations`-inspired scroll-scrubbed 3D emergence (`rotateX(-36deg -> 0deg -> 14deg)`, `translateZ(180px -> 0 -> -60px)`, `skewX(±5deg -> 0 -> ∓3deg)`, `brightness(0%) contrast(360%) blur(5px) -> 100%`) + inner liquid `scaleY(1.4 -> 1 -> 1.1)` lens stretch, reversible on scroll up, optional click opening `LighttableModal`.
  - `ScreeningGate`: pairs `"Anyway, here we are."` (`ScrubType` filament) with `DarkroomLens3D` scattered bleed photos (`Photos #2 & #3`) and `2.39:1` screening gate (`ZoomAperture` preserved) emerging out of shadow.
  - `IlluminatedVerse`: renders all returned writings sequentially without click-tabs using line-by-line `ScrubType` filament write-ins on pure `#000000`.
  - `DarkroomRibbonStrip`: asymmetrical 2-column staggered darkroom ribbon for `Photos #4–#6` using opposing `DarkroomLens3D` lean + `/photography` archive link.

- [ ] **Step 1: Implement `DarkroomLens3D`, `DarkroomRibbonStrip`, and update `ScreeningGate` & `IlluminatedVerse`**
- [ ] **Step 2: Run `npx eslint components/DarkroomLens3D.js components/DarkroomRibbonStrip.js components/ScreeningGate.js components/IlluminatedVerse.js`**

Expected: 0 ESLint errors.

- [ ] **Step 3: Commit**

---

### Task 5: Integrate Scroll-Only `HomeShowcase` & `DeskMarginalia` + Remove Obsolete Click-Gated Components

**Files:**
- Modify: `components/HomeShowcase.js`
- Modify: `components/DeskMarginalia.js`, `components/DeskMarginalia.module.css`
- Modify: `app/page.module.css`
- Remove unused click-gated files: `components/OpeningThreshold.*`, `components/ProjectSpatialIndex.*`, `components/ScatteredPhoto.*`, `components/DarkroomProofCluster.*`, plus prune `isClickWithinDragThreshold`/`resolveProjectStep`/`cycleIndex` if unused (keeping `lib/spatialHelpers.js` clean or removing if completely replaced by `lib/portalTimeline.js`).

**Interfaces:**
- Consumes: `featuredProjects`, `activeFilm`, `featuredWritings`, `featuredPhotos`, `activeNotes`, `activeNotYet` from `app/page.js`.
- Produces: Clean 5-beat scroll-only `HomeShowcase` with `ReelTelemetry totalShots={5}`, `OpeningPortal`, `ProjectPortalTunnel`, `ScreeningGate`, Beat 4 (`IlluminatedVerse` + `DarkroomRibbonStrip`), `DeskMarginalia` (kinetic filament *Notes* + *Not Yet* + `"that's about it."` + 10-link footer clear of `REEL 05 / 05`), and body-portaled `LighttableModal`.

- [ ] **Step 1: Update `tests/home.spec.js` FIRST with RED assertions for the Z-Portal Scrollytelling experience**

Write Playwright tests verifying:
1. All 4 signature phrases, 5 beats (`opening-threshold`, `project-portal-tunnel`, `screening-gate`, `illuminated-verse`, `darkroom-ribbon-strip`, `desk-marginalia`), `www` canonical/JSON-LD, `fetchpriority="high"` LCP, `0` proxied `neon.tech` images, `0` GSAP `not eligible for reset` warnings.
2. **Scroll-only Doctor Strange Z-Portal verification (zero clicks):** Scrolling through `project-portal-tunnel` advances `[data-testid="portal-hud"]` from `01` (`Sonus`) -> `02` (`Fathom`) -> `03` (`Asteria`) -> `04` (`Emergent Shifts`), and **reverse-scrolling up** transitions cleanly back from `04` -> `01`!
3. **Reduced motion (`reducedMotion: 'reduce'`):** All 4 project portals, verse, film, and photos render visibly at `opacity: 1` without pinned fly-through clipping.
4. **Zero overlap & overflow:** Footer `Contact` clears `REEL 05 / 05` and `scrollWidth <= innerWidth` across `desktop`, `tablet`, and `mobile`.

- [ ] **Step 2: Run `npx playwright test tests/home.spec.js --project=desktop` to verify RED failure**

Expected: FAIL (`[data-testid="project-portal-tunnel"]` not found).

- [ ] **Step 3: Implement `HomeShowcase.js`, `DeskMarginalia`, `app/page.module.css`, and delete obsolete click-gated components**

- [ ] **Step 4: Run `npx playwright test tests/home.spec.js tests/primitives.spec.js --project=desktop` to verify GREEN pass & commit**

---

### Task 6: Full Cross-Viewport E2E Suite, `next build`, Live `/browser` Scroll QA & Whole-Branch Code Review

- [ ] **Step 1: Run full verification commands:**
  `node --test tests/portal-timeline.test.mjs tests/home-data.test.mjs; if ($?) { npx playwright test }; if ($?) { npm run build }`
- [ ] **Step 2: Live `/browser` visual QA across `1440×900`, `768×1024`, and `390×844`:**
  Capture and visually inspect screenshots across Beat 1 fly-through, Beat 2 concentric Z-portal transitions (`01 -> 02 -> 03 -> 04` and **reverse scroll `04 -> 02`**), Beat 3 3D darkroom emergence + screening gate, Beat 4 kinetic verse + staggered 3D ribbon, Beat 5 marginalia + footer, and mobile `390×844` responsiveness. Verify `0` console errors and `0` failed requests.
- [ ] **Step 3: Dispatch fresh-context code reviewer (`self`, `Model: "pro"`)** against `a00e36f..HEAD` using `code-reviewer.md`, fix any Critical/Important findings via TDD, re-verify full suite + `npm run build`, and commit cleanly.
