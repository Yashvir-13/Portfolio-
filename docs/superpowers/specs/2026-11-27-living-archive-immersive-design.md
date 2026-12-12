# Living Archive — Pure 2.5D Editorial Cinema Redesign Spec

**Date:** 2026-11-27  
**Project:** Yashvir Singh — Living Archive (`d:\Projects\Portfolio`)  
**Stack:** Next.js 16.3.4, React 19.2.8, Neon Serverless Postgres (`lib/content.js`), CSS Modules  

---

## 1. Creative Direction & Non-Negotiable Constraints

### Tone & Aesthetic
- **Soul:** Radiohead-esque, neo-noir, dreamy, surreal, cinematic, yet honest (*"If any of this makes sense, let me know."*, *"Anyway, here we are."*, *"that's about it."*).
- **Palette:** Warm darkroom monochrome (`#0e0d0b` background, `#141311` surface, `#e0ddd7` warm off-white text, `#7a7873` muted metadata, `#732626` restrained dark red accent).
- **Anti-Patterns:** Zero procedural 3D objects/meshes, zero WebGL canvases, no neon, no cyberpunk, no glitch/CRT/VHS overlays, no generic SaaS cards. Surrealism comes from **3-plane 2.5D parallax, real photography backdrops, scale, pacing, light/shadow, and typography choreography**.

### Hard Constraints
1. **Zero CMS Content Changes:** All Neon Postgres queries (`getPublishedContent`, `getPublishedContentMultiType`, `getSettings`), `/control` CMS routes, and existing copy/photographs remain intact.
2. **Preserve Every Home Phrase & Photograph:** Every existing shot (`SHOT 01` through `SHOT 10` + `FOOTER`), fallback item, and signature phrase on `/` is preserved.
3. **Reduced Motion & Accessibility:** All scroll-scrubbed animations, pointer parallax, and character decodes respect `prefers-reduced-motion: reduce` and guarantee `opacity: 1` final legibility.

---

## 2. Phase 0 — Engineering Workflow, Skills & Toolchain

1. **Skills:** `.agents/skills/immersive-frontend/SKILL.md`, `vercel-react-best-practices`, `modern-web-guidance`.
2. **Frontend Dependencies:** `gsap` (+ `ScrollTrigger`), `lenis`, `motion` (`motion/react`), `@playwright/test`. (Zero `three` / `@react-three/*` runtime dependencies.)
3. **Browser Verification:** Playwright E2E + Antigravity `/browser` visual QA across Desktop (`1440×900`), Tablet (`768×1024`), and Mobile (`390×844`).

---

## 3. Global Architecture & 2.5D Motion Primitives

### 3.1 Smooth Scroll & Animation Ownership
- **GSAP + ScrollTrigger + Lenis (`SmoothScrollProvider`):** Owns scroll-linked choreography, `SpotlightText` scrubbing, parallax offsets, and `BrushReveal`.
- **GSAP `quickTo` + CSS Custom Properties (`TactileFrame` & `AmbientBackdrop`):** Owns 60fps pointer-driven 2.5D camera-pan shifts and subtle 3D perspective tilt on `(pointer: fine)` devices without React re-renders.
- **Motion (`motion/react`):** Owns component-level springs (`Navigation` drawer, `LighttableModal`, route entry transitions).

### 3.2 Shared Primitives
- **`AmbientBackdrop`:** Fixed, non-blocking (`pointer-events: none`) full-bleed background plate (`Plane 1`) rendering a softly blurred, heavily dimmed (`~12–20%` opacity), warm darkroom projection of the active section's or hovered row's photography/film still, panning subtly opposite the cursor (`±14px`, `scale(1.08)`) and fading cleanly to `#0e0d0b` at the footer.
- **`TactileFrame`:** `Plane 2` image wrapper combining subtle 3D tilt (`2–4°`), pointer-driven translation (`±12–18px` depth pan on hover), and a warm darkroom specular sheen.
- **`SpotlightText`:** Splits text into word spans sitting at `0.15` baseline opacity and scrubs them sequentially to `1.0` via GSAP `ScrollTrigger` (like a darkroom safelight scanning paper).
- **`BrushReveal`:** Feathered directional `mask-image` + opacity settle for intimate serif interruptions.
- **`DecodeText`:** Restrained monospace character-decode settle on timestamps and `/not-yet` tags.

