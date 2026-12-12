# Floaty Diagonal Projects, Staggered 3D Bridge & R3F Experiment 6 Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eliminate every jarring scroll `pin: true` stop and HUD text bleed on `/`, rebuilding the showcase sequence as: Opening Drift → scroll-driven `DiagonalThumbnails` Projects → `Staggered3DGridAnimations` bridge → dark-void `@react-three/fiber` `Experiment 6` Photography ribbons → Film (`2.39:1`) & Writing & Marginalia on pure `#000000`.

**Architecture:** Replace GSAP `pin: true` locks with generous unpinned CSS `position: sticky` runways (`overflow-x: clip`) and continuous Lenis + `scrub: 1.15–1.35` GSAP interpolation. Mount `@react-three/fiber@^9` + `three` via `next/dynamic` (`ssr: false`) inside an un-trapped sticky photography runway driven smoothly by page scroll velocity and progress, with `/api/proxy-image` WebGL CORS routing and full reduced-motion / non-WebGL fallbacks.

**Tech Stack:** Next.js `16.3.4`, React `19.2.8`, `three` (`0.187.0`), `@react-three/fiber` (`^9.8.2`), `gsap` (`^3.15.1` + `ScrollTrigger`), `lenis` (`^1.3.29`), `motion` (`^14.14.0`), `node:test`, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-12-living-archive-floaty-diagonal-r3f-design.md`

## Global Constraints

- Solid `#000000` background only; keep `--foreground: #e0ddd7`, `--muted: #7a7873`, `--accent-red: #732626`.
- Zero GSAP `pin: true` hard stops anywhere on `/` and zero `"02 / PORTAL SEQUENCE"` / floating sequence HUD overlays.
- Zero clicks required to explore projects, bridge, photography, film, or writing; downward scroll reveals all beats smoothly and upward scroll reverses cleanly.
- Do not modify `lib/homeData.js` public shape, Neon schema, `/control`, SEO JSON-LD, or DOM `ArchiveMedia.js` (remote image URLs stay direct in `<img>`, never `/_next/image`).
- Never place CSS `mask-image` or `clip-path` directly on focusable `<button>` or `<a>` elements; keep `prefers-reduced-motion: reduce` accessible with every project link keyboard-reachable and unblurred.

## Review Focus

- **Sticky ancestor overflow vs clipping (`DiagonalProjectsShowcase`, `PhotographyExperience`):** `overflow: hidden` on a sticky ancestor silently disables CSS `position: sticky`; use `overflow-x: clip` on runway wrappers and `overflow: hidden` strictly inside the inner sticky stage (`tests/home.spec.js` verifies sticky position & zero horizontal overflow across all 3 viewports).
- **WebGL CORS & fallback on external CMS photos (`lib/webglTextureUrl.js`, `PhotographyRibbonsCanvas`):** External hosts (Google Drive, Imgur) break `THREE.TextureLoader` without CORS headers while DOM `<img>` keeps bypassing `/_next/image`; route WebGL canvas textures via `/api/proxy-image?url=...` with local `/images/*` fallback on load error (`tests/webgl-texture-url.test.mjs` + `/browser` console `0` errors).
- **Zero scroll hijack trap in `Experiment 6` canvas (`PhotographyExperience`):** Never mount Lenis `infinite: true` inside the homepage flow; compute vertical delta directly inside Beat 4's runway bounds so scrolling cleanly leaves Photography into `ScreeningGate` (`tests/home.spec.js` verifies reaching bottom `"that's about it."` smoothly).
- **Reduced motion & WebGL unavailable accessibility (`DiagonalProjectsShowcase`, `StaggeredBridgeGrid`, `PhotographyExperience`):** Under `prefers-reduced-motion: reduce`, unstick stages, stack all 4 project links with `tabIndex >= 0`, render the static darkroom fallback in place of the WebGL canvas, and pass `node:test` + `primitives.spec.js` (`opacity === 1`).
- **Mobile (`390×844`) diagonal geometry & vignette clipping:** Rotated `-22.5deg` collages, `+45deg` staggered morphs, and canvas meshes stay contained inside `overflow-x: clip` / sticky `overflow: hidden` stages so `scrollWidth <= innerWidth` holds on `390×844` and `768×1024`.

---

### Task 1: Dependencies & Pure WebGL / Diagonal Collage Helpers

