# Inner Pages Implementation Plan (`/photography`, `/work`, `/writing`, `/notes`, `/not-yet`, `/about`)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the 6 redesigned inner pages matching `Staggered3DGridAnimations` (`/photography`), `Hemispherical Stacks` (`/work`), `Soft Labor` (`/writing`, `/notes`, `/not-yet`), and Bio-Glyph Physics Portrait (`/about`).

**Architecture:** Extract pure formatters (`lib/writingFormat.js`, `lib/bioGlyphSampler.js`), build modular client components (`SoftLaborFilter`, `WritingIndex`, `NotesStream`, `BioGlyphPortrait`, enhanced `PhotographyGallery` and `WorkArchive`), and verify via unit tests (`node --test`), `eslint`, `npm run build`, and Playwright (`tests/inner-pages.spec.js` + `tests/home.spec.js`).

**Tech Stack:** Next.js 16.3.4, React 19, GSAP `ScrollTrigger`, `motion/react`, HTML5 Canvas + `contentvisibilityautostatechange`, CSS Modules, Playwright.

**Spec:** [2026-12-13-inner-pages-architecture-design.md](file:///d:/Projects/Portfolio/docs/superpowers/specs/2026-12-13-inner-pages-architecture-design.md)

## Global Constraints
- Solid `#000000` background only; keep all public DB queries cached via `lib/content.js` and Neon Storage images routed through `optimizeMediaUrl`.
- Respect `prefers-reduced-motion: reduce` (`filter: none`, `transform: none`, `opacity: 1`, zero `rAF` physics loops) and zero horizontal overflow on `1440×900`, `768×1024`, `390×844`.

---

### Task 1: Shared Formatters & *Soft Labor* Editorial Pages (`/writing`, `/notes`, `/not-yet`)

**Files:**
- Create: `lib/writingFormat.js`
- Modify: `lib/homeData.js` (reuse `lib/writingFormat.js`)
- Create: `components/SoftLaborFilter.js`, `components/SoftLabor.module.css`
- Create: `components/WritingIndex.js`, `components/WritingIndex.module.css`
- Create: `components/NotesStream.js`
- Modify: `app/writing/page.js`, `app/notes/page.js`, `app/notes/notes.module.css`, `app/not-yet/page.js`, `app/not-yet/notYet.module.css`
- Test: `tests/writing-format.test.mjs`

- [ ] **Step 1:** Write failing tests in `tests/writing-format.test.mjs` for `formatWritingEntry`, `filterWritingsByForm`, and `getWritingFormCounts`.
- [ ] **Step 2:** Run `node --test tests/writing-format.test.mjs` (RED).
- [ ] **Step 3:** Implement `lib/writingFormat.js`, wire into `lib/homeData.js`, create `SoftLaborFilter`, `WritingIndex`, `NotesStream`, and update `/writing`, `/notes`, `/not-yet`.
- [ ] **Step 4:** Run `node --test tests/*.test.mjs` and `eslint` on touched files, then commit.

---

### Task 2: `/photography` (*Staggered 3D Grid*) & `/work` (*Hemispherical Stacks*)

**Files:**
- Modify: `components/PhotographyGallery.js`, `app/photography/photography.module.css`
- Modify: `components/WorkArchive.js`, `app/work/page.module.css`
- Test: `tests/work-filter.test.mjs`

- [ ] **Step 1:** Write failing unit tests in `tests/work-filter.test.mjs` for project filter categories (`ALL`, `AI / RESEARCH`, `SYSTEMS`, `ACTIVE`) and distance-based depth-of-field attenuation helper.
- [ ] **Step 2:** Run `node --test tests/work-filter.test.mjs` (RED).
- [ ] **Step 3:** Implement `lib/workFilter.js`, update `WorkArchive.js` + `app/work/page.module.css` (Depth-of-Field ledger + sticky right Dossier + filter bar + `ArchiveMedia`), and update `PhotographyGallery.js` + `app/photography/photography.module.css` (`3D STREAM` `rotateX`/`scaleY` scrub + `CONTACT GRID` spotlight toggle + frame stamps, keeping `LighttableModal` & `data-testid` contracts).
- [ ] **Step 4:** Run `node --test tests/*.test.mjs` and `eslint`, then commit.

---

### Task 3: `/about` Bio-Glyph Physics Portrait (`BioGlyphPortrait`) & Full Verification

**Files:**
- Create: `lib/bioGlyphSampler.js`
- Create: `components/BioGlyphPortrait.js`, `components/BioGlyphPortrait.module.css`
- Modify: `components/AboutInteractive.js`, `components/AboutInteractive.module.css`
- Modify: `tests/inner-pages.spec.js`
- Test: `tests/bio-glyph.test.mjs`

- [ ] **Step 1:** Write failing unit tests in `tests/bio-glyph.test.mjs` for `stripBioPlainText`, `sampleLuminanceGridToGlyphs` (sequential bio character assignment, dark-threshold culling, ember highlight flagging), and `stepGlyphPhysics` (cursor repulsion + damped spring return).
- [ ] **Step 2:** Run `node --test tests/bio-glyph.test.mjs` (RED).
- [ ] **Step 3:** Implement `lib/bioGlyphSampler.js`, `BioGlyphPortrait.js` (with `content-visibility: auto`, `contentvisibilityautostatechange` + `IntersectionObserver` pause/resume, `[PAUSE / PLAY]` + `[PHOTO / GLYPHS]` controls, and `prefers-reduced-motion` static fallback), and update `AboutInteractive.js` (`optimizeMediaUrl`, responsive `contactDeck`, `[COPY EMAIL]`).
- [ ] **Step 4:** Update `tests/inner-pages.spec.js` to verify `/photography` contact-grid toggle + `LighttableModal`, `/work` filters + dossier, `/writing` Soft Labor filter tabs, `/notes`, `/not-yet`, and `/about` `BioGlyphPortrait` + pause/photo toggle + `[data-testid="about-keyword"]`.
- [ ] **Step 5:** Run `node --test tests/*.test.mjs`, `eslint`, `npm run build`, and `npx.cmd playwright test tests/inner-pages.spec.js tests/home.spec.js`; commit.
