# Living Archive Immersive Neo-Noir Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Set up the immersive frontend workflow (skills + Playwright + `/browser` QA) and transform `d:\Projects\Portfolio` into a staged, browser-verified, Radiohead-esque neo-noir 3D experience while preserving 100% of existing CMS data, photographs, and signature phrases.

**Architecture:** A persistent lazy-loaded React Three Fiber (`NoirStageCanvas`) renders the warm darkroom 3D centerpiece and volumetric depth behind the archive, synchronized with `Lenis` + `GSAP ScrollTrigger` (`SmoothScrollProvider`). Component-level UI springs (`Navigation`, `LighttableModal`) use `motion/react`, intimate serif phrases use feathered `BrushReveal` masks, and `/about` uses a GPU `Points` shader (`ParticlePortrait`) with silver-halide monochrome grading.

**Tech Stack:** Next.js 16.3.4, React 19.2.8 (`npm`), `three`, `@react-three/fiber` (`^9`), `@react-three/drei`, `gsap`, `lenis`, `motion`, `@playwright/test`.

**Spec:** [2026-11-27-living-archive-immersive-design.md](file:///d:/Projects/Portfolio/docs/superpowers/specs/2026-11-27-living-archive-immersive-design.md)

## Global Constraints

- Zero CMS content changes: Neon Postgres queries (`lib/content.js`), `/control` CMS routes, and existing copy/photographs remain intact.
- Preserve every existing Home phrase (`YASHVIR`, `02:17 AM / UNKNOWN / 2026`, `"If any of this makes sense, let me know."`, `"Anyway, here we are."`, `"that's about it."`) and all 10 shots + footer.
- Palette: `#0e0d0b` background, `#141311` surface, `#e0ddd7` foreground, `#7a7873` muted, `#732626` restrained dark red accent. No neon, glitch, CRT/VHS, or golden particle effects.
- Heavy 3D canvases must be lazy-loaded (`dynamic(..., { ssr: false })`), respect `prefers-reduced-motion: reduce`, and provide static fallbacks.
- Mandatory `/browser` visual verification at Desktop (`1440×900`), Tablet (`768×1024`), and Mobile (`390×844`) after Stage 1, Stage 2, and Stage 3.

## Review Focus

- **WebGL / Context Loss Fallback:** If WebGL is unavailable or `prefers-reduced-motion: reduce` is active, `NoirStageCanvas` and `ParticlePortrait` must render static fallbacks with zero uncaught errors and all text/images visible at `opacity: 1`.
- **CORS on External CMS Images in GPU Shaders:** `ParticlePortrait` sampling external `settings.profile_pic_url` must route through `/api/proxy-image?url=...` (same-origin) with `crossOrigin = 'anonymous'` and fall back to `<img>` on load error.
- **Scroll-Reveal Final State Safety:** `BrushReveal` and GSAP `ScrollTrigger` animations must never leave elements trapped at `opacity: 0` when reduced motion is enabled or when jumping via anchor/back-navigation.
- **Mobile Viewport Overflow (`390×844`):** Monumental serif titles (`text-hero`), 3D canvases, and dual-speed parallax contact sheets must not cause horizontal scroll (`document.documentElement.scrollWidth <= window.innerWidth`).
- **Next.js 16 + React 19 Hydration & `lib/db` Isolation:** All R3F/GSAP/Lenis/Motion components must be `'use client'` modules; `lib/db/index.js` is never imported in Client Components.

---

### Task 1: Workspace Skills, Dependencies & Playwright Setup (Phase 0)

**Files:**
- Create: `.agents/skills/immersive-frontend/SKILL.md`
- Create: `playwright.config.js`
- Create: `tests/archive.spec.js`
- Modify: `package.json`

**Interfaces:**
- Produces: `.agents/skills/immersive-frontend/SKILL.md`, `playwright.config.js`, `tests/archive.spec.js`, installed `three`, `@react-three/fiber@^9`, `@react-three/drei`, `gsap`, `lenis`, `motion`, `@playwright/test`.

- [ ] **Step 1:** Create `.agents/skills/immersive-frontend/SKILL.md` with the neo-noir art direction, R3F/GSAP/Motion separation of concerns, `modern-web-guidance` reduced-motion rules, and mandatory `/browser` 3-viewport QA checklist.
- [ ] **Step 2:** Install `vercel-labs/agent-skills` (`--skill react-best-practices`) via `npx skills add vercel-labs/agent-skills --skill react-best-practices -y`.
- [ ] **Step 3:** Install frontend & test packages: `npm install three @react-three/fiber@^9 @react-three/drei gsap lenis motion` and `npm install -D @playwright/test && npx playwright install chromium`.
- [ ] **Step 4:** Write `playwright.config.js` (baseURL `http://127.0.0.1:3000`, `webServer` running `npm run dev`) and baseline `tests/archive.spec.js` checking all routes (`/`, `/work`, `/films`, `/photography`, `/writing`, `/notes`, `/not-yet`, `/about`) return 200, have zero `pageerror`s, and have zero horizontal overflow at `1440×900`, `768×1024`, and `390×844`.
- [ ] **Step 5:** Run `npx playwright test tests/archive.spec.js` to verify baseline passes.
- [ ] **Step 6:** Commit Phase 0 (`git commit -m "chore(workflow): add immersive-frontend skill, 3D/motion deps, and Playwright baseline"`).

---

### Task 2: `SmoothScrollProvider`, `BrushReveal`, `TactileFrame` & `NoirStageCanvas`

**Files:**
- Create: `components/SmoothScrollProvider.js`
- Create: `components/BrushReveal.js` + `components/BrushReveal.module.css`
- Create: `components/TactileFrame.js` + `components/TactileFrame.module.css`
- Create: `components/NoirStageCanvas.js` + `components/NoirStageScene.js`
- Modify: `app/layout.js`, `app/globals.css`

**Interfaces:**
- Produces:
  - `SmoothScrollProvider({ children })`: initializes `Lenis` + `gsap.ticker` + `ScrollTrigger.update`, cleans up on unmount, disables smooth wheel hijack under `prefers-reduced-motion: reduce`.
  - `BrushReveal({ children, className, scrub = false })`: feathered `mask-image` + compositor-safe reveal for intimate serif phrases, static `opacity: 1` under reduced motion.
  - `TactileFrame({ children, className, intensity = 6 })`: cursor-reactive 3D tilt + subtle warm specular sheen (`#e0ddd7` low-opacity radial gradient).
  - `NoirStageCanvas()`: `dynamic(..., { ssr: false })` wrapper rendering `NoirStageScene` (obsidian/brushed-bronze monolith + suspended optical prism + warm tungsten key/rim light `#e0ddd7` / `#732626`, scroll-linked camera pull-back).

- [ ] **Step 1:** Implement `SmoothScrollProvider.js` syncing `Lenis` and `GSAP ScrollTrigger` with reduced-motion guard.
- [ ] **Step 2:** Implement `BrushReveal.js` & `BrushReveal.module.css` using feathered directional `mask-image` + GSAP `ScrollTrigger` (keeping final state visible under `prefers-reduced-motion: reduce`).
- [ ] **Step 3:** Implement `TactileFrame.js` & `TactileFrame.module.css` with pointer-based tilt (`transform`) and subtle darkroom sheen.
- [ ] **Step 4:** Implement `NoirStageScene.js` (R3F scene with monolith, optical prism, warm tungsten spotlight, subtle scroll-driven camera/rotation synced to window scroll progress) and `NoirStageCanvas.js` (WebGL error boundary + `prefers-reduced-motion` guard).
- [ ] **Step 5:** Mount `SmoothScrollProvider` and `NoirStageCanvas` in `app/layout.js` (preserving `NoiseOverlay`, `Navigation`, `Analytics`, metadata, and JSON-LD). Add `prefers-reduced-motion` safety rules in `app/globals.css`.
- [ ] **Step 6:** Commit core stage & motion primitives.

---

### Task 3: Stage 1 Visual Slice — Home Shots 01–03 + `/browser` QA Gate

**Files:**
- Create: `components/HomeShowcase.js` (client wrapper for GSAP shot choreography on `/`, starting with Shots 01–03)
- Modify: `app/page.js`, `app/page.module.css`

**Interfaces:**
- Consumes: `BrushReveal`, `TactileFrame`, `NoirStageCanvas`, server-fetched CMS props from `app/page.js`.
- Preserves: `YASHVIR`, `photo0Image`, `02:17 AM / UNKNOWN / 2026`, `"If any of this makes sense, let me know."`.

- [ ] **Step 1:** Refactor `app/page.js` to pass all existing CMS/fallback data into `HomeShowcase` without altering any DB queries, fallbacks, or copy.
- [ ] **Step 2:** Wire Shot 01 (`YASHVIR` scale/track over 3D centerpiece), Shot 02 (`photo0Image` darkroom exposure scrub inside `TactileFrame` + `02:17 AM / UNKNOWN / 2026`), and Shot 03 (`"If any of this makes sense, let me know."` with `BrushReveal`).
- [ ] **Step 3:** Start dev server (`npm run dev`), invoke `/browser` subagent (`Model: "flash"`) to inspect `http://localhost:3000` at `1440×900`, `768×1024`, and `390×844` — checking 3D rendering, Shot 01–03 scroll transitions, console errors, and layout overflow.
- [ ] **Step 4:** Fix any visual/layout defects reported by `/browser` and re-verify before proceeding.
- [ ] **Step 5:** Commit Stage 1.

---

### Task 4: Stage 2 — Home Shots 04–10 & Footer + `/browser` QA

**Files:**
- Modify: `components/HomeShowcase.js`, `app/page.module.css`

**Interfaces:**
- Consumes: `BrushReveal`, `TactileFrame`, `motion/react` (`motion.div`).
- Preserves: `activeProject`, `"Anyway, here we are."`, `activeFilm`, `activePoem`, `photo1`, `photo2`, `activeNotes`, `activeNotYet`, `"that's about it."`, and footer links.

- [ ] **Step 1:** Implement Shot 04 (`activeProject` in `TactileFrame` + parallax title offset) and Shot 05 (`"Anyway, here we are."` with `BrushReveal` rhythmic cut).
- [ ] **Step 2:** Implement Shot 06 (`activeFilm` `2.39:1` letterbox projection mattes breathing open on scroll) and Shot 07 (`activePoem` radial spotlight + `BrushReveal`).
- [ ] **Step 3:** Implement Shot 08 (`photo1` & `photo2` dual-speed parallax contact sheet), Shot 09 (`activeNotes` staggered hairline draw-ins), Shot 10 (`activeNotYet` marginalia stagger), and Footer (`"that's about it."` with `BrushReveal`).
- [ ] **Step 4:** Run `/browser` QA across full Home scroll on `1440×900`, `768×1024`, and `390×844`; fix any issues.
- [ ] **Step 5:** Commit Stage 2.

---

### Task 5: `/about` GPU Silver-Halide `ParticlePortrait`

**Files:**
- Replace/Refactor: `components/ParticleImage.js` → `components/ParticlePortrait.js` (R3F `Points` shader)
- Modify: `app/about/page.js`, `app/about/about.module.css`

**Interfaces:**
- Produces: `ParticlePortrait({ src, alt, className })`: lazy-loaded R3F `<Canvas>` sampling image luminance into 25k–40k `#e0ddd7`/`#7a7873`/`#0e0d0b` points with curl-noise breathing & cursor ripple, using `/api/proxy-image?url=...` for external URLs and falling back to static `<img>` on WebGL error or `prefers-reduced-motion: reduce`.

- [ ] **Step 1:** Write `ParticlePortrait.js` with custom vertex/fragment GLSL shaders (luminance-mapped point size, warm monochrome grading, smooth curl-noise displacement, cursor magnetic ripple).
- [ ] **Step 2:** Integrate `ParticlePortrait` into `app/about/page.js` (preserving `settings.profile_pic_url`, `settings.about_text`, `defaultAbout`, and all links). Remove unused legacy 2D `ParticleImage.js` if superseded.
- [ ] **Step 3:** Verify `/about` in `/browser` (portrait likeness, 60fps cursor interaction, fallback behavior, zero console errors).
- [ ] **Step 4:** Commit `/about` upgrade.

---

### Task 6: Inner Pages (`/work`, `/films`, `/photography`, `/writing`, `/notes`, `/not-yet`) & `Navigation`

**Files:**
- Modify: `components/Navigation.js`, `components/Navigation.module.css`
- Create: `components/LighttableModal.js` + `components/LighttableModal.module.css`
- Create: `components/PhotographyGallery.js` (client wrapper for parallax contact sheet + `LighttableModal`)
- Modify: `app/work/page.js` (+ `WorkList.js` client interaction wrapper), `app/films/page.js`, `app/photography/page.js`, `app/writing/page.js`, `app/notes/page.js`, `app/not-yet/page.js`

**Interfaces:**
- Produces: `LighttableModal({ photos, activeIndex, onClose, onNavigate })` with `motion/react` spring zoom, `Esc`/Arrow key support, and accessible focus return.

- [ ] **Step 1:** Upgrade `Navigation.js` with `motion/react` drawer & link stagger.
- [ ] **Step 2:** Implement `LighttableModal.js` and `PhotographyGallery.js` and wire into `app/photography/page.js`.
- [ ] **Step 3:** Add `TactileFrame` hover previews to `/work`, letterbox hover expansion to `/films`, `BrushReveal` / hairline rules to `/writing` & `/notes`, and subtle marginalia focus reveals to `/not-yet`.
- [ ] **Step 4:** Verify all inner pages in `/browser` across `1440×900`, `768×1024`, and `390×844`.
- [ ] **Step 5:** Commit inner pages.

---

### Task 7: Final Automated Verification & Production Build

**Files:**
- Modify: `tests/archive.spec.js` (add tests for Home phrases, `/photography` Lighttable open/close, `/about` canvas/fallback, reduced-motion visibility)

- [ ] **Step 1:** Expand `tests/archive.spec.js` to assert every preserved Home phrase, Lighttable keyboard `Escape`, reduced-motion `opacity: 1` visibility, and zero console/page errors or horizontal overflow across all 3 viewports.
- [ ] **Step 2:** Run `npx playwright test` and `npm run build` — verify both pass cleanly.
- [ ] **Step 3:** Run final `/browser` spot-check and commit.