**Files:**
- Modify: `package.json`, `package-lock.json`
- Create: `lib/diagonalCollage.js`
- Create: `lib/webglTextureUrl.js`
- Test: `tests/diagonal-collage.test.mjs`, `tests/webgl-texture-url.test.mjs`

**Interfaces:**
- Produces:
  - `getProjectCollageTiles(project, index) -> Array<{ id: string, src: string, alt: string }>` (length `4`, anchored by `project.image` + 3 curated darkroom companion plates from `/images/*`).
  - `getDiagonalActiveIndex(progress, count) -> number` (`0..count-1` clamped continuous index).
  - `resolveWebglTextureUrl(src, index) -> string` (keeps `/images/*` local, rewrites `https?://` to `/api/proxy-image?url=...`, falls back to local palette for invalid inputs) + `getWebglFallbackUrl(index) -> string`.

- [ ] **Step 1: Write failing unit tests in `tests/diagonal-collage.test.mjs` and `tests/webgl-texture-url.test.mjs`**

Assert `getProjectCollageTiles` always returns 4 unique `{ id, src, alt }` items putting `project.image` first, `getDiagonalActiveIndex` maps `[-0.1, 0, 0.3, 0.65, 0.9, 1.2]` cleanly across 4 projects, and `resolveWebglTextureUrl` keeps `/images/sky.jpg` untouched while routing remote `https://cdn.example/a.jpg` via `/api/proxy-image?url=...`.

- [ ] **Step 2: Run unit tests to verify they fail**

Run: `node --test tests/diagonal-collage.test.mjs tests/webgl-texture-url.test.mjs`  
Expected: FAIL (`Cannot find module`).

- [ ] **Step 3: Install `three` and `@react-three/fiber`, then implement `lib/diagonalCollage.js` and `lib/webglTextureUrl.js`**

Run: `npm install three@^0.187.0 @react-three/fiber@^9.8.2`  
Implement deterministic collage selection and WebGL proxy/fallback URL resolution.

- [ ] **Step 4: Run unit tests & commit**

Run: `node --test tests/diagonal-collage.test.mjs tests/webgl-texture-url.test.mjs`  
Expected: `PASS`; commit `package.json`, `package-lock.json`, `lib/*.js`, `tests/*.test.mjs`.

---

### Task 2: Unpinned Floaty `OpeningPortal` & Lenis Tuning

**Files:**
- Modify: `components/OpeningPortal.js`, `components/OpeningPortal.module.css`, `components/SmoothScrollProvider.js`
- Test: `tests/home.spec.js` (zero `.pin-spacer` / hidden sky `tabindex="-1"` at scroll 0)

**Interfaces:**
- Consumes: `{ leadPhoto, onInspectPhoto }` (unchanged prop contract from `HomeShowcase`), `usePrefersReducedMotion` from `lib/useReducedMotion.js`.
- Produces: Unpinned `~185svh` `.runway` holding `.stickyViewport` (`position: sticky; top: 0; height: 100svh; overflow: hidden`) so `YASHVIR` scales `1 -> 2.8` and dissolves into the sky photograph (`scrub: 1.2`) without a GSAP `pin: true` lock, plus generous bottom spacing blending `"If any of this makes sense,\nlet me know."` smoothly into Beat 2.

- [ ] **Step 1: Update `tests/home.spec.js` opening threshold expectation**

Assert `[data-testid="opening-threshold"]` contains zero `.pin-spacer` wrappers and `[data-testid="opening-photo-trigger"]` starts at `tabindex="-1"`.

- [ ] **Step 2: Run desktop opening test to see current pinned failure**

Run: `npx playwright test tests/home.spec.js --project=desktop -g "Scroll-only"` (or targeted line check).

- [ ] **Step 3: Refactor `components/OpeningPortal.js`, `components/OpeningPortal.module.css`, and `components/SmoothScrollProvider.js`**

Remove `pin: true` from `OpeningPortal.js`, attach CSS `position: sticky` runway in `.module.css` (`overflow-x: clip` on `.section`), scrub `YASHVIR` & `.skyLayer` smoothly (`scrub: 1.2`, `skyRevealed` threshold `0.32`), keep `mask-image` only on `.photoMaskWrap`, and set Lenis `duration: 1.35` in `SmoothScrollProvider.js`.

