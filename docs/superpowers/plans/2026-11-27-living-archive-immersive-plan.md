# Living Archive Pure 2.5D Editorial Cinema Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Deliver an Awwwards-caliber, Radiohead-esque, neo-noir 2.5D Living Archive using pure DOM/GSAP/Motion cinema (zero procedural 3D objects or WebGL canvases) while preserving 100% of existing CMS data, photographs, and signature phrases.

**Architecture:** `AmbientBackdrop` (`Plane 1`) renders a fixed, dimmed, pointer-reactive darkroom wash of each section's or hovered row's real photography. `TactileFrame` (`Plane 2`) adds smooth 60fps cursor pan + tilt + specular sheen to framed images. `SpotlightText`, `BrushReveal`, and `DecodeText` (`Plane 3`) choreograph typography with `Lenis` + `GSAP ScrollTrigger` (`SmoothScrollProvider`) and `motion/react`.

**Tech Stack:** Next.js 16.3.4, React 19.2.8 (`npm`), `gsap`, `lenis`, `motion`, `@playwright/test`.

**Spec:** [2026-11-27-living-archive-immersive-design.md](file:///d:/Projects/Portfolio/docs/superpowers/specs/2026-11-27-living-archive-immersive-design.md)

## Global Constraints

- Zero procedural 3D objects or WebGL canvases; remove `NoirStageCanvas`, `NoirStageScene`, `three`, `@react-three/fiber`, `@react-three/drei`.
- Zero CMS content changes (`lib/content.js`, `/control`).
- Preserve every Home phrase (`YASHVIR`, `02:17 AM / UNKNOWN / 2026`, `"If any of this makes sense, let me know."`, `"Anyway, here we are."`, `"that's about it."`) and all 10 shots + footer.
- Palette: `#0e0d0b`, `#141311`, `#e0ddd7`, `#7a7873`, `#732626`.
- Mandatory `/browser` visual verification across `1440×900`, `768×1024`, and `390×844`.

## Review Focus

- **Reduced Motion Visibility:** `SpotlightText`, `BrushReveal`, and `DecodeText` must resolve immediately to `opacity: 1`, crisp final text, and `transform: none` under `prefers-reduced-motion: reduce`.
- **AmbientBackdrop Non-Blocking:** Fixed backdrop must stay `pointer-events: none` and never intercept clicks or cause horizontal overflow (`scale(1.08)` clipped inside `overflow: hidden`).
- **Mobile Viewport Overflow (`390×844`):** Monumental titles, pointer-pan frames, and `/about` contact prints must stay within viewport bounds with zero horizontal scroll.
- **TactileFrame Pointer Discipline:** Pointer pan/tilt runs only on `(pointer: fine)` without React state updates on `mousemove`.
- **Lighttable Keyboard Accessibility:** `/photography` Lighttable modal supports `Escape`, `ArrowLeft`/`ArrowRight`, and restores focus on close.

---

### Task A: Remove WebGL/3D Objects & Build 2.5D Primitives (`AmbientBackdrop`, `SpotlightText`, `DecodeText`, Enhanced `TactileFrame`)

**Files:**
- Delete: `components/NoirStageCanvas.js`, `components/NoirStageScene.js`
- Create: `components/AmbientBackdrop.js`, `components/AmbientBackdrop.module.css`
- Create: `components/SpotlightText.js`, `components/SpotlightText.module.css`
- Create: `components/DecodeText.js`
- Modify: `components/TactileFrame.js`, `components/TactileFrame.module.css`, `app/layout.js`, `package.json`, `tests/primitives.spec.js`

- [ ] **Step 1:** Update `tests/primitives.spec.js` (RED) to assert `noir-stage` is absent, `[data-testid="ambient-backdrop"]` is `pointer-events: none`, and `[data-testid="spotlight-text"]` / `[data-testid="brush-reveal"]` resolve to `opacity: 1` under `prefers-reduced-motion: reduce`.
- [ ] **Step 2:** Remove `NoirStageCanvas.js`, `NoirStageScene.js`, and uninstall `three @react-three/fiber @react-three/drei`. Update `app/layout.js`.
- [ ] **Step 3:** Implement `AmbientBackdrop` (custom event + context-driven crossfading dimmed backdrop with `gsap.quickTo` pointer pan), `SpotlightText` (word-by-word `0.15 → 1.0` ScrollTrigger scrub), `DecodeText` (monospace character settle), and enhance `TactileFrame` with `gsap.quickTo` 2.5D pointer image shift + tilt.
- [ ] **Step 4:** Verify `tests/primitives.spec.js` passes GREEN and commit.

---

### Task B: Home (`/`) Pure 2.5D Cinema Choreography (Shots 01–10 + Footer) + `/browser` QA

**Files:**
- Modify: `components/HomeShowcase.js`, `app/page.module.css`, `tests/home.spec.js`

- [ ] **Step 1:** Update `tests/home.spec.js` (RED) to assert `AmbientBackdrop` mounts with active background plate on `/`, all preserved Home phrases are visible under reduced motion, and `[data-testid="spotlight-text"]` is active.
- [ ] **Step 2:** Wire `AmbientBackdrop` (crossfading `photo0Image` → `projectImage` → `filmImage` → `photo1Image` → dimmed footer), Shot 01 background film-plate + quiet `01` numeral + `DecodeText` `02:17 AM / ENTER ARCHIVE`, Shot 02 developer scrub + `DecodeText`, Shot 03 & 07 `SpotlightText`, Shot 04 & 08 parallax, Shot 06 `2.39:1` letterbox gate, Shot 09 drawing hairlines, Shot 10 `DecodeText` tags, and Footer `BrushReveal`.
- [ ] **Step 3:** Verify `tests/home.spec.js` passes GREEN, then run `/browser` QA across `1440×900`, `768×1024`, and `390×844`. Fix any visual issues and commit.

---

### Task C: Inner Pages (`/work`, `/films`, `/photography`, `/writing`, `/notes`, `/not-yet`, `/about`) + `Navigation`

**Files:**
- Modify: `components/Navigation.js`, `components/Navigation.module.css`
- Create: `components/LighttableModal.js`, `components/LighttableModal.module.css`, `components/PhotographyGallery.js`
- Create: `components/WorkArchive.js`, `components/FilmsArchive.js`, `components/AboutInteractive.js`
- Modify: `app/work/page.js`, `app/work/work.module.css`, `app/films/page.js`, `app/films/films.module.css`, `app/photography/page.js`, `app/writing/page.js`, `app/notes/page.js`, `app/not-yet/page.js`, `app/about/page.js`, `app/about/about.module.css`
- Delete: `components/ParticleImage.js` (unused legacy 2D particle canvas)

- [ ] **Step 1:** Write Playwright tests in `tests/inner-pages.spec.js` (RED) for `/photography` Lighttable open/Escape close, `/work` dimmed backdrop hover update, and `/about` contact-print keyword interaction.
- [ ] **Step 2:** Upgrade `Navigation.js` with `motion/react` drawer & staggered links.
- [ ] **Step 3:** Build `WorkArchive` & `FilmsArchive` (`thibaud.film`-style row focus + sibling dim + `AmbientBackdrop` swap), `PhotographyGallery` + `LighttableModal`, `Writing`/`Notes`/`NotYet` (`SpotlightText`, drawing hairlines, `DecodeText`), and `AboutInteractive` (`TactileFrame` portrait + hoverable italic keywords popping tilted contact prints).
- [ ] **Step 4:** Verify `tests/inner-pages.spec.js` passes GREEN and inspect inner pages in `/browser` across all 3 viewports. Commit.

---

### Task D: Final Verification & Production Build

- [ ] **Step 1:** Run full `npx playwright test` across `desktop`, `tablet`, and `mobile` projects + `npm run build` + final `/browser` spot-check.
- [ ] **Step 2:** Clean up `.superpowers/` scratch directory and present final summary.
