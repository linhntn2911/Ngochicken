import { expect, test } from '@playwright/test';

test.describe('Public table QR entry', () => {
  test('shows neutral QR guidance on / without token', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');
    await expect(page.getByText('Chờ quét QR bàn')).toBeVisible();
  });
});
