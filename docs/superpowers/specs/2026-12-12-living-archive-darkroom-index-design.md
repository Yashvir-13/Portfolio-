# Living Archive — Darkroom Table & Spatial Index Redesign Spec

**Date:** 2026-12-12  
**Project:** Yashvir Singh — Living Archive (`d:\Projects\Portfolio`)  
**Stack:** Next.js `16.3.4`, React `19.2.8`, `motion` (`motion/react` `^14.14.0`), `gsap` (`^3.15.1`), `lenis` (`^1.3.29`), Neon Serverless Postgres (`lib/content.js`)  
**Target Route:** `/` (Home) + in-scope shared primitives (`ScrubType`, `KineticLine`, `ReelTelemetry`)

---

## 1. Purpose, Constraints & Aesthetic Guardrails

### Core Creative Intent
Transform the homepage (`/`) from the previous 10-shot / pinned-horizontal-reel structure into an Awwwards-caliber **Darkroom Table & Spatial Index** inspired by Aristide Benoist, Even/Odd & Obys editorial indexes, A24/MUBI screening gates, Radiohead's *KID A MNESIA*, and Codrops draggable lighttable mechanics. Every discipline gets a medium-specific spatial presentation — **zero rigid grids, zero identical vertical stacks, and zero pinned horizontal scroll tracks**.

### Hard Constraints
1. **Solid `#000000` Black Only:** Preserve `--background: #000000`, `#0a0a09` inner frame surfaces, `#1c1c1a` hairline borders, `#e0ddd7` warm archival foreground, `#7a7873` muted metadata, and `#732626` restrained darkroom crimson accents.
2. **Zero CMS / Database Alterations:** Preserve all Neon Postgres queries (`getPublishedContent`, `getPublishedContentMultiType`), `/control` CMS admin routes, SEO canonicals (`https://www.yashvirafterhours.me`), `CollectionPage` JSON-LD, and existing copy/signature phrases (*"02:17 AM"*, *"If any of this makes sense, let me know."*, *"Anyway, here we are."*, *"that's about it."*).
3. **Existing Frameworks & Libraries First:** Build interactive motion, dragging, layout morphing, and scroll choreography using installed frameworks (`motion/react`, `gsap`, `lenis`, `next/image`) and native Web Platform capabilities (CSS `mask-image`, scroll snap, `:focus-visible`, `@media (prefers-reduced-motion)`), avoiding hand-rolled physics/drag loops or custom WebGL engines.
4. **Media & Console Cleanliness:** Keep local `/images/*` optimized via `next/image` (`fetchPriority="high"` strictly on the Opening Threshold lead image) and external Neon CDN URLs rendered directly via `<img>` inside `ArchiveMedia.js` to avoid `/_next/image` server timeouts and `500` errors. Keep `0` GSAP `not eligible for reset` console warnings (`TactileFrame` CSS custom-property proxy preserved).

---

## 2. Data Flow & Server Contract (`app/page.js`)

`app/page.js` (Server Component using `lib/content.js` only — never importing `lib/db/index.js` in Client Components) executes `Promise.all`:

