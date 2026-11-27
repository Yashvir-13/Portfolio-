# Living Archive — Immersive Neo-Noir Redesign Spec

**Date:** 2026-11-27  
**Project:** Yashvir Singh — Living Archive (`d:\Projects\Portfolio`)  
**Stack:** Next.js 16.3.4, React 19.2.8, Neon Serverless Postgres (`lib/content.js`), CSS Modules  

---

## 1. Creative Direction & Non-Negotiable Constraints

### Tone & Aesthetic
- **Soul:** Radiohead-esque, neo-noir, dreamy, surreal, cinematic, yet honest (*"If any of this makes sense, let me know."*, *"Anyway, here we are."*, *"that's about it."*).
- **Palette:** Warm darkroom monochrome (`#0e0d0b` background, `#141311` surface, `#e0ddd7` warm off-white text, `#7a7873` muted metadata, `#732626` restrained dark red accent).
- **Anti-Patterns:** No neon, no cyberpunk, no glitch/CRT/VHS overlays, no floating golden dust, no generic SaaS cards. Surrealism comes from **scale, pacing, light/shadow, depth, and spatial framing**.

### Hard Constraints
1. **Zero CMS Content Changes:** All Neon Postgres queries (`getPublishedContent`, `getPublishedContentMultiType`, `getSettings`), `/control` CMS routes, and existing copy/photographs remain intact.
2. **Preserve Every Home Phrase & Photograph:** Every existing shot (`SHOT 01` through `SHOT 10` + `FOOTER`), fallback item, and signature phrase on `/` is preserved.
3. **Performance & Accessibility:** Heavy 3D canvases are lazy-loaded (`dynamic(..., { ssr: false })`), respect `prefers-reduced-motion: reduce`, and provide clean static fallbacks on WebGL-unavailable or mobile low-power contexts.

---

## 2. Phase 0 — Engineering Workflow, Skills & Toolchain

Before modifying application UI:
1. **Custom Workspace Skill:** Create `.agents/skills/immersive-frontend/SKILL.md` codifying art direction, GSAP/Motion/R3F conventions, performance discipline, and mandatory `/browser` visual verification.
2. **React Best Practices:** Install `vercel-labs/agent-skills` (`--skill react-best-practices`) alongside the already-installed `modern-web-guidance` skill.
3. **Frontend Dependencies:**
   - `three`, `@react-three/fiber` (`^9` for React 19 compatibility), `@react-three/drei`
   - `gsap` (with `ScrollTrigger` registered once in a client provider)
   - `lenis` (smooth inertial scroll synced to `gsap.ticker`)
   - `motion` (component-level UI springs, drawer, hover states, Lighttable modal)
4. **Testing & Visual QA:**
   - Install `@playwright/test` (`npx playwright install chromium`) for deterministic route, console-error, and viewport-overflow checks.
   - Use Antigravity `/browser` after **every visual slice** across Desktop (`1440×900`), Tablet (`768×1024`), and Mobile (`390×844`).

---

## 3. Global Architecture & Shared Systems

### 3.1 Smooth Scroll & Animation Ownership
To prevent competing animation loops:
- **GSAP + ScrollTrigger + Lenis (`SmoothScrollProvider`):** Owns all scroll-linked choreography, pinning, parallax, and brush-mask reveals. `lenis.on('scroll', ScrollTrigger.update)` and `gsap.ticker.add((time) => lenis.raf(time * 1000))` keep scroll and triggers frame-locked.
- **Motion (`motion/react`):** Owns component-level UI transitions (navigation drawer, tactile hover states, Lighttable modal springs).
- **CSS:** Owns simple color/opacity transitions and `prefers-reduced-motion` overrides.

### 3.2 Persistent 3D Neo-Noir Stage (`NoirStageCanvas`)
- Fixed, full-viewport background `<Canvas>` (`pointer-events: none`, `z-index: 0`, `dpr={[1, 1.5]}`).
- **Opening Room Sculpture (Shot 01):** A surreal, studio-lit darkroom centerpiece—an obsidian/brushed-bronze architectural monolith paired with a suspended optical glass prism/lens catching a warm tungsten rim light (`#e0ddd7` key, `#732626` subtle rim) and a soft volumetric projector cone.
- **Scroll & Cursor Choreography:** Subtle cursor-driven parallax tilt on the centerpiece; as the user scrolls past Shot 01, the camera pulls back and the centerpiece rotates/dims smoothly into the `#0e0d0b` void so it never competes with Shot 02–10 photography.
- **Atmospheric Depth:** Sparse, restrained darkroom motes in 3D space (warm off-white, very low opacity) that shift focal depth subtly per section.

### 3.3 Selective Ink-Brush Scroll Reveal (`BrushReveal`)
- Applied **only** to intimate, honest serif phrases: `"If any of this makes sense, let me know."`, `"Anyway, here we are."`, `"that's about it."`, and `/writing` excerpts.
- **Mechanism:** Keeps `--font-serif` (no cursive font swap). Uses a feathered directional CSS `mask-image` gradient + subtle blur-to-sharp settle scrubbed/triggered by GSAP `ScrollTrigger` (`once: true` or gentle scrub), mimicking ink soaking into paper or light exposing film.
- `YASHVIR` (Shot 01), Courier monospace metadata, and long body paragraphs remain crisp and immediately legible.

