# Living Archive — Floaty Scrollytelling, Diagonal Projects, Staggered 3D Bridge & R3F Experiment 6 Design Spec

**Date:** 2026-12-12
**Route:** `/` (`app/page.js`, `components/HomeShowcase.js`)
**Palette & Ground:** Pure `#000000` black only; `--foreground: #e0ddd7`, `--muted: #7a7873`, `--accent-red: #732626`.

---

## 1. Core Architectural Shifts & Constraint Alignment

1. **Zero Jarring `pin: true` Locks ("Maximum Floatiness"):**
   - Remove every GSAP `ScrollTrigger` `pin: true` lock from the homepage (`OpeningPortal`, Beat 2 Projects).
   - Use generous unpinned scroll runways paired with smooth **CSS `position: sticky`** frames (inside `overflow-x: clip` ancestors, never `overflow: hidden` on sticky ancestors), continuous GSAP `scrub: 1.15–1.35`, and Lenis smooth wheel momentum (`duration: 1.35`, smooth deceleration).
   - Every section starts entering softly (`opacity`, drift, and spatial translation) *before* reaching viewport center so transitioning from `"If any of this makes sense, let me know."` into Projects and from Projects into Photography feels seamless and buoyant rather than hitting a wall.

2. **Remove Bleeding Sequence HUD Chrome:**
   - Remove floating `"02 / PORTAL SEQUENCE"`, `"01 / 04 · SONUS"`, tick bars, `"03 / SCREENING ROOM"`, `"04 / DARKROOM STILLS"`, and shot-number watermarks that sit near fixed `<Navigation />` (`z-index: 50`) or bleed across imagery.
   - Keep visual storytelling uncluttered: typography sits intentionally centered or flush within each beat's negative space, with the restrained `REEL 01 / 05` telemetry indicator remaining clear at bottom-right.

3. **Pure Section Order & Scroll-Only Serving:**
   - **Order:** `Opening Threshold` → `Projects (DiagonalThumbnails)` → `Staggered 3D Grid Bridge` → `Photography (R3F Experiment 6)` → `Film (2.39:1 ScreeningGate)` → `Writing (IlluminatedVerse)` → `Desk Marginalia (Notes / Not Yet / "that's about it.")`.
   - Zero clicks required anywhere to discover projects, photography, films, or writings; scrolling reveals everything downward and reverses cleanly upward. Optional clicks remain available for deep links (`/work/[slug]`, `/films/[slug]`, `/writing/[slug]`) and `LighttableModal` inspection.

---

## 2. Beat-by-Beat Design

### Beat 1 — Opening Drift (`components/OpeningPortal.js`, `components/OpeningPortal.module.css`)
- **Viewport Runway (`~195vh`, no `pin: true`):** Inner `100svh` CSS `sticky` viewport holds monumental `YASHVIR` centered on `#000000` black (`KineticLine` velocity skew intact).
- **Floaty Scrub (`scrub: 1.2` across runway):** As the user scrolls continuously down, `YASHVIR` softly expands (`scale: 1 -> 2.8`, blur/fade out) without freezing the scrollbar, while the feathered night sky photograph swells gently (`scale: 0.56 -> 1`, darkroom reveal) out of `#000000` and reveals its `INSPECT` trigger once past `0.35` progress (`inert` + `tabIndex={-1}` prior).
- **Opening Statement:** Below the unpinned sticky stage flows `"If any of this makes sense,\nlet me know."` using crimson-to-bone `ScrubType` (`variant="filament"`). As the statement exits upward, the leading edge of Beat 2's tilted collage is already drifting quietly in from pitch black—zero seam shock.

### Beat 2 — Projects Showcase: Scroll-Driven `DiagonalThumbnails` (`components/DiagonalProjectsShowcase.js`, `components/DiagonalProjectsShowcase.module.css`)
- **Codrops Reference Inspiration:** `DiagonalThumbnails` — a `-22.5deg` tilted 2×2 asymmetric photographic collage behind large centered display typography, adapted from arrow-click navigation to **continuous floaty scroll choreography**.
- **Layout:** A tall vertical track (`min-height` proportional to `projects.length`, e.g. ~`320vh–360vh`) with a centered CSS `position: sticky` stage (`height: 100svh; overflow: hidden`) framed cleanly on `#000000`. Zero floating HUD header bar.
- **Per-Project Composition:** For each of the 4 curated projects (`Sonus`, `SIRA` / `Asteria`, `Fathom`, `Multi-Agent LLM`), helper `getProjectCollageTiles(project, idx)` pairs `project.image` with 3 tonal complementary archive stills from `public/images/*` into a 4-panel wrapped flex grid (`rotate(-22.5deg)`, unequal asymmetric panel heights + `1.25rem` gaps, subdued monochrome resting opacity `0.36–0.44` with soft radial `#000000` edge vignette).
- **Continuous Diagonal Slide Choreography (Scroll-Scrubbed, Reversible):**
  - Instead of locking between discrete slides, continuous GSAP `scrub: 1.25` interpolates smoothly across the 4 projects so outgoing tiles drift along 4 perpendicular axes within the `-22.5deg` plane (`[-130%, 0]`, `[0, -130%]`, `[0, 130%]`, `[130%, 0]`) fading smoothly to `0`, while incoming tiles float gently in from opposite perpendicular axes.
  - Centered monumental serif title (`clamp(2.4rem, 9.5vw, 8.2rem)`), restrained single-line category/year subline, and crisp 1–2 line summary + `<Link href="/work/[slug]" data-testid="project-showcase-link">` crossfade smoothly on the focal axis. Only the visible active project layer accepts pointer/focus events (`inert={!isInteractive}`, `tabIndex={isInteractive ? 0 : -1}`; all 4 remain interactive and stacked vertically under `prefers-reduced-motion: reduce`).