- `getPublishedContent('project', { limit: 25 })` → `selectFeaturedProjects()` curates 4 works (*Sonus*, *Fathom*, *Asteria* / *SIRA*, *Emergent Shifts in Multi-Agent LLM Systems*) with full `slug`, `title`, `excerpt`, `category`, `year`, `image`, plus clean optional `status`.
- `getPublishedContent('film', { limit: 1 })` → `activeFilm` (*Where Nothing Happens*, normalized `duration` omitting empty `"UNKNOWN"` noise when absent, `year`, `excerpt`, `image`).
- `getPublishedContentMultiType(['poem', 'fragment', 'essay'], { limit: 3 })` → `featuredWritings` (ordered array up to 3 published pieces starting with *An Old Man*, providing `slug`, `title`, `preview`, `bodyLines`, `kind`, `year`, and curated fallback if DB unavailable).
- `getPublishedContent('photograph', { limit: 6 })` → `featuredPhotos` (curated array of 6 photographs with curated local fallbacks `/images/sky.jpg`, `/images/tree.jpg`, `/images/flames.jpg`, `/images/frame-interpolation.jpg`, `/images/darwin-swarm.jpg`, `/images/nyayabot.jpg` if Neon returns fewer than 6 items). Normalized fields: `id`, `title`, `hero_image`, `location` (omits `"UNKNOWN"` noise unless set), `year`, `excerpt`.
- `getPublishedContent('note', { limit: 2 })` → `activeNotes` (*STARK COLD WORLD*, *I WISH*).
- `getPublishedContent('unfinished', { limit: 2 })` → `activeNotYet` (*THE ELEME(N)TAL*, *UNTITLED FILM IDEA*).

`homeJsonLd` continues linking all 4 featured projects, `activeFilm`, and primary `featuredWritings[0]`.

---

## 3. Section-by-Section Architecture & Choreography (`5` Telemetry Beats)

`<HomeShowcase>` wraps the page in `<MotionConfig reducedMotion="user">` and `<ReelTelemetry totalShots={5} />`, rendering five cleanly proportioned vertical beats (`data-shot="1"` through `data-shot="5"`):

### Beat 1 (`data-shot="1"`) — `OpeningThreshold` (`YASHVIR` + Blended Sky + Statement)
- **Monumental Entry:** `YASHVIR` rendered via `KineticLine` (`as="h1"`, `splitBy="chars"`, `immediate`, `velocityTrack`) over solid `#000000`, with quiet `02:17 AM / ENTER ARCHIVE` cue (`DecodeText`) positioned clear of the Next.js dev indicator and bottom scroll edge.
- **Blended Opening Photograph (`featuredPhotos[0]` — *The sky always looks heavier at night*):**
  - Rendered inside `ArchiveMedia` (`isLcp`) wrapped in a non-focusable radial CSS `mask-image` layer that feathers all edges directly into `#000000` (no hard rectangular box border).
  - Driven by `motion/react` (`useMotionValue` + `useSpring` for subtle pointer-reactive beam offset on `(pointer: fine)` + `useScroll` / `useTransform` scroll expansion) and clickable via an unclipped outer `<button>` to inspect inside `LighttableModal`.
- **Opening Statement:** *"If any of this makes sense,\nlet me know."* rendered with reversible word-safe `ScrubType` (`splitBy="chars"`).

### Beat 2 (`data-shot="2"`) — `ProjectSpatialIndex` (`01–04` Kinetic Spatial Index)
Replaces identical stacked/grid cards with a unified interactive stage on `#000000`:
- **Active State Ownership:** `activeProjectIndex` defaults to `0` (*Sonus*) on load so first-time visitors immediately see rich visual context without requiring a hover first.
- **Desktop / Tablet (`> 768px`):**
  - Left/primary **Typographic Ledger**: Lists `01` through `04` (`Sonus`, `Fathom`, `Asteria`, `Emergent Shifts in Multi-Agent LLM Systems`) with category & year metadata. Hovering, focusing, or pressing `ArrowUp` / `ArrowDown` updates `activeProjectIndex`. Non-active rows dim gracefully (`opacity: 0.28`, `rack-focus`), while the active row gets a subtle crimson `#732626` index marker and `motion` `layoutId="project-active-bar"` underline.
  - Background **Room Dissolve**: `AnimatePresence` cross-fades a heavily dimmed (`~14%` luminance), feathered full-section atmospheric backdrop plate of the active project into `#000000`.
  - Right/offset **Floating Artifact Stage**: Displays the active project's visual inside `TactileFrame` + `motion` smooth pointer-reactive shift (`useSpring`), crisp `excerpt`, and `VIEW ARTIFACT →` `<Link href={/work/${slug}}>` (keeping focusable links unclipped for `:focus-visible`).
