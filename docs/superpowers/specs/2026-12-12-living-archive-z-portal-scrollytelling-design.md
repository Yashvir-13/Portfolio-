# Living Archive — Scroll-Only Z-Portal & Kinetic Scrollytelling Spec

**Date:** 2026-12-12  
**Project:** Yashvir Singh — Living Archive (`d:\Projects\Portfolio`)  
**Stack:** Next.js `16.3.4`, React `19.2.8`, `gsap` (`^3.15.1` + `ScrollTrigger`), `motion` (`motion/react` `^14.14.0`), `lenis` (`^1.3.29`), Neon Serverless Postgres (`lib/content.js`)  
**Target Route:** `/` (Home) + shared motion primitives (`ScrubType`, `DecodeText`, `LighttableModal`)

---

## 1. Core Creative Intent & Non-Negotiable Rules

1. **100% Scroll-Only Discovery (Zero Required Clicks):** Every single project, film, poem, photograph, note, and unfinished fragment on `/` reveals itself purely through scrolling down (and plays in exact reverse when scrolling up). Optional links (`/work/[slug]`, `/films/[slug]`, `/writing/[slug]`, `/photography`, `/notes/[slug]`) and optional Lighttable inspection remain available, never gated behind tabs, accordions, or `[GATHER / SCATTER]` toggles.
2. **Solid `#000000` Black Only:** Preserve `--background: #000000`, `#0a0a09` inner surfaces, `#1c1c1a` hairlines, `#e0ddd7` warm bone foreground, `#7a7873` muted metadata, and `#732626` restrained crimson filament accent.
3. **"Doctor Strange" Nested Z-Axis Portal for Projects (`01–04`):** Inspired by concentric camera-zoom cinema and live Codrops 3D scrollytelling demos (`Staggered3DGridAnimations`, `ScrollTextMotion`, `TextCharacterAnimations`), all 4 curated projects (*Sonus*, *Fathom*, *Asteria* / *SIRA*, *Emergent Shifts in Multi-Agent LLM Systems*) sit concentrically nested inside one another along the Z-axis. Scrolling down zooms through Project 1 straight into Project 2 waiting inside its core, then through 2 into 3, then 3 into 4 — and scrolling up reverses the entire tunnel cleanly.
4. **Unmistakable Kinetic Typography & Filament Write-Ins:** Replace subtle low-contrast text fades with dramatic, word-safe **tungsten filament write-ins** (`#732626` -> `#e0ddd7`, `blur(5px) -> 0`, `yPercent: 38 -> 0`, `opacity: 0.1 -> 1`) scrubbed across visible center viewport ranges (`top 88% -> center 48%`) so every character visibly ignites while scrolling down and dissolves in reverse when scrolling up.
5. **Existing Frameworks Only:** Use `gsap` + `ScrollTrigger`, `motion/react` (`MotionConfig reducedMotion="user"`), `lenis`, and `ArchiveMedia` (`next/image` for `/images/*`, direct `<img>` for Neon CDN URLs). Keep `lib/content.js` / DB schema untouched.

---

## 2. Five-Beat Scroll Choreography (`data-shot="1"` to `"5"`)

### Beat 1 (`data-shot="1"`) — `OpeningPortal` (`YASHVIR` Fly-Through -> Night Sky -> Statement)
- **Desktop & Responsive Pinned Portal (`100svh`, `gsap.timeline` with `ScrollTrigger` `pin: true, scrub: 0.9`):**
  - Starts on pitch `#000000` with monumental `YASHVIR` (`KineticLine` + filament presence) and `02:17 AM / SCROLL TO ENTER`.
  - Scrolling down zooms `YASHVIR` forward past the camera (`scale: 1 -> 4.2`, `opacity: 1 -> 0`, `filter: blur(0px -> 8px)`) while **Photo #1 (*The sky always looks heavier at night*, LCP `fetchPriority="high"`)** materializes directly out of the central void (`scale: 0.45 -> 1.0`, `brightness(0%) contrast(380%) blur(6px) -> 100%`, radial CSS `mask-image` feathered into `#000000`), paired with `02:17 AM / [location] / 2026`.
  - Scrolling up reverses seamlessly back to `YASHVIR`.
- **Opening Statement:** *"If any of this makes sense,\nlet me know."* writes in character-by-character via upgraded `ScrubType` (`filament` mode).

