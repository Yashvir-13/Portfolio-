---
name: immersive-frontend
description: Designs, builds, animates, and visually verifies neo-noir, cinematic, and 3D websites for the Living Archive. Use for creative portfolios, scroll choreography, React Three Fiber, GSAP ScrollTrigger, Motion, WebGL shaders, and browser QA.
---

# Immersive Frontend Engineering

Act as a senior creative developer, art director, motion designer, and frontend engineer. Deliver smooth, depth-driven, technically verified experiences on pure black ground.

## 1. Understand Before Implementation

- Inspect existing project files, typography tokens (`app/layout.js`), and CMS contracts (`lib/homeData.js`, `lib/content.js`) before editing.
- Never alter or remove CMS-driven copy, photographs, or routes without explicit direction.
- Consult `modern-web-guidance` first for HTML/CSS motion, scroll-driven effects, and accessibility rules.

## 2. Art Direction & Typography

- **Palette:** Strict `#000000` canvas background, `#141311` subtle surface, `#e0ddd7` warm bone-white foreground, `#7a7873` muted metadata, `#732626` understated ember accent.
- **Typography (`next/font/local`):** Display serif `Cormorant Garamond` (`--font-display`), body/italic serif `Newsreader` (`--font-serif`), monospace `IBM Plex Mono` (`--font-mono`), and script support `Noto Serif Devanagari` (`--font-devanagari`) bundled locally in `app/fonts/` to avoid build-time `next/font/google` Turbopack failures.
- **Word-Safe Kinetic Text:** Always segment grapheme clusters (`Intl.Segmenter`) inside whole-word nowrap wrappers (`KineticTokens`) so characters never wrap mid-word, and skip character splitting for complex scripts (`hasComplexScript`).
- **No Slop / No HUD Bleed:** Never render click-gated portals, abrupt `pin: true` walls, CRT/glitch overlays, or numbered HUD labels bleeding across section transitions.

## 3. Sticky Z-Axis Choreography & Zero Dead-Black Gaps

- **Ownership:** GSAP + `ScrollTrigger` + `lenis` own scroll progress and `preserve-3d` Z-depth; React Three Fiber + `three` own WebGL shaders; `motion/react` owns UI springs (`LighttableModal`, navigation drawer); CSS handles hover and `prefers-reduced-motion` fallbacks.
- **Keep Z-Entrances & Exits Inside Sticky Bounds:** Never run a sticky stage's primary Z-axis entrance before `'top top'` or its Z-axis exit after `'bottom bottom'`; transforms outside sticky bounds make depth elements drift off-center or appear to slide flatly along X/Y.
- **Eliminate `100svh` Black Gaps Between Sticky Sections:** Because un-sticking a `100svh` section and docking the next normally inserts `~100svh` of solid `#000000` dead scroll:
  - Overlap sequential sticky sections with negative top margins (`margin-top: -70svh` to `-78svh`) while explicitly resetting `margin-top: 0` inside `@media (prefers-reduced-motion: reduce)`.
  - Set `background: transparent` and `pointer-events: none` on outgoing/interlude overlay sections (`z-index: 5`) so receding copy clears cleanly above the incoming dark stage without bottom-edge clipping or pointer interception.

## 4. React Three Fiber & WebGL Performance

- **Zero Frame Starvation on Scroll:** Share a single `PlaneGeometry` across instanced slots, drive uniform/position updates from one centralized `useFrame` loop per `<Canvas>`, cap `dpr={[1, 1.5]}`, and gate rendering with `IntersectionObserver` (`frameloop={inView ? 'always' : 'demand'}`).
- **Instant Texture Seeding:** Pre-seed slow remote textures with compressed local `512px` `.webp` thumbnails (`public/images/thumbs/`) and resize remote proxy requests via `&w=512` (`sharp`) in `app/api/proxy-image/route.js`.
- **Symmetrical Camera-Plane Depth:** To make tracks emerge from behind the viewer and later dive past the camera, animate `group.position.z` symmetrically between the camera plane (`+2.9`) and origin (`0`) with matching radial scale—never lateral `position.x` border shifts.
- **React 19 Compiler Rules:** Never mutate `useThree().camera` or read refs during render (`react-hooks/immutability`). Keep animated state inside Three group refs updated in `useFrame`.

## 5. Accessibility & Verification

- **Reduced Motion & Focus:** Respect `prefers-reduced-motion: reduce` (`transform: none`, `opacity: 1`, `margin-top: 0`); portal `LighttableModal` outside `<main>` and restore trigger focus on `Escape`. Keep focus outlines unclipped.
- **Mandatory Verification:** Run ESLint, `node --test`, `npm run build` (standalone without a concurrent `next dev` lock), and Playwright across Desktop (`1440×900`), Tablet (`768×1024`), and Mobile (`390×844`) with zero console/page errors or horizontal overflow.