- **Mobile (`<= 768px`):**
  - Renders each project row as an interactive disclosure/accordion index (`aria-expanded`): tapping selects the row and smoothly reveals (`AnimatePresence`) its visual frame, excerpt, and `VIEW ARTIFACT →` link directly beneath the active title without horizontal overflow or crowding.

### Beat 3 (`data-shot="3"`) — Scattered Photo Blend #1 + `ScreeningGate`
- **Scattered Photo Memory #1 (`featuredPhotos[1]` — *A tree from bottom angle*):**
  - Rendered via `<ScatteredPhoto variant="bleed" />` offset asymmetrically beside *"Anyway, here we are."* (word-safe `ScrubType`). Uses feathered darkroom `mask-image` edges blending into `#000000`, `motion` `useScroll` + `useTransform` differential vertical parallax, and click/Enter to open `LighttableModal` at index `1`.
- **Cinema Screening Gate (`ScreeningGate` — *Where Nothing Happens*):**
  - Widescreen `2.39:1` screening frame over `#000000`. Top and bottom black letterbox mattes (`motion.span`) breathe open smoothly via `useScroll` + `useTransform` as the frame approaches viewport center.
  - Hovering/focusing warms the monochrome still toward color, paired cleanly with `FILM / [duration] / [year]` metadata, film title, and direct navigation to `/films/[slug]`.

### Beat 4 (`data-shot="4"`) — `IlluminatedVerse`, Draggable Print & `DarkroomProofCluster`
- **Illuminated Verse (`IlluminatedVerse` — *An Old Man* + optional switchers):**
  - Replaces the tiny corner text snippet with an expansive `#000000` manuscript centerpiece (`max-width: 780px`, generous margins). Lines illuminate smoothly on scroll via `ScrubType` (`splitBy="words"`). If `featuredWritings.length > 1`, subtle archival numeral tabs (`01` / `02` / `03`) let visitors switch poems inline via `AnimatePresence` alongside a `READ MANUSCRIPT →` link to `/writing/[slug]`.
- **Scattered Draggable Proof (`featuredPhotos[2]` — *Something only rain knows*):**
  - Rendered via `<ScatteredPhoto variant="proof" />` floating in the negative space beside the manuscript. On `(pointer: fine)` desktop, it uses `motion.figure` `drag` + `dragMomentum` bounded by a `ref`-scoped container (`dragConstraints`), subtle lift on `whileDrag`, and a pointer travel check (`distance < 6px`) so dragging moves the print across `#000000` while clicking/tapping opens it in `LighttableModal` at index `2`.
- **Darkroom Proof Cluster (`DarkroomProofCluster` — `featuredPhotos[3..5]`):**
  - **Desktop (`> 768px`):** Three uncropped silver-gelatin prints rest at subtle organic angles on an asymmetric darkroom surface with a restrained **`[SCATTER / GATHER]`** toggle (`motion` `layout` spring transitions between an overlapping deck and a loose free-drag arrangement) plus `ARCHIVE / ALL PHOTOGRAPHS →` link to `/photography`. Clicking any print launches `LighttableModal` (`Esc`, `←`, `→` across all 6 homepage photographs, returning keyboard focus to the triggering button).
  - **Mobile (`<= 768px`):** Clean native CSS scroll-snap horizontal card deck (`overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none`) with clear tap-to-inspect buttons — zero gesture conflict with vertical page touch scrolling and zero horizontal page overflow.

