import { test, expect } from '@playwright/test';

test.describe('Pure 2.5D Editorial Primitives', () => {
  test('mounts non-blocking AmbientBackdrop without 3D noir-stage', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-testid="noir-stage"]')).toHaveCount(0);

    const backdrop = page.locator('[data-testid="ambient-backdrop"]');
    await expect(backdrop).toBeAttached({ timeout: 10000 });
    const pointerEvents = await backdrop.evaluate((el) => getComputedStyle(el).pointerEvents);
    expect(pointerEvents).toBe('none');
  });

  test('SpotlightText and BrushReveal remain visible under prefers-reduced-motion: reduce', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const spotlights = page.locator('[data-testid="spotlight-text"]');
    const sCount = await spotlights.count();
    expect(sCount).toBeGreaterThan(0);
    for (let i = 0; i < sCount; i++) {
      const opacity = await spotlights.nth(i).evaluate((el) => getComputedStyle(el).opacity);
      expect(opacity).toBe('1');
    }

    const brushes = page.locator('[data-testid="brush-reveal"]');
    const bCount = await brushes.count();
    expect(bCount).toBeGreaterThan(0);
    for (let i = 0; i < bCount; i++) {
      const opacity = await brushes.nth(i).evaluate((el) => getComputedStyle(el).opacity);
      expect(opacity).toBe('1');
    }
  });
});
