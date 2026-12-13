# Inner Pages Implementation Plan (`/writing`, `/work`, `/photography`, `/notes`, `/not-yet`, `/about`)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade all 6 archive inner pages to match the Living Archive `#000000` darkroom aesthetic while preserving `unstable_cache` / `optimizeMediaUrl` Neon egress discipline and all Playwright inner-page contracts.

**Architecture:** Extract pure writing preview helpers into `lib/writingFormat.js` (shared between `lib/homeData.js` and `/writing`), then execute one focused UI task per inner page or closely paired group (`/writing` -> `/work` & `/photography` -> `/notes`, `/not-yet`, `/about`), finishing with `npm run build` and `tests/inner-pages.spec.js`.

**Tech Stack:** Next.js 16.3.4, React 19, GSAP `ScrollTrigger`, `motion/react`, CSS Modules, Node test runner, Playwright.

**Spec:** [2026-12-13-inner-pages-architecture-design.md](file:///d:/Projects/Portfolio/docs/superpowers/specs/2026-12-13-inner-pages-architecture-design.md)

## Global Constraints
- Solid `#000000` ground only; preserve all `tests/inner-pages.spec.js` `data-testid` hooks and zero `ambient-backdrop` / zero `<canvas>` on `/about`.
- Keep all DB reads through cached `lib/content.js` functions (no `SELECT *` regressions).
- All Neon Storage images go through `optimizeMediaUrl` / `ArchiveMedia`.

---

### Task 1: Shared Writing Formatters (`lib/writingFormat.js`) & `/writing` Index (`components/WritingIndex.js`)

**Files:**
- Create: `lib/writingFormat.js` (extract `decodeWritingHtml`, `truncateAtWordBoundary`, `resolveWritingBackdrop`, `formatWritingEntry` from `lib/homeData.js`)
- Modify: `lib/homeData.js` (consume `lib/writingFormat.js`)
- Create: `components/WritingIndex.js`, `components/WritingIndex.module.css`
- Modify: `app/writing/page.js` (`getPublishedContentMultiType(['poem', 'fragment', 'essay'], { limit: 100, includeBody: true })`)
- Test: `tests/writing-index.test.mjs`

- [ ] **Step 1:** Write unit tests in `tests/writing-index.test.mjs` verifying form counts (`ALL`, `POEM`, `ESSAY`, `FRAGMENT`), filter matching, and `formatWritingEntry` stanza/pullQuote extraction.
- [ ] **Step 2:** Run `node --test tests/writing-index.test.mjs` to confirm RED failure.
- [ ] **Step 3:** Extract `lib/writingFormat.js`, update `lib/homeData.js`, and build `WritingIndex.js` + `WritingIndex.module.css` (filter tabs with counts + left ledger + right sticky stanza/pull-quote/backdrop preview) wired into `app/writing/page.js`.
- [ ] **Step 4:** Run `node --test tests/*.test.mjs` + `eslint` and commit.

---

### Task 2: `/work` Filterable Archive & `/photography` Contact Sheet Toggle

**Files:**
- Modify: `components/WorkArchive.js`, `app/work/page.module.css` (category/lifecycle filter bar + `ArchiveMedia` hero previews)
- Modify: `components/PhotographyGallery.js`, `app/photography/photography.module.css` (`STREAM` / `CONTACT SHEET` view toggle + frame stamps, keeping `data-testid="photo-trigger"` and `LighttableModal` intact)
- Test: `tests/inner-pages.spec.js` (extend with `/work` filter and `/photography` contact-sheet toggle assertions)

- [ ] **Step 1:** Add filter/view-toggle Playwright assertions to `tests/inner-pages.spec.js`.
- [ ] **Step 2:** Implement category filter pills + `ArchiveMedia` swap in `components/WorkArchive.js` and `STREAM`/`CONTACT SHEET` toggle + frame stamps in `components/PhotographyGallery.js`.
- [ ] **Step 3:** Run `eslint` and `npx.cmd playwright test tests/inner-pages.spec.js` to confirm green across Desktop/Tablet/Mobile; commit.

---

### Task 3: `/notes`, `/not-yet`, & `/about` Polish + Full Verification

**Files:**
- Create: `components/NotesStream.js` (unified nocturnal stream for `/notes`)
- Modify: `app/notes/page.js`, `app/notes/notes.module.css`
- Modify: `app/not-yet/page.js`, `app/not-yet/notYet.module.css`
- Modify: `components/AboutInteractive.js`, `components/AboutInteractive.module.css` (`optimizeMediaUrl` on `profilePicUrl`, responsive `contactDeck`, `[COPY EMAIL]` feedback)

- [ ] **Step 1:** Implement unified `NotesStream` in `/notes` and proof-sheet hairline styling in `/not-yet`.
- [ ] **Step 2:** Update `AboutInteractive.js` with `optimizeMediaUrl`, responsive contact-print positioning, and clipboard email copy feedback.
- [ ] **Step 3:** Run `node --test tests/*.test.mjs`, `eslint`, `npm run build`, and `npx.cmd playwright test tests/home.spec.js tests/inner-pages.spec.js`; commit.
