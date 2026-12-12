import { test, expect } from '@playwright/test';

test.describe('Inner Pages Solid-Black Kinetic Interactions', () => {
  test('/photography opens LighttableModal on click and closes on Escape', async ({ page }) => {
    await page.goto('/photography', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-hydrated="true"]')).toBeAttached({ timeout: 20000 });
    const firstTrigger = page.locator('[data-testid="photo-trigger"]').first();
    await expect(firstTrigger).toBeVisible();

    await firstTrigger.click();
    const modal = page.locator('[data-testid="lighttable-modal"]');
    await expect(modal).toBeVisible();

    const isPortaledOutOfMain = await modal.evaluate((el) => el.closest('main') === null);
    expect(isPortaledOutOfMain).toBe(true);

    // Clicking NEXT keeps focus on the NEXT button instead of yanking back to [ESC / CLOSE]
    const nextBtn = modal.getByRole('button', { name: /NEXT/i });
    await nextBtn.click();
    await expect(nextBtn).toBeFocused();

    // Tabbing repeatedly stays trapped inside the open LighttableModal
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      const focusInsideModal = await modal.evaluate((el) => el.contains(document.activeElement));
      expect(focusInsideModal).toBe(true);
    }

    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
  });

  test('/work mounts KineticLine heading and interactive artifact rows without AmbientBackdrop', async ({ page }) => {
    await page.goto('/work', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-testid="ambient-backdrop"]')).toHaveCount(0);
    await expect(page.locator('[data-testid="kinetic-line"]').first()).toBeVisible();
    await expect(page.locator('[data-testid="work-row"]').first()).toBeVisible();
  });

  test('/about renders ZoomAperture portrait without WebGL canvas and provides interactive bio keywords', async ({ page }) => {
    await page.goto('/about', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('main canvas')).toHaveCount(0);
    await expect(page.locator('[data-testid="zoom-aperture"]').first()).toBeVisible();
    const keywordCount = await page.locator('[data-testid="about-keyword"]').count();
    expect(keywordCount).toBeGreaterThan(0);
  });
});