- [ ] **Step 4: Lint, run `home.spec.js` & `primitives.spec.js` desktop, and commit**

Run: `npx eslint components/OpeningPortal.js components/SmoothScrollProvider.js`  
Expected: `0` errors; commit changes cleanly.

---

### Task 3: Scroll-Driven `DiagonalThumbnails` Projects Showcase

**Files:**
- Create: `components/DiagonalProjectsShowcase.js`, `components/DiagonalProjectsShowcase.module.css`
- Test: `tests/home.spec.js`, `tests/primitives.spec.js`

**Interfaces:**
- Consumes: `projects` (`Array<{ slug, title, excerpt, category, year, image }>`), `getProjectCollageTiles` / `getDiagonalActiveIndex` from `lib/diagonalCollage.js`, `usePrefersReducedMotion` from `lib/useReducedMotion.js`.
- Produces: Unpinned `330svh` `.runway` (`overflow-x: clip`) with CSS `position: sticky` `100svh` `.stage` (`overflow: hidden`), rendering zero HUD sequence prefixes, tilted `-22.5deg` 2×2 photographic collages gliding perpendicularly in/out via continuous `scrub: 1.25` scroll interpolation, centered monumental serif titles + 1-line summary + `[data-testid="project-showcase-link"]` (`inert={!isInteractive}`, `tabIndex={isInteractive ? 0 : -1}` in motion mode; all 4 stacked and reachable when reduced motion is active).

- [ ] **Step 1: Implement `components/DiagonalProjectsShowcase.js` and `components/DiagonalProjectsShowcase.module.css`**

Match `DiagonalThumbnails` perpendicular vectors (`x: [-135, 0, 0, 135]%`, `y: [0, -135, 135, 0]%`) on subdued monochrome photography (`opacity: 0.38`) behind sharp serif typography (`#e0ddd7`) with soft radial `#000000` perimeter vignette and mobile (`<=768px`) scale containment.

- [ ] **Step 2: Run ESLint on `DiagonalProjectsShowcase.js`**

Run: `npx eslint components/DiagonalProjectsShowcase.js`  
Expected: `0` errors.

- [ ] **Step 3: Commit `DiagonalProjectsShowcase`**

---

### Task 4: `Staggered3DGridAnimations` Bridge Transforming Into Beat 4

**Files:**
- Create: `components/StaggeredBridgeGrid.js`, `components/StaggeredBridgeGrid.module.css`

**Interfaces:**
- Consumes: `photos` (`Array<{ id, title, hero_image, location, year, excerpt }>`), `onInspectPhoto`, `usePrefersReducedMotion`.
- Produces: Scroll-scrubbed 2-column staggered `preserve-3d` darkroom emergence (`z: 240`, `rotateX: 62`, `rotateZ: ±5`, `skewX: ∓16`, `yPercent: 75`, `blur(6px) brightness(0%) contrast(360%)`, inner `scaleY: 1.45 -> 1`), horizontal monochrome drifting marquee band, center-symmetric arched phrase (`"OBSERVED IN SILENCE"`, `from: 'center'`), and trailing `+45deg` diagonal tilt/scale morph leading straight into `PhotographyExperience`.

- [ ] **Step 1: Implement `components/StaggeredBridgeGrid.js` and `components/StaggeredBridgeGrid.module.css`**

Expose `data-testid="staggered-bridge-grid"`, use `[data-cursor="INSPECT"]` buttons cleanly (`ArchiveMedia` inside `.frame3d` — no clipping masks directly on focusable buttons), and settle every plate flat (`opacity: 1; transform: none`) under `prefers-reduced-motion: reduce`.

- [ ] **Step 2: Verify ESLint & commit**

Run: `npx eslint components/StaggeredBridgeGrid.js`  
Expected: `0` errors.

---

### Task 5: `#000000` Dark-Void R3F `Experiment 6` Photography

**Files:**
- Create: `components/PhotographyRibbonsCanvas.js`, `components/PhotographyExperience.js`, `components/PhotographyExperience.module.css`