### Beat 3 — `Staggered3DGridAnimations` Bridge Transforming Into Beat 4 (`components/StaggeredBridgeGrid.js`, `components/StaggeredBridgeGrid.module.css`)
- **Codrops Reference Inspiration:** `Staggered3DGridAnimations` (`preserve-3d` 2-column emergence -> center-outward arch transition type -> diagonal shear launch).
- **Role in the Flow:** Sits immediately between Projects (Beat 2) and Photography (Beat 4) as a continuous spatial bridge that morphs visually out of the tilted geometry of Projects and pitches into the `+45deg` diagonal corridors of Experiment 6:
  1. **Staggered 3D Darkroom Emergence:** 6 photographs (grouped into opposing left/right staggered columns inside `perspective: 950px`) scrub smoothly from `z: 240`, `rotateX: 62deg`, `rotateZ: ±5deg`, `skewX: ∓16deg`, `yPercent: 75`, and `blur(6px) brightness(0%) contrast(360%)` with synchronized inner `scaleY: 1.45 -> 1` lens breathing (`scrub: 1.1`), unwinding smoothly back on upward exit.
  2. **Monochrome Drifting Band & Arched Bridge Headline:** A delicate horizontal marquee (`LIVING ARCHIVE · LIGHT STUDIES · DARKROOM STILLS ·`) glides smoothly across the black background (`x: 20vw -> -35vw`), leading into center-symmetric staggered characters (`"OBSERVED IN SILENCE"`, arched from center `from: 'center'` matching `HALCYON` in `Staggered3DGridAnimations`).
  3. **Diagonal Morph Handoff (`+45deg` Shear):** The final bridge wrapper smoothly rotates toward `rotateZ(+45deg)` and expands/fades cleanly as scroll carries straight into Beat 4's `#000000` WebGL canvas, creating one unbroken visual gesture from 3D cards into curved diagonal ribbons.

### Beat 4 — Photography: `#000000` Dark-Void `Experiment 6` (`components/PhotographyRibbonsCanvas.js`, `components/PhotographyExperience.js`, `components/PhotographyExperience.module.css`)
- **Dependencies:** Install `three` (`0.187.0`) and `@react-three/fiber` (`^9.8.2`, React `19.2.8` compatible). Dynamically import (`next/dynamic` with `ssr: false`) inside `PhotographyExperience` with a clean semantic static grid fallback whenever `prefers-reduced-motion: reduce` is active or WebGL fails to initialize.
- **Codrops Reference Inspiration:** `R3FExperimentalCarousels / experiment6`.
- **Re-Theming to `#000000` Living Archive & Non-Trapping Scroll:**
  - Runway height `~230vh` holding an inner CSS `sticky` `100svh` viewport. Scrolling passes smoothly into and out of Photography driven directly by vertical Lenis/page scroll position + smoothed velocity (`scrollDelta` / `lenis.velocity`), **never trapping the user in an infinite scroll hijack**.
  - Inside `<Canvas camera={{ position: [0, 0, 3], fov: 50 }} dpr={[1, 2]}>` on solid `#000000` clear color:
    - **Dual `+45deg` Assemblies (`rotation-z={Math.PI / 4}`):** Left diagonal track (`x = -1.25`) and Right diagonal track (`x = +1.25`) separated by clean black negative space.
    - Each assembly renders **1 central main photo strip** (`width: 1.85, height: 1.08`, scrolling at balanced speed) flanked symmetrically on both sides by **2 narrow opposing mini-strips** (`width: 0.30, height: 0.38`, scrolling counter-directionally twice as fast), wrapping smoothly modulo strip length inside `useFrame`.
    - **Custom GLSL ShaderMaterial:**
      - **Vertex shader:** Cosine lateral curve `uCurveStrength * cos(worldY * uCurveFrequency) - uCurveStrength` (gentle `±1.15` on main strips, expressive `±6.8` sweep on flanking mini-strips) plus longitudinal scroll-velocity bow `-sin(uv.x * PI) * uScrollSpeed` damped cleanly in `useFrame`.
      - **Fragment shader:** Aspect-correct `cover` UV crop + subtle archival monochrome luminance grade (`0.88` slight silver-gelatin desaturation contrast polish while keeping photo integrity).
  - **CSS Edge Vignettes:** 4 perimeter `pointer-events: none` black gradient overlays (`from #000000 to transparent`) dissolve all 4 boundaries of the tilted ribbons seamlessly into pitch darkness above, below, and laterally.
  - **Texture Loading Safety (CORS + Existing Remote Rule):** DOM components (`ArchiveMedia`) remain completely untouched (remote URLs bypass `/_next/image`). For WebGL `<Canvas>` textures (`lib/webglTextureUrl.js`), local `/images/*` load directly same-origin; remote `https://...` URLs load via existing same-origin `/api/proxy-image?url=...` with automatic fallback to local `/images/*` textures if any remote fetch errors, ensuring zero WebGL tainted-canvas errors.
  - **Accessible Inspection:** Clicking any visible plane (raycast hit on `<mesh>`) or using the subtle bottom-edge accessible photo trigger strip (`[data-testid="ribbon-photo-triggers"]`) opens existing body-portaled `LighttableModal` (`Escape`, `←`/`→`, focus trap) without cluttering the visual canvas.

