import { test, expect } from '@playwright/test';

const PRESERVED_PHRASES = [
  '02:17 AM',
  'If any of this makes sense,',
  'Anyway, here we are.',
  "that's about it.",
];

test.describe('Home Darkroom Table, Spatial Index, SEO & LCP', () => {
  test('preserves signature phrases, mounts 5-beat Darkroom Index, SEO canonical/JSON-LD, and high-priority LCP', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('heading', { name: 'YASHVIR' })).toBeVisible();
    for (const phrase of PRESERVED_PHRASES) {
      await expect(page.locator('main').getByText(phrase, { exact: false }).first()).toBeVisible();
    }

    await expect(page.locator('[data-testid="opening-threshold"]')).toBeVisible();
    await expect(page.locator('[data-testid="project-spatial-index"]')).toBeVisible();
    await expect(page.locator('[data-testid="screening-gate"]')).toBeVisible();
    await expect(page.locator('[data-testid="illuminated-verse"]')).toBeVisible();
    await expect(page.locator('[data-testid="darkroom-proof-cluster"]')).toBeVisible();
    await expect(page.locator('[data-testid="desk-marginalia"]')).toBeVisible();
    await expect(page.locator('[data-testid="project-index-item"]')).toHaveCount(4);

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

  test('Spatial Index switches active project, scattered/clustered photos open Lighttable, and Escape closes it', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-testid="project-spatial-index"]')).toBeVisible();

    const projectBtns = page.locator('[data-testid="project-index-item"]');
    await expect(projectBtns).toHaveCount(4);
    await projectBtns.nth(1).click();
    await expect(page.locator('[data-testid="active-project-title"]')).toContainText('Fathom');

    await expect(page.locator('[data-testid="darkroom-proof-cluster"]')).toBeVisible();
    const firstProofTrigger = page.locator('[data-testid="darkroom-proof-cluster"] [data-testid="photo-trigger"]').first();
    await firstProofTrigger.click();
    await expect(page.locator('[data-testid="lighttable-modal"]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-testid="lighttable-modal"]')).toBeHidden();

    const toggle = page.locator('[data-testid="scatter-gather-toggle"]');
    if (await toggle.isVisible()) {
      await toggle.click();
      await expect(toggle).toContainText('SCATTER PRINTS');
      await page.locator('[data-testid="darkroom-proof-cluster"] [data-testid="photo-trigger"]').last().click();
      await expect(page.locator('[data-testid="lighttable-modal"]')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('[data-testid="lighttable-modal"]')).toBeHidden();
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
