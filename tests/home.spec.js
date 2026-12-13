import { test, expect } from '@playwright/test';

const PRESERVED_PHRASES = [
  '02:17 AM',
  'If any of this makes sense,',
  'Anyway, here we are.',
  "that's about it.",
];

test.describe('Home Floaty Diagonal, Bridge & R3F Scrollytelling', () => {
  test('preserves signature phrases, mounts floaty section flow, removes HUD bleed, SEO & LCP', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('heading', { name: 'YASHVIR' })).toBeVisible();
    for (const phrase of PRESERVED_PHRASES) {
      await expect(page.locator('main').getByText(phrase, { exact: false }).first()).toBeVisible();
    }

    await expect(page.locator('main').getByText('PORTAL SEQUENCE')).toHaveCount(0);
    await expect(page.locator('[data-testid="opening-threshold"]')).toBeVisible();
    await expect(page.locator('[data-testid="diagonal-projects-showcase"]')).toBeVisible();
    await expect(page.locator('[data-testid="diagonal-project-slide"]')).toHaveCount(4);
    await expect(page.locator('[data-testid="observed-silence-bridge"]')).toBeVisible();
    await expect(page.locator('[data-testid="photography-experience"]')).toBeVisible();
    await expect(page.locator('[data-testid="z-inward-statement"]')).toBeAttached();
    await expect(page.locator('[data-testid="staggered-bridge-grid"]')).toHaveCount(0);
    await expect(page.locator('[data-testid="screening-gate"]')).toBeVisible();
    await expect(page.locator('[data-testid="screening-gate"] [data-testid="photo-trigger"]')).toHaveCount(0);
    await expect(page.locator('[data-testid="illuminated-verse"]')).toBeVisible();
    await expect(page.locator('[data-testid="desk-marginalia"]')).toBeVisible();

    const writingSlides = page.locator('[data-testid="writing-chamber-slide"]');
    const writingCount = await writingSlides.count();
    expect(writingCount).toBeGreaterThanOrEqual(1);
    for (let i = 0; i < writingCount; i++) {
      const opacity = await writingSlides.nth(i).evaluate((el) => getComputedStyle(el).opacity);
      expect(opacity).toBe('1');
    }

    // Reduced motion keeps all 4 diagonal project links visible at opacity 1
    const slides = page.locator('[data-testid="diagonal-project-slide"]');
    for (let i = 0; i < 4; i++) {
      const opacity = await slides.nth(i).evaluate((el) => getComputedStyle(el).opacity);
      expect(opacity).toBe('1');
    }

    // SEO checks: www canonical + page JSON-LD ItemList
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toContain('www.yashvirafterhours.me');

    const jsonLdCount = await page.locator('script[type="application/ld+json"]').count();
    expect(jsonLdCount).toBeGreaterThanOrEqual(2);

    // LCP image priority check
    const lcpImg = page.locator('[data-testid="lcp-hero-media"] img').first();
    await expect(lcpImg).toBeAttached();
    const fetchPriority = await lcpImg.getAttribute('fetchpriority');
    expect(fetchPriority).toBe('high');

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
  });

  test('Zero-pin flow glides cleanly across Diagonal Projects, Experiment 6 Photography + Z-inward dive -> Film & reverses', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-scroll-ready="true"]')).toBeAttached({ timeout: 10000 });

    // Confirm zero hard GSAP pin-spacers on the homepage
    await expect(page.locator('.pin-spacer')).toHaveCount(0);

    // At scroll=0, hidden unrevealed sky photo must not trap Tab focus or pointer clicks
    await expect(page.locator('[data-testid="opening-photo-trigger"]')).toHaveAttribute('tabindex', '-1');

    const showcase = page.locator('[data-testid="diagonal-projects-showcase"]');
    await expect(showcase).toBeVisible();

    const { startY, height } = await showcase.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return { startY: window.scrollY + rect.top, height: rect.height };
    });

    const seenIndexes = new Set();
    for (const frac of [0.06, 0.24, 0.38, 0.52]) {
      await page.evaluate((y) => window.scrollTo(0, y), startY + height * frac);
      await page.waitForTimeout(550);
      const idx = await showcase.getAttribute('data-active-index');
      if (idx !== null) seenIndexes.add(idx);
      if (frac >= 0.2 && frac <= 0.45) {
        const stickyTop = await showcase
          .locator(':scope > div')
          .first()
          .evaluate((el) => Math.round(el.getBoundingClientRect().top));
        expect(Math.abs(stickyTop)).toBeLessThanOrEqual(4);
      }
    }
    expect(seenIndexes.has('1') || seenIndexes.has('2')).toBe(true);
    expect(seenIndexes.has('3')).toBe(true);

    // Reverse scroll from downstream section back into DiagonalProjectsShowcase without faded opacity
    await page.evaluate((y) => window.scrollTo(0, y), startY + height * 1.15);
    await page.waitForTimeout(350);
    await page.evaluate((y) => window.scrollTo(0, y), startY + height * 0.06);
    await page.waitForTimeout(550);
    await expect(showcase).toHaveAttribute('data-active-index', '0');
    const stageOpacityOnReturn = await showcase
      .locator(':scope > div > div')
      .first()
      .evaluate((el) => Number.parseFloat(getComputedStyle(el).opacity) || 0);
    expect(stageOpacityOnReturn).toBeGreaterThanOrEqual(0.95);

    // Confirm order: Projects -> ObservedSilenceBridge -> Experiment 6 Photography -> Z-Inward Statement -> Film -> Writing
    const order = await page.evaluate(() => {
      const topOf = (sel) => {
        const el = document.querySelector(sel);
        return el ? window.scrollY + el.getBoundingClientRect().top : -1;
      };
      return {
        projects: topOf('[data-testid="diagonal-projects-showcase"]'),
        bridge: topOf('[data-testid="observed-silence-bridge"]'),
        photography: topOf('[data-testid="photography-experience"]'),
        inward: topOf('[data-testid="z-inward-statement"]'),
        screening: topOf('[data-testid="screening-gate"]'),
        writing: topOf('[data-testid="illuminated-verse"]'),
      };
    });
    expect(order.projects).toBeLessThan(order.bridge);
    expect(order.bridge).toBeLessThan(order.photography);
    expect(order.photography).toBeLessThanOrEqual(order.inward);
    expect(order.photography).toBeLessThan(order.screening);
    expect(order.screening).toBeLessThan(order.writing);

    const photoBox = await page.locator('[data-testid="photography-experience"]').boundingBox();
    await page.evaluate((y) => window.scrollTo(0, y), order.photography + 200);
    await expect(page.locator('[data-testid="photography-experience"] canvas')).toBeAttached({
      timeout: 10000,
    });

    // Camera Z-inward dive near end of Photography runway animates "Anyway, here we are." chars cleanly
    await page.evaluate(
      (y) => window.scrollTo(0, y),
      order.photography + Math.max(900, (photoBox?.height || 2600) * 0.72)
    );
    await page.waitForTimeout(450);
    const statementCharOpacity = await page
      .locator('[data-testid="z-inward-statement"] span[aria-hidden="true"]')
      .first()
      .evaluate((el) => Number.parseFloat(getComputedStyle(el).opacity) || 0);
    expect(statementCharOpacity).toBeGreaterThan(0.5);
  });

  test('Optional photo Lighttable opens portaled above nav, Escape restores focus, and footer Contact clears REEL telemetry', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-scroll-ready="true"]')).toBeAttached({ timeout: 10000 });
    await expect(page.locator('[data-testid="cinema-leader"]')).toBeHidden({ timeout: 5000 });

    const photoSection = page.locator('[data-testid="photography-experience"]');
    const photoMetrics = await photoSection.evaluate((el) => ({
      top: window.scrollY + el.getBoundingClientRect().top,
      height: el.getBoundingClientRect().height,
    }));
    await page.evaluate((y) => window.scrollTo(0, y), photoMetrics.top + photoMetrics.height * 0.32);
    await page.waitForTimeout(450);

    const photoTrigger = page.locator('[data-testid="ribbon-photo-trigger"]').first();
    await expect(photoTrigger).toBeVisible();
    await photoTrigger.focus();
    await photoTrigger.click();

    const modal = page.locator('[data-testid="lighttable-modal"]');
    await expect(modal).toBeVisible();
    const portaledOutsideMain = await modal.evaluate((el) => el.closest('main') === null);
    expect(portaledOutsideMain).toBe(true);

    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
    await expect(photoTrigger).toBeFocused();

    // Footer Contact link clears bottom-right REEL telemetry without overlap
    const contactLink = page.locator('[data-testid="footer-contact-link"]');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await contactLink.scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
    const footerStatementOpacity = await page
      .locator('[data-testid="scrub-type"]')
      .filter({ hasText: "that's about it." })
      .first()
      .evaluate((el) => {
        const glyphs = Array.from(el.querySelectorAll('span'));
        return Math.min(...glyphs.map((g) => Number.parseFloat(getComputedStyle(g).opacity) || 0));
      });
    expect(footerStatementOpacity).toBeGreaterThanOrEqual(0.98);
    const contactBox = await contactLink.boundingBox();
    const telemetryBox = await page.locator('[data-testid="reel-telemetry"]').boundingBox();
    expect(contactBox).toBeTruthy();
    expect(telemetryBox).toBeTruthy();
    if (contactBox && telemetryBox) {
      const overlaps = !(
        contactBox.x + contactBox.width <= telemetryBox.x ||
        telemetryBox.x + telemetryBox.width <= contactBox.x ||
        contactBox.y + contactBox.height <= telemetryBox.y ||
        telemetryBox.y + telemetryBox.height <= contactBox.y
      );
      expect(overlaps).toBe(false);
    }
  });

  test('CinemaLeader renders on initial load and dismisses cleanly', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const leader = page.locator('[data-testid="cinema-leader"]');
    await expect(leader).toBeAttached({ timeout: 5000 });
    await expect(leader).toBeHidden({ timeout: 10000 });
  });

  test('TactileFrame hover produces zero GSAP reset warnings and remote images bypass /_next/image', async ({ page }) => {
    const warnings = [];
    page.on('console', (msg) => {
      if (msg.text().includes('not eligible for reset')) {
        warnings.push(msg.text());
      }
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const heroFrame = page.locator('[data-testid="lcp-hero-media"]').first();
    await heroFrame.scrollIntoViewIfNeeded();
    const box = await heroFrame.boundingBox();
    if (box) {
      await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.3);
      await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.7);
    }
    await page.waitForTimeout(250);
    expect(warnings).toEqual([]);

    const proxiedRemoteCount = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('img')).filter((img) => {
        const src = img.getAttribute('src') || '';
        return src.includes('/_next/image') && src.includes('neon.tech');
      }).length;
    });
    expect(proxiedRemoteCount).toBe(0);
  });

  test('IlluminatedVerse cycles focal manuscripts along Z-depth on scroll and reverses cleanly', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-scroll-ready="true"]')).toBeAttached({ timeout: 10000 });
    await expect(page.locator('[data-testid="cinema-leader"]')).toBeHidden({ timeout: 5000 });
    await expect(page.locator('.pin-spacer')).toHaveCount(0);

    const chamber = page.locator('[data-testid="illuminated-verse"]');
    await expect(chamber).toBeVisible();

    const slideCount = await chamber.locator('[data-testid="writing-chamber-slide"]').count();
    expect(slideCount).toBeGreaterThanOrEqual(1);

    if (slideCount > 1) {
      const { startY, height } = await chamber.evaluate((el) => {
        const rect = el.getBoundingClientRect();
        return { startY: window.scrollY + rect.top, height: rect.height };
      });

      await page.evaluate((y) => window.scrollTo(0, y), startY + height * 0.55);
      await page.waitForTimeout(550);
      const midIdx = Number(await chamber.getAttribute('data-active-index'));
      expect(midIdx).toBeGreaterThanOrEqual(1);

      // Scroll past IlluminatedVerse into DeskMarginalia (where zoomStage exits), then reverse back cleanly
      await page.locator('[data-testid="desk-marginalia"]').scrollIntoViewIfNeeded();
      await page.waitForTimeout(450);

      await page.evaluate((y) => window.scrollTo(0, y), startY + height * 0.06);
      await page.waitForTimeout(600);
      await expect(chamber).toHaveAttribute('data-active-index', '0');

      const zoomStageOpacity = await chamber
        .locator(':scope > div > div')
        .first()
        .evaluate((el) => Number.parseFloat(getComputedStyle(el).opacity) || 0);
      expect(zoomStageOpacity).toBeGreaterThanOrEqual(0.95);

      const firstSlideOpacity = await chamber
        .locator('[data-testid="writing-chamber-slide"]')
        .first()
        .evaluate((el) => Number.parseFloat(getComputedStyle(el).opacity) || 0);
      expect(firstSlideOpacity).toBeGreaterThanOrEqual(0.95);

      // Screen-reader accessible text must not be empty or rely on aria-label on <p>
      const accessibleQuote = await chamber
        .locator('[data-testid="writing-chamber-slide"]')
        .first()
        .locator('a')
        .innerText();
      expect(accessibleQuote.trim().length).toBeGreaterThan(5);
    }

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);

    // Click focal manuscript link into /writing/[slug]
    await chamber.locator('[data-testid="writing-chamber-slide"][data-active="true"] a').first().click();
    await expect(page).toHaveURL(/\/writing\/.+/, { timeout: 15000 });
    await expect(page.locator('article h1')).toBeVisible({ timeout: 15000 });
  });
});
