import { test, expect } from '@playwright/test';

test.describe('Solid Black Kinetic Primitives', () => {
  test('uses solid #000000 background with no AmbientBackdrop', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-testid="ambient-backdrop"]')).toHaveCount(0);

    const bgColor = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bgColor).toBe('rgb(0, 0, 0)');
  });

  test('KineticLine, ZoomAperture, SpotlightText, and BrushReveal stay visible under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const kineticCount = await page.locator('[data-testid="kinetic-line"]').count();
    expect(kineticCount).toBeGreaterThan(0);

    const zoomCount = await page.locator('[data-testid="zoom-aperture"]').count();
    expect(zoomCount).toBeGreaterThan(0);

    for (const selector of [
      '[data-testid="kinetic-line"]',
      '[data-testid="spotlight-text"]',
      '[data-testid="brush-reveal"]',
    ]) {
      const els = page.locator(selector);
      const count = await els.count();
      expect(count).toBeGreaterThan(0);
      for (let i = 0; i < count; i++) {
        const opacity = await els.nth(i).evaluate((el) => getComputedStyle(el).opacity);
        expect(opacity).toBe('1');
      }
    }
  });
});
