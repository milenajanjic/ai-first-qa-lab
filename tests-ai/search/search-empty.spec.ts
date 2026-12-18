// spec: specs/01-search.md
// seed: tests-ai/seed.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Product Search', () => {
  test('Edge: empty search submission', async ({ page }) => {
    await page.goto('/');

    // Dismiss cookie banner if it gets in the way
    const cookieBtn = page.getByRole('button', { name: 'dismiss cookie message' });
    if (await cookieBtn.isVisible().catch(() => false)) {
      await cookieBtn.click();
    }

    // 1. Open search and press Enter with an empty textbox.
    await page.getByRole('button', { name: 'Open search' }).click();
    const searchBox = page.getByRole('textbox');
    await expect(searchBox).toBeFocused();
    await expect(searchBox).toHaveValue('');
    await page.keyboard.press('Enter');

    // Observed behavior: no error; app navigates to #/search (empty query)
    // and shows the full product list (first page: 15 of 46 items).
    await expect(page).toHaveURL(/#\/search$/);
    await expect(page.getByText('All Products')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Click for more information about the product' })).toHaveCount(15);
    await expect(page.getByText('1 – 15 of 46')).toBeVisible();
  });
});
