import { expect, test } from '@playwright/test';

test.describe('Customer mobile viewport', () => {
  test('renders customer shell without horizontal overflow at 360px and 430px', async ({
    page,
  }) => {
    for (const width of [360, 430]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(hasOverflow).toBe(false);
    }
  });
});
