import { test, expect } from '@playwright/test';

const PRESERVED_PHRASES = [
  '02:17 AM / UNKNOWN / 2026',
  'If any of this makes sense,',
  'Anyway, here we are.',
  "that's about it.",
];

test.describe('Home 2.5D Cinema Showcase', () => {
  test('preserves all signature phrases, mounts SpotlightText, and sets AmbientBackdrop plate', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('heading', { name: 'YASHVIR' })).toBeVisible();
    for (const phrase of PRESERVED_PHRASES) {
      await expect(page.locator('main').getByText(phrase, { exact: false })).toBeVisible();
    }

    const spotlightCount = await page.locator('[data-testid="spotlight-text"]').count();
    expect(spotlightCount).toBeGreaterThanOrEqual(2);

    const brushCount = await page.locator('[data-testid="brush-reveal"]').count();
    expect(brushCount).toBeGreaterThanOrEqual(2);

    const backdropImg = page.locator('[data-testid="ambient-backdrop"] img');
    await expect(backdropImg).toHaveCount(1);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
  });
});
