import { test, expect } from '@playwright/test';

test.describe('Inner Pages Solid-Black Kinetic Interactions', () => {
  test('/photography switches Staggered 3D Stream and Contact Grid and opens LighttableModal', async ({ page }) => {
    await page.goto('/photography', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-hydrated="true"]')).toBeAttached({ timeout: 20000 });
    const firstTrigger = page.locator('[data-testid="photo-trigger"]').first();
    await expect(firstTrigger).toBeVisible();

    const gridBtn = page.locator('[data-testid="photo-mode-grid"]');
    await gridBtn.click();
    await expect(page.locator('[data-view-mode="grid"]')).toBeAttached();

    await firstTrigger.click();
    const modal = page.locator('[data-testid="lighttable-modal"]');
    await expect(modal).toBeVisible();

    const isPortaledOutOfMain = await modal.evaluate((el) => el.closest('main') === null);
    expect(isPortaledOutOfMain).toBe(true);

    const nextBtn = modal.getByRole('button', { name: /NEXT/i });
    await nextBtn.click();
    await expect(nextBtn).toBeFocused();

    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      const focusInsideModal = await modal.evaluate((el) => el.contains(document.activeElement));
      expect(focusInsideModal).toBe(true);
    }

    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
  });

  test('/work mounts KineticLine, Hemispherical Stacks dossier, and category filters without AmbientBackdrop', async ({ page }) => {
    await page.goto('/work', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-testid="ambient-backdrop"]')).toHaveCount(0);
    await expect(page.locator('[data-testid="kinetic-line"]').first()).toBeVisible();
    await expect(page.locator('[data-testid="work-row"]').first()).toBeVisible();

    const researchFilter = page.locator('[data-testid="work-filter-research"]');
    if ((await researchFilter.count()) > 0) {
      await researchFilter.click();
      await expect(page.locator('[data-testid="work-row"]').first()).toBeVisible();
    }
  });

  test('/writing renders Soft Labor form filters and interactive manuscript rows', async ({ page }) => {
    await page.goto('/writing', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-testid="writing-row"]').first()).toBeVisible();
    const essayTab = page.locator('[data-testid="writing-filter-essay"]');
    if ((await essayTab.count()) > 0) {
      await essayTab.click();
      await expect(page.locator('[data-testid="writing-row"]').first()).toBeVisible();
    }
  });

  test('/notes and /not-yet render cleanly with zero horizontal overflow', async ({ page }) => {
    for (const route of ['/notes', '/not-yet']) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow).toBe(false);
    }
  });

  test('/about renders BioGlyphPortrait with photo toggle and interactive bio keywords', async ({ page }) => {
    await page.goto('/about', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-testid="bio-glyph-portrait"]')).toBeVisible();
    const modeToggle = page.locator('[data-testid="bio-mode-toggle"]');
    if ((await modeToggle.count()) > 0) {
      await modeToggle.click();
      await expect(page.locator('[data-testid="zoom-aperture"]').first()).toBeVisible();
    }
    const keywordCount = await page.locator('[data-testid="about-keyword"]').count();
    expect(keywordCount).toBeGreaterThan(0);
  });
});
