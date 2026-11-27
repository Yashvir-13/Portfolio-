import { test, expect } from '@playwright/test';

test.describe('Core 3D Stage and Motion Primitives', () => {
  test('renders non-blocking NoirStageCanvas on /', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const stage = page.locator('[data-testid="noir-stage"]');
    await expect(stage).toBeAttached({ timeout: 10000 });
    const pointerEvents = await stage.evaluate((el) => getComputedStyle(el).pointerEvents);
    expect(pointerEvents).toBe('none');
  });

  test('BrushReveal elements remain visible under prefers-reduced-motion: reduce', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const reveals = page.locator('[data-testid="brush-reveal"]');
    const count = await reveals.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const opacity = await reveals.nth(i).evaluate((el) => getComputedStyle(el).opacity);
      expect(opacity).toBe('1');
    }
  });
});
