import { test, expect } from '@playwright/test';

const PRESERVED_PHRASES = [
  '02:17 AM / UNKNOWN / 2026',
  'If any of this makes sense,',
  'Anyway, here we are.',
  "that's about it.",
];

test.describe('Home Solid-Black Kinetic Cinema', () => {
  test('preserves all signature phrases and mounts KineticLine, ZoomAperture, SpotlightText, and ReelTelemetry', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('heading', { name: 'YASHVIR' })).toBeVisible();
    for (const phrase of PRESERVED_PHRASES) {
      await expect(page.locator('main').getByText(phrase, { exact: false })).toBeVisible();
    }

    await expect(page.locator('[data-testid="ambient-backdrop"]')).toHaveCount(0);
    await expect(page.locator('[data-testid="reel-telemetry"]')).toBeVisible();

    expect(await page.locator('[data-testid="kinetic-line"]').count()).toBeGreaterThanOrEqual(2);
    expect(await page.locator('[data-testid="zoom-aperture"]').count()).toBeGreaterThanOrEqual(4);
    expect(await page.locator('[data-testid="spotlight-text"]').count()).toBeGreaterThanOrEqual(2);
    expect(await page.locator('[data-testid="brush-reveal"]').count()).toBeGreaterThanOrEqual(2);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
  });
});
