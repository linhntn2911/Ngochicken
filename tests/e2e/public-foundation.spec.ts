import { expect, test } from '@playwright/test';

const TARGET_WIDTHS = [360, 430, 768, 1280];

test.describe('Public foundation & 404 routes', () => {
  test('renders Vietnamese public page without horizontal overflow across viewports', async ({
    page,
  }) => {
    for (const width of TARGET_WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');

      await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
      await expect(page.getByRole('heading', { name: /Ngô Chicken/i })).toBeVisible();

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(hasOverflow).toBe(false);
    }
  });

  test('supports direct reload on / and renders 404 page for unknown paths', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/duong-dan-khong-ton-tai');

    await expect(page.getByRole('heading', { name: 'Không tìm thấy trang' })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Không tìm thấy trang' })).toBeVisible();

    await page.getByRole('link', { name: 'Quay về trang chính' }).click();
    await expect(page).toHaveURL('/');
  });
});
