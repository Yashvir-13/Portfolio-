import { test, expect } from '@playwright/test';

const PRESERVED_PHRASES = [
  '02:17 AM / UNKNOWN / 2026',
  'If any of this makes sense,',
  'Anyway, here we are.',
  "that's about it.",
];

test.describe('Home Nocturnal Tape Reel, SEO & LCP', () => {
  test('preserves all phrases, mounts horizontal reels, 4 works, SEO canonical/JSON-LD, and high-priority LCP', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('heading', { name: 'YASHVIR' })).toBeVisible();
    for (const phrase of PRESERVED_PHRASES) {
      await expect(page.locator('main').getByText(phrase, { exact: false })).toBeVisible();
    }

    await expect(page.locator('[data-shot="4"]')).toBeVisible();
    await expect(page.locator('[data-shot="6"]')).toBeVisible();
    await expect(page.locator('[data-shot="8"]')).toBeVisible();
    await expect(page.locator('[data-shot="9"]')).toBeVisible();
    expect(await page.locator('[data-testid="featured-work-card"]').count()).toBeGreaterThanOrEqual(4);

    // Shot 08 contact-sheet frames must have non-zero bounding boxes (prevents collapsed fill wrapper)
    const shot8Boxes = await page.locator('[data-shot="8"] img').evaluateAll((imgs) =>
      imgs.map((el) => {
        const r = el.getBoundingClientRect();
        return { width: r.width, height: r.height };
      })
    );
    expect(shot8Boxes.length).toBe(2);
    for (const box of shot8Boxes) {
      expect(box.width).toBeGreaterThan(100);
      expect(box.height).toBeGreaterThan(100);
    }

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

    // External images must never be proxied through /_next/image (prevents Neon Storage 500 timeouts)
    const proxiedExternal = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('img'))
        .map((img) => img.getAttribute('src') || '')
        .filter((src) => src.includes('/_next/image') && decodeURIComponent(src).includes('https://'));
    });
    expect(proxiedExternal).toEqual([]);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
  });

  test('CinemaLeader renders on initial load and dismisses cleanly', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const leader = page.locator('[data-testid="cinema-leader"]');
    await expect(leader).toBeAttached({ timeout: 3000 });
    await expect(leader).toBeHidden({ timeout: 5000 });
  });
});