### Beat 5 — Film `2.39:1`, Illuminated Verse & Desk Marginalia
- Reuses verified components (`ScreeningGate` `2.39:1` with preserved `ZoomAperture`, `IlluminatedVerse` with Devanagari-safe filament reveal, and `DeskMarginalia` with Notes, Not Yet, clamped `"that's about it."`, and footer links clearing bottom-right `REEL 05 / 05`).
- `ScreeningGate` removes `"03 / SCREENING ROOM"` HUD label creep if near edges or formats as minimal inline metadata strictly below the frame, keeping zero fixed-header collisions.

---

## 3. Architecture & File Boundaries

- **New / Updated Modules:**
  - `lib/diagonalCollage.js`: Pure helpers mapping the 4 curated projects into 4-tile `-22.5deg` collage sets and continuous normalized scroll keyframe windows (unit tested in `node:test`).
  - `lib/webglTextureUrl.js`: Pure WebGL texture URL resolver + fallback palette helper (unit tested in `node:test`).
  - `components/OpeningPortal.js` & `.module.css`: Refactored unpinned CSS-sticky drift runway (`0` GSAP `pin`).
  - `components/DiagonalProjectsShowcase.js` & `.module.css`: Replaces `ProjectPortalTunnel.*` (removes `"02 / PORTAL SEQUENCE"` HUD bleed and `pin: true`).
  - `components/StaggeredBridgeGrid.js` & `.module.css`: Replaces `DarkroomLens3D` / `DarkroomRibbonStrip` usage on `/`, implementing `Staggered3DGridAnimations` 3D grid -> arch type -> `+45deg` morph bridge.
  - `components/PhotographyExperience.js` & `.module.css` + dynamic `components/PhotographyRibbonsCanvas.js`: `#000000` dark-void `Experiment 6` dual diagonal shader canvas + non-WebGL / reduced-motion fallback + Lighttable integration.
  - `components/HomeShowcase.js` & `app/page.module.css`: Wires Beats 1–5 in order (`Opening -> Diagonal Projects -> Staggered 3D Bridge -> Experiment 6 Photography -> ScreeningGate -> IlluminatedVerse -> DeskMarginalia`) with `[data-scroll-ready="true"]`.

- **Pruned Obsolete Files:** Remove `components/ProjectPortalTunnel.js`, `components/ProjectPortalTunnel.module.css`, `lib/portalTimeline.js`, `tests/portal-timeline.test.mjs`, and unused homepage-only `DarkroomRibbonStrip.*` once replaced and verified unused elsewhere.

---

## 4. Verification Plan

1. **Unit Tests (`node --test`):** Validate `lib/diagonalCollage.js`, `lib/webglTextureUrl.js`, `lib/homeData.js`, and `lib/textSegmentation.js`.
2. **Playwright E2E (`desktop` `1440×900`, `tablet` `768×1024`, `mobile` `390×844`):**
   - Solid `#000000` background, zero horizontal overflow (`scrollWidth <= innerWidth`), zero `"02 / PORTAL SEQUENCE"` bleed, zero `pin-spacer` brick-wall freezes.
   - Smooth forward & reverse scroll transitions across Opening → Diagonal Projects (all 4 project links active sequentially on scroll and reachable under `prefers-reduced-motion: reduce`) → Staggered 3D Bridge → Experiment 6 Photography canvas/fallback → `ScreeningGate` (`ZoomAperture` preserved) → `IlluminatedVerse` → Footer (`"that's about it."` full opacity + Lighttable modal portal/focus trap).
3. **Production Build & Live Browser Visual QA:** Clean `npm run build` (`0` errors) + live `/browser` visual screenshot inspection across all 3 viewports confirming floaty transitions, diagonal collage aesthetics, staggered 3D -> Experiment 6 shader morph, and zero console/network errors.