**Interfaces:**
- Consumes: `photos` (`featuredPhotos`), `onInspectPhoto(idx, triggerEl)`, `resolveWebglTextureUrl` / `getWebglFallbackUrl` from `lib/webglTextureUrl.js`, `usePrefersReducedMotion`.
- Produces:
  - `PhotographyExperience`: un-trapped `220svh` `.runway` (`overflow-x: clip`) holding CSS `sticky` `100svh` `#000000` stage (`data-testid="photography-experience"`), lazy-mounting `PhotographyRibbonsCanvas` via `next/dynamic(..., { ssr: false })` with `#000000` 4-edge CSS vignettes, accessible photo inspection buttons (`[data-testid="ribbon-photo-triggers"]`), and a clean reduced-motion / WebGL-error static strip fallback.
  - `PhotographyRibbonsCanvas`: R3F `<Canvas camera={{ position: [0, 0, 3], fov: 50 }} dpr={[1, 2]}>` rendering 2 `+45deg` diagonal tracks (`rotation-z={Math.PI / 4}` at `x = ±1.25`), each with 1 main strip (`[1.85, 1.08]`, curve `±1.15`) + 2 counter-moving flanking mini-strips (`[0.3, 0.38]`, curve `±6.8`), animated in `useFrame` directly from beat scroll progress + smoothed scroll velocity with custom cosine-bend GLSL shaders and raycast click-to-inspect.

- [ ] **Step 1: Implement `components/PhotographyRibbonsCanvas.js` cleanly with shader disposal, texture error fallback, and zero-trap scroll velocity coupling**
- [ ] **Step 2: Implement `components/PhotographyExperience.js` and `components/PhotographyExperience.module.css` with accessible triggers and reduced-motion static fallback**
- [ ] **Step 3: Run ESLint across both components & commit**

Run: `npx eslint components/PhotographyRibbonsCanvas.js components/PhotographyExperience.js`  
Expected: `0` errors.

---

### Task 6: Wire Homepage Sequence, Prune Obsolete Beats, Full Tests, Live QA & Build

**Files:**
- Modify: `components/HomeShowcase.js`, `components/ScreeningGate.js`, `components/ScreeningGate.module.css`, `app/page.module.css`, `tests/home.spec.js`, `tests/primitives.spec.js`
- Delete: `components/ProjectPortalTunnel.js`, `components/ProjectPortalTunnel.module.css`, `components/DarkroomRibbonStrip.js`, `components/DarkroomRibbonStrip.module.css`, `lib/portalTimeline.js`, `tests/portal-timeline.test.mjs`

**Interfaces:**
- Produces: Integrated 5-beat `/` order (`OpeningPortal` → `DiagonalProjectsShowcase` → `StaggeredBridgeGrid` → `PhotographyExperience` → `ScreeningGate` → `IlluminatedVerse` → `DeskMarginalia` → `LighttableModal`) with `[data-scroll-ready="true"]`, zero `pin: true`, and zero HUD sequence chrome bleeding into navigation or imagery.

- [ ] **Step 1: Wire `HomeShowcase.js`, clean `ScreeningGate.js` caption chrome, and remove unused obsolete files (`rg` check beforehand to verify zero lingering imports)**
- [ ] **Step 2: Update `tests/home.spec.js` and `tests/primitives.spec.js` assertions**

Verify:
- Zero `"02 / PORTAL SEQUENCE"` text anywhere on `/` and zero GSAP `.pin-spacer` wrappers.
- Downward scroll advances `[data-testid="diagonal-projects-showcase"]` (`01 -> 04`) smoothly and upward scroll reverses back to `01`.
- `[data-testid="staggered-bridge-grid"]` and `[data-testid="photography-experience"]` mount cleanly (`canvas` or reduced-motion fallback), `ScreeningGate` preserves `[data-testid="zoom-aperture"]`, `LighttableModal` portals above nav (`Escape` + `Tab` trap), bottom `"that's about it."` settles at `opacity >= 0.98`, and `scrollWidth <= innerWidth` across `1440×900`, `768×1024`, `390×844`.

- [ ] **Step 3: Run full verification pipeline (`node --test`, `npx eslint`, `npx playwright test`, `npm run build` with dev server stopped)**
- [ ] **Step 4: Run live `/browser` visual QA across `desktop` (`1440×900`), `tablet` (`768×1024`), and `mobile` (`390×844`) inspecting floatiness, diagonal projects, staggered bridge morph, Experiment 6 shader ribbons, and `0` console/network errors**
- [ ] **Step 5: Dispatch fresh `pro` code reviewer across whole branch, resolve any Critical/Important findings via TDD, re-verify full suite + `npm run build`, and commit cleanly**