---

## 4. Page-by-Page Specification

### 4.1 Home (`/`) — Preserving Shots 01–10 + Footer
- **Shot 01 — Opening Room (`YASHVIR`):** Monumental serif `YASHVIR` (`Plane 3`) over a dimly exposed, soft-vignetted opening plate of `photo0Image` (`Plane 1`, `~18%` opacity) and quiet `#181714` shot numeral `01`, plus `DecodeText` `02:17 AM / ENTER ARCHIVE`. Pointer movement pans the background plate and counter-drifts `YASHVIR`.
- **Shot 02 — Huge Photograph (`photo0Image` + `02:17 AM / UNKNOWN / 2026`):** Framed cleanly (`right: 4vw; width: 76vw; height: 86vh`) in `TactileFrame` with darkroom developer exposure scrub + `DecodeText` vertical metadata.
- **Shot 03 — Statement (`"If any of this makes sense, let me know."`):** Balanced 2-line serif with `SpotlightText` word-by-word darkroom illumination.
- **Shot 04 — Selected Work (`activeProject`):** Asymmetric `TactileFrame` (`Plane 2`) + parallax title (`Plane 3`) + `VIEW ARTIFACT →` baseline reveal.
- **Shot 05 — Interruption (`"Anyway, here we are."`):** Sharp arthouse rhythmic cut via `BrushReveal`.
- **Shot 06 — Cinema (`activeFilm`):** Widescreen `2.39:1` letterbox mattes breathing open on scroll + subtle dark projector vignette.
- **Shot 07 — Writing (`activePoem`):** Warm low-key radial spotlight + `SpotlightText` word-by-word reveal.
- **Shot 08 — Photography (`photo1` & `photo2`):** Dual-speed counter-parallax contact sheet inside `TactileFrame`.
- **Shot 09 — Notes (`activeNotes`):** `1px` hairline dividers drawing across (`scaleX: 0 → 1`) + sibling-dimming hover focus.
- **Shot 10 — Not Yet (`activeNotYet`) & Footer (`"that's about it."`):** Marginalia stagger with `DecodeText` tags; `"that's about it."` closes with `BrushReveal` as `AmbientBackdrop` dims to `#0e0d0b`.

### 4.2 About (`/about`) — Contact-Print Interactive Bio (`thibaud.film/about/` style)
- Preserves `settings.profile_pic_url`, `settings.about_text` / `defaultAbout`, and all links.
- Real portrait framed cleanly inside `TactileFrame` (`Plane 2`) with scroll/pointer parallax (no WebGL/2D particle canvas).
- Hoverable italic-serif keywords inside the bio (e.g., *computer science*, *camera*, *film*, *2 AM*) gently dim surrounding prose and pop 1–2 slightly tilted (`-6deg` / `+7deg`) darkroom contact prints from archive photography beside the text.

### 4.3 Work (`/work`) & Films (`/films`) — `thibaud.film` Row Focus + Dimmed Backdrop
- `1px` hairline dividers draw left-to-right on scroll.
- Hovering any artifact or film illuminates that row (`100%`), dims siblings (`~35%`), and fades its still into the dimmed full-bleed `AmbientBackdrop` (`~16%` luminance).

### 4.4 Photography (`/photography`)
- Parallax darkroom contact-sheet gallery (`massive` vs `standard` asymmetric frames) + click-to-inspect **Darkroom Lighttable Modal** (`motion/react` spring zoom, `Esc` / Arrow navigation, accessible focus return).

### 4.5 Writing (`/writing`), Notes (`/notes`) & Not Yet (`/not-yet`)
- `1px` hairline indexes, `SpotlightText` on featured excerpts, sibling-dimming hover, and `DecodeText` on `/not-yet` experimental tags.
