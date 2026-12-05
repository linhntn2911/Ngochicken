import { expect, test } from '@playwright/test';

test.describe('Staff auth & public access', () => {
  test('allows customer public page without login while protecting /admin', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Gọi món tại bàn Ngô Chicken/i })).toBeVisible();

    await page.goto('/admin');
    await expect(page).toHaveURL(/\/staff\/login/);
    await expect(page.getByRole('heading', { name: 'Đăng nhập Quản trị' })).toBeVisible();
  });
});