### Beat 2 (`data-shot="2"`) — `ProjectPortalTunnel` (Concentric Doctor-Strange Z-Portal for `01–04`)
- **Pinned Full-Viewport 3D Stage (`height: 100svh; perspective: 1400px; overflow: hidden`):**
  - One continuous GSAP `ScrollTrigger` timeline (`pin: true, scrub: 1.0, end: '+=3800'`) animates all 4 concentrically centered project portals (`z-index` layered so only the active focal portal holds `pointer-events: auto` while others stay `pointer-events: none`).
  - **Concentric Geometry:**
    - Active project (`idx`) sits at `scale: 1, rotateZ: 0deg, opacity: 1, filter: blur(0px) brightness(100%)`. Inside the center of its portal window glows the next project (`idx + 1`) already visible at `scale: 0.14, opacity: 0.42, filter: blur(4px) brightness(40%)`.
    - As scroll advances from `idx` to `idx + 1`:
      - Project `idx` accelerates toward and past the camera (`scale: 1 -> 5.2`, `rotateZ: 0 -> ±3.5deg`, fading cleanly to `opacity: 0` past `scale: 2.2` with edge blur), parting open around the viewer.
      - Project `idx + 1` zooms from `scale: 0.14 -> 1.0`, counter-rotating (`∓3.5deg -> 0deg`) and sharpening into focus (`blur(4px) brightness(40%) -> blur(0px) brightness(100%)`), while its title, category/year, and excerpt scrub cleanly into full brightness (`opacity: 0 -> 1, y: 18 -> 0`) and `idx + 2` begins glowing inside its center.
      - After Project `04` (`Emergent Shifts in Multi-Agent LLM Systems`), the final leg zooms through `04` (`scale: 1 -> 3.6`, `opacity: 1 -> 0`) straight out into Beat 3.
  - **Scroll-Only Breadcrumb HUD:** Subtle top-right/bottom-left live depth indicator (`PORTAL 01 / 04 · SONUS` + 4 hairline tick bars) synced to timeline progress.
  - **Mobile (`<= 768px`) & `prefers-reduced-motion: reduce`:** On `reducedMotion`, unpins and stacks all 4 project portals visibly at `opacity: 1; scale: 1`. On touch mobile (`<= 768px`), keeps the concentric Z-portal active (responsive portal sizing `width: 88vw` inside `100svh; overflow: hidden`) so mobile visitors experience the exact Doctor-Strange fly-through without horizontal overflow.

### Beat 3 (`data-shot="3"`) — `DarkroomRibbon` & `ScreeningGate`
- **Scattered 3D Staggered Memories (`Photos #2 & #3` + *"Anyway, here we are."*):**
  - Inspired by `Staggered3DGridAnimations`, *"Anyway, here we are."* ignites via `ScrubType` flanked asymmetrically by **Photo #2** (*A tree from bottom angle*) and **Photo #3** (*Something only rain knows*) wrapped in `DarkroomLens3D`.
  - Each `DarkroomLens3D` frame scrubs symmetrically through **entry → center focus → exit** (`rotateX(-36deg -> 0deg -> 16deg)`, `translateZ(200px -> 0px -> -60px)`, `skewX(±6deg -> 0deg -> ∓4deg)`, `filter: blur(5px) brightness(0%) contrast(380%) -> blur(0px) brightness(100%) contrast(100%)`), while the inner `<ArchiveMedia>` scrubs liquid vertical un-compression (`scaleY(1.42 -> 1 -> 1.12)`). 100% reversible on scroll up; optional click opens `LighttableModal`.
- **Cinema Screening Gate (`Where Nothing Happens`):**
  - Emerges via `DarkroomLens3D` into a `2.39:1` widescreen theater aperture (`ZoomAperture mode="dolly-in"` preserved) with scroll-driven letterbox mattes breathing open (`scaleY: 1.15 -> 0.55`) and title/metadata scrubbing in beneath (`Link` to `/films/[slug]`).

### Beat 4 (`data-shot="4"`) — `KineticVerse` & Scattered Staggered Depth Ribbon (`Photos #4–#6`)
- **Kinetic Manuscript (`featuredWritings`, zero clickable tabs):**
  - Renders the primary poem (*An Old Man* — *"I saw an old man. I saw him weep."*) in oversized centered serif with line-by-line `ScrubType` tungsten filament write-ins (`top 88% -> center 48%`). Additional returned writings (up to 2) flow quietly underneath with generous `#000000` pacing and direct `/writing/[slug]` links—served completely on scroll.
- **2-Column Staggered Darkroom Photostrip (`Photos #4, #5, #6`):**
  - Displays `featuredPhotos.slice(3, 6)` as an asymmetrical 2-column staggered darkroom ribbon (`16/10`, `3/4`, `4/5` frames) powered by `DarkroomLens3D` (opposing horizontal skews and liquid lens stretch emerging out of pitch black on scroll, reversing smoothly on scroll up), closing with a subtle `ALL PHOTOGRAPHS →` link to `/photography`.

### Beat 5 (`data-shot="5"`) — `DeskMarginalia` & Closing Footer
- Compact 2-column nocturnal desk for *Notes* (`STARK COLD WORLD`, `I WISH`) and *Not Yet* (`THE ELEME(N)TAL`, `UNTITLED FILM IDEA`) using word-safe `ScrubType` filament write-ins + `DecodeText` on tags, closing with *"that's about it."* and the complete 10-link footer (`Work`, `Films`, `Writing`, `Photography`, `Notes`, `Not Yet`, `About`, `GitHub`, `LinkedIn`, `Contact`) padded `6.75rem` clear above `REEL 05 / 05`.

---

## 3. Accessibility, Portal & Reduced Motion Rules

- **`LighttableModal` Portal (`createPortal`):** Render `LighttableModal`'s fixed overlay into `document.body` (when mounted) at `z-index: 200` so `<main>`'s `z-index: 1` stacking context never places fixed `<Navigation />` above the modal header.
- **Focus Safety (`Modern Web Guidance`):** Never place `mask-image` or `clip-path` directly on focusable `<button>` or `<a>` elements; attach high-contrast `:focus-visible` outlines on unclipped parent buttons/links.
- **Reduced Motion:** Under `prefers-reduced-motion: reduce`, `<MotionConfig reducedMotion="user">`, GSAP `ScrollTrigger` checks, and CSS media queries disable pinning, Z-zoom fly-throughs, 3D skew/rotations, and blur filters so every beat renders immediately legible at `opacity: 1; transform: none`.
