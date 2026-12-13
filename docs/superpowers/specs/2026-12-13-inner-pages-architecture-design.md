# Inner Pages Architecture (`/work`, `/writing`, `/photography`, `/notes`, `/not-yet`, `/about`) — Design Specification

**Date:** 2026-12-13  
**Project:** Yashvir Singh — Living Archive (`d:\Projects\Portfolio`)  
**Stack:** Next.js 16.3.4 (App Router), React 19, Neon Postgres (`unstable_cache` + explicit column projections), GSAP + `ScrollTrigger`, `motion/react`, CSS Modules

---

## 1. Creative & Technical Invariants
1. **Palette & Type:** Strict `#000000` background, `#0a0a09` surface, `#e0ddd7` bone-white text, `#7a7873` muted metadata, `#732626` ember accent; local `Cormorant Garamond` (`--font-display`), `Newsreader` (`--font-serif`), `IBM Plex Mono` (`--font-mono`), `Noto Serif Devanagari` (`--font-devanagari`).
2. **Egress Discipline:** All DB reads flow through `lib/content.js` cached queries; all remote Neon Storage images route through `optimizeMediaUrl` (`/api/proxy-image`).
3. **Reduced Motion & Mobile:** Respect `@media (prefers-reduced-motion: reduce)` (`opacity: 1`, `transform: none`, `filter: none`, zero auto-running physics loops) and keep `scrollWidth <= innerWidth` across `1440×900`, `768×1024`, and `390×844`.
4. **Preserve Required Contracts (`tests/inner-pages.spec.js`):**
   - `/photography`: `[data-hydrated="true"]`, `[data-testid="photo-trigger"]`, portaled `LighttableModal` (`Escape`, `NEXT` focus retention, Tab focus trap).
   - `/work`: `[data-testid="kinetic-line"]`, `[data-testid="work-row"]`, zero `[data-testid="ambient-backdrop"]`.
   - `/about`: `[data-testid="bio-glyph-portrait"]`, `[data-testid="about-keyword"]`, accessible static/pause controls, and readable HTML bio text untouched.

---

## 2. Page-by-Page Design

### 2.1 `/photography` (`app/photography/page.js` + `components/PhotographyGallery.js`) — *Codrops Staggered 3D Grid Animations*
- **Two Modes via Quiet Toggle (`[3D STREAM / CONTACT GRID]`):**
  - **3D Stream (default):** Staggered 2-column desktop asymmetry (`left` vs `right` cadence) where each frame (`TactileFrame` + `ZoomAperture` + `ArchiveMedia`) scrubs smoothly through `rotateX` depth pitch (`-28° → 0° → +14°`) with inner vertical `scaleY(1.42 → 1)` stretch-and-settle and subtle darkroom frame stamps (`FRAME 01 · LOCATION · YEAR`).
  - **Contact Grid:** Multi-column darkroom contact sheet (`4` columns desktop, `2` tablet/mobile) framed by a radial center-spotlight vignette that gently dims outer tiles while keeping clicked inspection in `LighttableModal` identical.

### 2.2 `/work` (`app/work/page.js` + `components/WorkArchive.js`) — *Hemispherical Stacks*
- **Filter Bar:** Minimal mono category/lifecycle pills (`ALL`, `AI / RESEARCH`, `SYSTEMS`, `ACTIVE`) with counts.
- **Depth-of-Field Ledger + Sticky Dossier (`>= 1024px`, single-column below):**
  - **Left Ledger:** Lists every `[data-testid="work-row"]` project link. The active/hovered/focused row sits crisp (`opacity: 1`, `scale: 1`, `--accent-red` marker), while surrounding rows attenuate smoothly in depth (`opacity` + slight scale drop by distance from `activeIdx`).
  - **Right Sticky Dossier:** Displays the active project's visual (`ArchiveMedia` via `optimizeMediaUrl`), category/year/status pill, `excerpt`, tech stack chips, and `OPEN MONOGRAPH →`. Clicking any row navigates cleanly to `/work/[slug]`.

### 2.3 `/writing`, `/notes`, `/not-yet` — *Soft Labor Dissolved-to-Crisp*
- **Shared SVG Filter (`components/SoftLaborFilter.js`):** Renders a hidden `<svg width="0" height="0" aria-hidden="true">` defining `<filter id="soft-labor-dissolve">` (`feTurbulence` + subtle `feDisplacementMap`, `scale="3.5"`).
- **Focus-on-Hover / Focus-Visible Mechanic:** On `(hover: hover) and (pointer: fine)` with `prefers-reduced-motion: no-preference`, resting editorial titles carry `filter: url(#soft-labor-dissolve); opacity: 0.78;` and snap instantaneously to `filter: none; opacity: 1;` on hover/focus. On touch devices and `prefers-reduced-motion: reduce`, titles stay `filter: none; opacity: 1;`.
- **`/writing` (`app/writing/page.js` + `components/WritingIndex.js`):** Form filter pills (`ALL`, `POEMS`, `ESSAYS`, `FRAGMENTS` with counts) + Soft Labor ledger on the left + sticky live stanza (`stanzaLines`) / `pullQuote` / faint `backdropImage` preview on the right (`lib/writingFormat.js`).
- **`/notes` (`app/notes/page.js` + `components/NotesStream.js`):** Unified nocturnal thought stream (every entry styled consistently with Soft Labor title dissolve, timestamp `YYYY-MM-DD`, `--accent-red` dot, hairline rule, and full-note teaser).
- **`/not-yet` (`app/not-yet/page.js` + `notYet.module.css`):** Proof-sheet numbered list (`No. 01..`), status badge (`EXPERIMENT`, `PROTOTYPE`, `FILM` with `--accent-red` indicator), and Soft Labor hover sharpen on titles.

### 2.4 `/about` (`app/about/page.js` + `components/AboutInteractive.js` + `components/BioGlyphPortrait.js`) — *Option C: Bio-Glyph Physics Portrait*
- **Bio-Text Remains Crisp & Readable:** Left/primary prose (`aboutText` or 8-paragraph bio + interactive `<Keyword>` contact prints) stays standard high-contrast HTML prose.
- **Portrait (`BioGlyphPortrait.js` + `lib/bioGlyphSampler.js`):**
  - Samples `optimizeMediaUrl(profilePicUrl || '/images/sky.jpg', 640)` on an offscreen canvas (`cols × rows` character grid) and maps each bright/midtone cell (`brightness >= threshold`) sequentially to characters from your bio text, tinted `#e0ddd7` / `#7a7873` with subtle `#732626` highlights.
  - **Physics:** Pointer hover radially repels nearby bio characters with smooth damped spring return to `homeX, homeY`; pointer press gently draws nearby letters inward before springing back on release.
  - **Efficient Background Processing & Accessibility:** Uses `content-visibility: auto; contain-intrinsic-size: auto 480px;` + `contentvisibilityautostatechange` listener (with `IntersectionObserver` fallback) to pause `requestAnimationFrame` off-screen; provides quiet `[PAUSE / PLAY]` and `[PHOTO / GLYPHS]` buttons beneath the frame; falls back to static `ZoomAperture` `<img>` under `prefers-reduced-motion: reduce`.
  - **Contact Polish:** Adds `[COPY EMAIL]` feedback beside `mailto:` and keeps `contactDeck` responsive across desktop, tablet, and mobile.
