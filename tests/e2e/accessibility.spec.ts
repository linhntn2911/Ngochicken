import { expect, test } from '@playwright/test';

test.describe('Accessibility baseline', () => {
  test('supports keyboard skip-to-content and visible focus', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');

    await page.keyboard.press('Tab');
    const skipLink = page.getByRole('link', { name: 'Chuyển tới nội dung chính' });
    await expect(skipLink).toBeFocused();

    await page.keyboard.press('Enter');
    await expect(page.locator('#main-content')).toBeFocused();
  });

  test('respects reduced-motion preference without breaking navigation', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Ngô Chicken/i })).toBeVisible();
  });
});
