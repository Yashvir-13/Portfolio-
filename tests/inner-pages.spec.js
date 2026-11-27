import { test, expect } from '@playwright/test';

test.describe('Inner Pages 2.5D Interactions', () => {
  test('/photography opens LighttableModal on click and closes on Escape', async ({ page }) => {
    await page.goto('/photography', { waitUntil: 'domcontentloaded' });
    const firstTrigger = page.locator('[data-testid="photo-trigger"]').first();
    await expect(firstTrigger).toBeVisible();
    await page.waitForTimeout(450);

    await firstTrigger.click();
    const modal = page.locator('[data-testid="lighttable-modal"]');
    await expect(modal).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
  });

  test('/work swaps AmbientBackdrop plate when hovering an artifact', async ({ page }) => {
    await page.goto('/work', { waitUntil: 'domcontentloaded' });
    const firstRow = page.locator('[data-testid="work-row"]').first();
    await expect(firstRow).toBeVisible();
    await page.waitForTimeout(450);

    await firstRow.hover();
    await expect(page.locator('[data-testid="ambient-backdrop"] img')).toHaveCount(1);
  });

  test('/about renders portrait without WebGL canvas and provides interactive bio keywords', async ({ page }) => {
    await page.goto('/about', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('main canvas')).toHaveCount(0);
    const keywordCount = await page.locator('[data-testid="about-keyword"]').count();
    expect(keywordCount).toBeGreaterThan(0);
  });
});
