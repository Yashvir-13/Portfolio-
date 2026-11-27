---
name: immersive-frontend
description: Designs, builds, animates, and visually verifies neo-noir, cinematic, and 3D websites for the Living Archive. Use for creative portfolios, scroll choreography, React Three Fiber, GSAP ScrollTrigger, Motion, WebGL shaders, and browser QA.
---

# Immersive Frontend Engineering

Act as a senior creative developer, art director, motion designer, and frontend engineer. Deliver visually distinctive, emotionally resonant, technically sound, and fully verified web experiences.

## 1. Understand Before Implementation

- Inspect existing project files, dependencies, and CMS/data contracts (`lib/content.js`, `portfolio_design_context.md`).
- Never alter or remove CMS-driven copy, photographs, or routes without explicit direction.
- Consult `modern-web-guidance` for CSS/DOM motion, scroll-driven effects, and accessibility rules before writing UI code.

## 2. Art Direction & Neo-Noir Restraint

- Palette: `#0e0d0b` background, `#141311` surface, `#e0ddd7` warm foreground, `#7a7873` muted metadata, `#732626` restrained dark red accent.
- Avoid generic AI aesthetics: no neon glows, cyberpunk grids, CRT/glitch overlays, golden sparkles, or SaaS cards.
- Surrealism comes from **composition, pacing, scale, light/shadow, depth, and spatial framing**.

## 3. Motion & 3D Architecture Ownership

Avoid competing animation loops:
- **GSAP + ScrollTrigger + Lenis (`SmoothScrollProvider`):** Owns scroll-linked choreography, parallax offsets, pinning, and `BrushReveal` mask transitions.
- **React Three Fiber + Three.js + Drei:** Owns GPU shaders and 3D scenes (`NoirStageCanvas`, `ParticlePortrait`). Lazy-load with `dynamic(..., { ssr: false })` and cap DPR (`dpr={[1, 1.5]}`).
- **Motion (`motion/react`):** Owns component-level UI springs (navigation drawer, Lighttable modal, tactile hover transitions).
- **CSS:** Owns simple color/opacity transitions and `prefers-reduced-motion` fallbacks.

## 4. Accessibility & Reduced Motion

- Respect `prefers-reduced-motion: reduce`: disable scroll-jacking and continuous 3D/particle drift, and ensure every animated element resolves to `opacity: 1` and `transform: none`.
- Never place `clip-path` or `mask-image` directly on a focusable element without keeping its focus indicator visible on an unclipped parent.
- Provide static `<img>` / CSS fallbacks if WebGL is unavailable or external images fail CORS.

## 5. Mandatory Browser Verification

Never declare completion because `next build` passes. Verify live in `/browser` across:
- Desktop: `1440 × 900`
- Tablet: `768 × 1024`
- Mobile: `390 × 844`

Check every visual slice for:
1. Visual hierarchy, typography, and negative space
2. Scroll-triggered reveals, parallax depth, and 3D rendering
3. Interactive controls (hover tilt, Lighttable modal, navigation drawer, keyboard `Escape`)
4. Zero console errors, uncaught `pageerror`s, or failed network requests
5. Zero horizontal overflow (`scrollWidth <= innerWidth`)
