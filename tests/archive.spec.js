import { test, expect } from '@playwright/test';

const ROUTES = ['/', '/work', '/films', '/photography', '/writing', '/notes', '/not-yet', '/about'];

test.describe('Living Archive baseline and overflow checks', () => {
  for (const route of ROUTES) {
    test(`route ${route} renders cleanly without errors or horizontal overflow`, async ({ page }) => {
      const pageErrors = [];
      const consoleErrors = [];
      page.on('pageerror', (err) => pageErrors.push(err.message));
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });

      const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
      expect(response?.status()).toBeLessThan(400);

      await page.waitForTimeout(400);
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });
      expect(overflow).toBe(false);
      expect(pageErrors).toEqual([]);
      expect(consoleErrors).toEqual([]);
    });
  }
});