---

## 4. Page-by-Page Specification

### 4.1 Home (`/`) — Preserving Shots 01–10 + Footer
- **Shot 01 — Opening Room (`YASHVIR`):** Monumental serif `YASHVIR` layered over the 3D Noir Stage centerpiece. On scroll, `YASHVIR` subtly scales/tracks outward while the 3D monolith recedes.
- **Shot 02 — Huge Photograph (`photo0Image` + `02:17 AM / UNKNOWN / 2026`):** Scroll-scrubbed darkroom exposure reveal (subtle scale `1.06 → 1.0`, contrast/brightness settle) inside a cursor-reactive tilt frame (`TactileFrame`); timestamp ticks/settles in monospace.
- **Shot 03 — Statement (`"If any of this makes sense, let me know."`):** Generous negative space with `BrushReveal` line-by-line settle.
- **Shot 04 — Selected Work (`activeProject`):** Asymmetric editorial staging; `TactileFrame` with subtle cursor specular sheen + parallax offset between the project visual and `{activeProject.title}`.
- **Shot 05 — Interruption (`"Anyway, here we are."`):** Sharp arthouse rhythmic cut—`BrushReveal` snapping cleanly into stillness.
- **Shot 06 — Cinema (`activeFilm`):** Widescreen `2.39:1` letterbox projection frame whose top/bottom mattes breathe open on scroll, revealing the film still/video and `FILM / {duration} / {year}` overlay.
- **Shot 07 — Writing (`activePoem`):** Warm low-key radial spotlight behind the serif excerpt + `BrushReveal`.
- **Shot 08 — Photography (`photo1` & `photo2`):** Dual-speed parallax contact sheet (`photoLeft` and `photoRight` drift at distinct `y` rates on scroll) with tactile hover tilt.
- **Shot 09 — Notes (`activeNotes`):** Staggered `1px` hairline rules drawing across on scroll + quiet hover shift.
- **Shot 10 — Not Yet (`activeNotYet`) & Footer (`"that's about it."`):** Marginalia stagger; `"that's about it."` settles with `BrushReveal` as the 3D stage's tungsten rim light dims to `#0e0d0b`.

### 4.2 About (`/about`) — GPU Silver-Halide Particle Portrait
- **Portrait (`ParticlePortrait`):** Replaces the old 2D canvas approach with an **R3F/Three.js GPU `Points` shader** (25k–40k sub-pixel points).
  - Graded strictly in warm silver-halide monochrome (`#e0ddd7` highlights, `#7a7873` midtones, `#0e0d0b` shadows—no RGB blobs or golden sparkles).
  - Smooth curl-noise breathing + gentle cursor magnetic ripple that parts and settles particles without losing facial likeness.
  - Static `<img>` fallback for `prefers-reduced-motion` or WebGL failure.
- **Biography & Links:** Clean, immediately readable serif/sans copy with gentle stagger and Motion hover states on CV/Email/GitHub/LinkedIn.

### 4.3 Work (`/work`)
- Catalogued artifact rows with scroll-triggered hairline draw-ins, status pills, and a cursor-reactive floating/tilted preview frame (`TactileFrame`) on hover.

### 4.4 Films (`/films`)
- Widescreen reel cards with `2.39:1` letterbox hover expansion and subtle projector-beam focus on the active film.

### 4.5 Photography (`/photography`)
- Parallax darkroom contact-sheet gallery (`massive` vs `standard` asymmetric frames) + click-to-inspect **Darkroom Lighttable Modal** (powered by `motion/react` with keyboard `Esc` / arrow navigation and accessible focus trap) for viewing existing CMS photos at full scale.

### 4.6 Writing (`/writing`) & Notes (`/notes`)
- Unhurried typographic cadence, scroll-triggered hairline dividers, and `BrushReveal` on featured excerpts.

### 4.7 Not Yet (`/not-yet`)
- Unfinished-archive marginalia aesthetic with subtle scroll/hover focus reveals on concept descriptions.

---

## 5. Staged Delivery & Verification Plan

1. **Stage 0:** Skills (`immersive-frontend`, `react-best-practices`), dependencies (`three`, `@react-three/fiber`, `@react-three/drei`, `gsap`, `lenis`, `motion`, `@playwright/test`).
2. **Stage 1 (Visual Slice Gate):** `SmoothScrollProvider` + `NoirStageCanvas` + `BrushReveal` + Home Shots 01–03. **Verify in `/browser` (1440×900, 768×1024, 390×844) before proceeding.**
3. **Stage 2:** Complete Home Shots 04–10 + Footer. Verify in `/browser`.
4. **Stage 3:** `/about` GPU `ParticlePortrait` + `/photography` Lighttable + `/work`, `/films`, `/writing`, `/notes`, `/not-yet`. Verify in `/browser`.
5. **Stage 4:** Playwright E2E suite (routes, zero console/page errors, zero horizontal overflow, reduced-motion fallback) + `npm run build` + final `/browser` sign-off.
