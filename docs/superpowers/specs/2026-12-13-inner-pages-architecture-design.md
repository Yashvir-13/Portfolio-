# Inner Pages Architecture (`/work`, `/writing`, `/photography`, `/notes`, `/not-yet`, `/about`) — Design Specification

**Date:** 2026-12-13  
**Project:** Yashvir Singh — Living Archive (`d:\Projects\Portfolio`)  
**Stack:** Next.js 16.3.4 (App Router), React 19, Neon Postgres (`unstable_cache` + explicit column projections), GSAP + `ScrollTrigger`, `motion/react`, CSS Modules

---

## 1. Creative & Technical Invariants
1. **Palette & Type:** Strict `#000000` background, `#0a0a09` surface, `#e0ddd7` bone-white text, `#7a7873` muted metadata, `#732626` ember accent; local `Cormorant Garamond` (`--font-display`), `Newsreader` (`--font-serif`), `IBM Plex Mono` (`--font-mono`), `Noto Serif Devanagari` (`--font-devanagari`).
2. **Egress Discipline:** All server data comes through `lib/content.js` cached queries (`unstable_cache` + `hydrateContentRows`, `includeBody` only where previews/bodies are rendered). All remote Neon Storage photos route through `optimizeMediaUrl` (`/api/proxy-image`).
3. **Preserve Existing Contracts (`tests/inner-pages.spec.js`):**
   - `/photography`: `[data-hydrated="true"]`, `[data-testid="photo-trigger"]`, portaled `LighttableModal` (`Escape`, `NEXT` focus retention, Tab focus trap).
   - `/work`: `[data-testid="kinetic-line"]`, `[data-testid="work-row"]`, zero `[data-testid="ambient-backdrop"]`.
   - `/about`: zero `<canvas>` inside `main`, `[data-testid="zoom-aperture"]`, `[data-testid="about-keyword"]`.
4. **Reduced Motion & Mobile:** Respect `@media (prefers-reduced-motion: reduce)` (`opacity: 1`, `transform: none`) and maintain `scrollWidth <= innerWidth` across `1440×900`, `768×1024`, and `390×844`.

---

## 2. Page-by-Page Design

### 2.1 `/writing` (`app/writing/page.js` + `components/WritingIndex.js`)
*Inspired by Hemispherical Stacks, Soft Labor, and Ralph Tharayil*
- **Header & Form Filter:** `KineticLine` `"Writing"` header paired with minimal hairline mono filter controls (`ALL [N]`, `POEMS [N]`, `ESSAYS [N]`, `FRAGMENTS [N]`).
- **Two-Column Index + Sticky Marginalia Preview (Desktop `>= 1024px`, single-column on tablet/mobile):**
  - **Left Column (Editorial Ledger):** Lists every piece with `01 · YEAR · FORM` mono metadata, `--accent-red` active dot, and `--font-display` title. Unhovered rows dim smoothly (`opacity: 0.34`) while the active/hovered/focused row sharpens.
  - **Right Column (Sticky Preview Stage):** Updates on hover/focus/active row to display the piece’s opening poem `stanzaLines` or `pullQuote` (computed via a shared helper extracted from `lib/homeData.js`), optional faint monochrome `backdropImage` (`optimizeMediaUrl`), and `READ MANUSCRIPT →`.

### 2.2 `/work` (`app/work/page.js` + `components/WorkArchive.js`)
- Preserve existing `[data-testid="work-row"]` GSAP row entrance, `TactileFrame`, `ZoomAperture`, and zero `ambient-backdrop`.
- Add clean domain/status filter pills (`ALL`, `AI / RESEARCH`, `SYSTEMS`, `ACTIVE`) with counts, and replace raw `<img>` with `ArchiveMedia` (`optimizeMediaUrl`) so remote thumbnails leverage WebP caching.

### 2.3 `/photography` (`app/photography/page.js` + `components/PhotographyGallery.js`)
- Preserve parallax stream, `TactileFrame`, `ZoomAperture`, and `LighttableModal`.
- Add a quiet top-right view toggle (`STREAM` vs `CONTACT SHEET` 3-column darkroom loupe grid) + subtle frame stamp (`FRAME 01 · LOCATION · YEAR`) on each plate, keeping `LighttableModal` inspection identical from both views.

### 2.4 `/notes` (`app/notes/page.js` + `components/NotesStream.js`)
- Replace the inconsistent `index === 0` `SpotlightText`-only split with a unified nocturnal stream: every note shows timestamp (`YYYY-MM-DD`), `--accent-red` hairline rule, `SpotlightText` / clean serif entry, and concise excerpt preview (`LEFT(body, 280)`), linking cleanly to `/notes/[slug]`.

### 2.5 `/not-yet` (`app/not-yet/page.js` & `notYet.module.css`)
- Elevate the unfinished experiments into a darkroom proof-sheet: numbered index (`01`, `02`), status tag (`EXPERIMENT`, `PROTOTYPE`, `FILM`) with subtle `--accent-red` hairline dot, and hover-sharpening description focus.

### 2.6 `/about` (`app/about/page.js` + `components/AboutInteractive.js`)
- Route `profilePicUrl` and `KEYWORD_PRINTS` thumbnails cleanly through `optimizeMediaUrl`, make `contactDeck` responsive without viewport clipping on tablet/mobile, and add a subtle `[COPY EMAIL]` confirmation button beside `mailto:`.