### Beat 5 (`data-shot="5"`) — `DeskMarginalia` (`Notes`, `Not Yet`) & Closing Footer
- **Desk Marginalia:** Compact 2-column nocturnal desk layout on `#000000` (`border-top: 1px solid #1c1c1a`) pairing *Notes* (`STARK COLD WORLD`, `I WISH` linking to `/notes/[slug]`) beside *Not Yet* (`THE ELEME(N)TAL`, `UNTITLED FILM IDEA`, styled cleanly at readable archival scale so titles never wrap mid-word or collide with the fixed top `Navigation`).
- **Closing Footer:** *"that's about it."* (`ScrubType`) + balanced 10-link footer navigation (`Work`, `Films`, `Writing`, `Photography`, `Notes`, `Not Yet`, `About`, `GitHub`, `LinkedIn`, `Contact`) with `padding-bottom: 6.5rem` (`5.5rem` on mobile) so links clear `REEL 05 / 05` cleanly.

---

## 4. Shared Primitive Fixes & Accessibility Standards

1. **Word-Safe Character Splitting (`components/ScrubType.js`, `components/KineticLine.js`):**
   - When `splitBy="chars"`, group non-whitespace tokens inside `<span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>` wrappers before emitting `.mask` / `.glyph` character spans so line breaks only occur at spaces (eliminating mid-word splits such as `"Anyway, here we a / re."` and `"UNTITLED FILM ID / EA"`).
   - Keep `.mask` unclipped (`vertical-align: baseline`, no `overflow: hidden` clipping descenders) on `ScrubType` so glyphs settle to `opacity: 1` and `translateY(0)` cleanly.
2. **Focus Visibility & `mask-image` Isolation (Modern Web Guidance):**
   - Never apply `mask-image` or `clip-path` directly to a focusable `<button>` or `<a>`. Apply feather masks strictly to inner decorative/media wrapper `<div>` elements while preserving high-contrast (`>= 3:1` against `#000000`) `:focus-visible` outlines on the outer interactive element.
3. **Reduced Motion (`prefers-reduced-motion: reduce`):**
   - `<MotionConfig reducedMotion="user">` disables spring travel, drag transitions, and scroll-linked shifts; `ScrubType`, `KineticLine`, and `TactileFrame` bypass motion loops so all sections immediately render at `opacity: 1` and neutral transform.

---

## 5. Error Handling & Verification Plan

### Error Handling & Graceful Degradation
- **Database Outage / Unseeded Neon Tables:** `app/page.js` catches DB errors and supplies curated local fallback projects, film, poem, 6 photographs, notes, and *Not Yet* entries so `/` never 500s.
- **Image Load / Network Failures:** External CDN assets bypass `/_next/image` inside `ArchiveMedia.js`; failed remote frames gracefully sit over `#0a0a09` matte surfaces without layout collapse.
- **Drag vs. Click Disambiguation:** `ScatteredPhoto` tracks pointer displacement between `onPointerDown` and `onClick`; drags `>= 6px` reposition the print without erroneously popping `LighttableModal`.

### Verification Criteria (Executed Before Completion)
1. **Unit / Integration / E2E (`tests/home.spec.js` & full `npx playwright test` suite across `desktop`, `tablet`, `mobile`):**
   - Preserves all signature phrases, `www.yashvirafterhours.me` canonical + JSON-LD, solid `#000000` background, high-priority LCP image, `0` proxied `neon.tech` `/_next/image` URLs, and `0` GSAP `not eligible for reset` warnings.
   - Verifies `ProjectSpatialIndex` switches active project on hover/click/keyboard, `DarkroomProofCluster` `[SCATTER / GATHER]` toggle works, clicking any scattered/clustered photograph opens `LighttableModal` and closes cleanly on `Escape`, all `NOT YET` / phrase text wraps without mid-word breaks, and `scrollWidth <= innerWidth` on all viewports.
   - Confirms `prefers-reduced-motion: reduce` renders all interactive sections legibly (`opacity: 1`).
2. **Production Build (`npm run build`):** Passes cleanly with Next.js `16.3.4` Turbopack.
3. **Live Browser QA (`/browser`):** Verify rendered visuals, console (`0` errors), network (`0` failed requests), drag/toggle interactions, and layout clearance across `1440×900`, `768×1024`, and `390×844`.
