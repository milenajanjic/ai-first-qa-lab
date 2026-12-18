// spec: Product Search
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Product Search', () => {
  test('Search is case-insensitive', async ({ page }) => {
    await page.goto('/');

    // Dismiss cookie banner if visible
    const dismiss = page.getByRole('button', { name: 'dismiss cookie message' });
    if (await dismiss.isVisible()) {
      await dismiss.click();
    }

    const products = ['Apple Juice (1000ml)', 'Apple Pomace', 'Pineapple Juice (1000ml)'];

    // 1. Search for 'APPLE', then search again for 'apple'.
    await page.getByRole('button', { name: 'Open search' }).click();
    const searchBox = page.getByRole('textbox');
    for (const term of ['APPLE', 'apple']) {
      await searchBox.fill(term);
      await searchBox.press('Enter');
      await expect(page).toHaveURL(new RegExp(`search\\?q=${term}$`));

      // expect: both searches return the same 3 products
      for (const name of products) {
        await expect(page.getByRole('img', { name, exact: true })).toBeVisible();
      }
      await expect(page.getByRole('article')).toHaveCount(3);
    }
  });
});
