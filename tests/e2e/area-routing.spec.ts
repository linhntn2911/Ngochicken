import { expect, test } from '@playwright/test';

test.describe('Admin area routing & protection', () => {
  test('redirects unauthenticated visitors from /admin/orders to /staff/login', async ({
    page,
  }) => {
    for (const width of [768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/admin/orders');

      await expect(page).toHaveURL(/\/staff\/login/);
      await expect(page.getByRole('heading', { name: 'Đăng nhập Quản trị' })).toBeVisible();

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(hasOverflow).toBe(false);
    }
  });
});
