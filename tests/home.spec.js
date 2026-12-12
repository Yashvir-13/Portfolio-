import { test, expect } from '@playwright/test';

const PRESERVED_PHRASES = [
  '02:17 AM',
  'If any of this makes sense,',
  'Anyway, here we are.',
  "that's about it.",
];

test.describe('Home Z-Portal Scrollytelling, SEO & LCP', () => {
  test('preserves signature phrases, mounts 5-beat Z-Portal flow, SEO canonical/JSON-LD, and high-priority LCP', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('heading', { name: 'YASHVIR' })).toBeVisible();
    for (const phrase of PRESERVED_PHRASES) {
      await expect(page.locator('main').getByText(phrase, { exact: false }).first()).toBeVisible();
    }

    await expect(page.locator('[data-testid="opening-threshold"]')).toBeVisible();
    await expect(page.locator('[data-testid="project-portal-tunnel"]')).toBeVisible();
    await expect(page.locator('[data-testid="portal-layer"]')).toHaveCount(4);
    await expect(page.locator('[data-testid="screening-gate"]')).toBeVisible();
    await expect(page.locator('[data-testid="illuminated-verse"]')).toBeVisible();
    await expect(page.locator('[data-testid="darkroom-ribbon-strip"]')).toBeVisible();
    await expect(page.locator('[data-testid="desk-marginalia"]')).toBeVisible();

    // Reduced motion keeps all 4 project portals legible at opacity 1
    const layers = page.locator('[data-testid="portal-layer"]');
    for (let i = 0; i < 4; i++) {
      const opacity = await layers.nth(i).evaluate((el) => getComputedStyle(el).opacity);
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

  test('Scroll-only Doctor Strange Z-Portal advances 01 -> 04 on scroll down and reverses on scroll up', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const portal = page.locator('[data-testid="project-portal-tunnel"]');
    await expect(portal).toBeVisible();

    // At scroll=0, hidden unrevealed sky photo must not trap Tab focus or pointer clicks
    await expect(page.locator('[data-testid="opening-photo-trigger"]')).toHaveAttribute('tabindex', '-1');

    const hud = page.locator('[data-testid="portal-hud"]');
    await expect(hud).toContainText('01 / 04');

    // Wait for HomeShowcase ScrollTrigger.refresh() + fonts so OpeningPortal pin-spacer is settled
    await expect(page.locator('[data-scroll-ready="true"]')).toBeAttached({ timeout: 10000 });

    // Scroll into and through the pinned portal without clicking anything
    const portalStartY = await portal.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return window.scrollY + rect.top;
    });

    const seenStages = new Set();
    for (const offset of [400, 1300, 2300, 3300]) {
      await page.evaluate((y) => window.scrollTo(0, y), portalStartY + offset);
      await page.waitForTimeout(650);
      const hudText = (await hud.innerText()).trim();
      const match = hudText.match(/0([1-4])\s*\/\s*04/);
      if (match) seenStages.add(match[1]);
    }
    expect(seenStages.has('2')).toBe(true);
    expect(seenStages.has('3')).toBe(true);
    expect(seenStages.has('4')).toBe(true);

    // Verify only the focal portal layer is pointer-active
    await expect(page.locator('[data-testid="portal-layer"][data-active="true"]')).toHaveCount(1);

    // Reverse scroll back to the start of the portal tunnel
    await page.evaluate((y) => window.scrollTo(0, y), portalStartY + 100);
    await page.waitForTimeout(650);
    await expect(hud).toContainText('01 / 04');
  });

  test('Optional photo Lighttable opens portaled above nav, Escape restores focus, and footer Contact clears REEL telemetry', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const photoTrigger = page.locator('[data-testid="darkroom-ribbon-strip"] [data-testid="photo-trigger"]').first();
    await photoTrigger.scrollIntoViewIfNeeded();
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
    await expect(leader).toBeAttached({ timeout: 3000 });
    await expect(leader).toBeHidden({ timeout: 4000 });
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
});
