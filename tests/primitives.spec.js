import { test, expect } from '@playwright/test';

test.describe('Solid Black Kinetic & Entry Primitives', () => {
  test('uses solid #000000 background and skips CinemaLeader under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const bgColor = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bgColor).toBe('rgb(0, 0, 0)');

    await expect(page.locator('[data-testid="cinema-leader"]')).toHaveCount(0);
  });

  test('ScrubType, KineticLine, and ZoomAperture stay visible under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    expect(await page.locator('[data-testid="scrub-type"]').count()).toBeGreaterThan(0);
    expect(await page.locator('[data-testid="zoom-aperture"]').count()).toBeGreaterThan(0);

    for (const selector of ['[data-testid="scrub-type"]', '[data-testid="kinetic-line"]']) {
      const els = page.locator(selector);
      const count = await els.count();
      expect(count).toBeGreaterThan(0);
      for (let i = 0; i < count; i++) {
        const opacity = await els.nth(i).evaluate((el) => getComputedStyle(el).opacity);
        expect(opacity).toBe('1');
      }
    }

    await page.goto('/notes', { waitUntil: 'domcontentloaded' });
    const spotlight = page.locator('[data-testid="spotlight-text"]').first();
    await expect(spotlight).toBeAttached();
    const sOpacity = await spotlight.evaluate((el) => getComputedStyle(el).opacity);
    expect(sOpacity).toBe('1');
  });

  test('ScrubType and KineticLine wrap whole words without mid-word character splits', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const stats = await page.evaluate(() => {
      const words = Array.from(document.querySelectorAll('[data-word="true"]'));
      const broken = words.filter((word) => {
        const glyphs = Array.from(word.querySelectorAll('span'));
        if (glyphs.length <= 1) return false;
        const tops = glyphs.map((g) => Math.round(g.getBoundingClientRect().top));
        return Math.max(...tops) - Math.min(...tops) > 6;
      });
      return { wordCount: words.length, brokenCount: broken.length };
    });

    expect(stats.wordCount).toBeGreaterThan(0);
    expect(stats.brokenCount).toBe(0);

    const filamentCount = await page.locator('[data-testid="scrub-type"][data-variant="filament"]').count();
    expect(filamentCount).toBeGreaterThan(0);
  });
});
