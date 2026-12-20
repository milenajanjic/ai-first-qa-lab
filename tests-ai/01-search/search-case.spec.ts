// spec: specs/01-search.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Product Search', () => {
  test('Search is case-insensitive', async ({ page }) => {
    await page.goto('/');

    // Dismiss welcome dialog and cookie banner (as in seed)
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    const products = ['Apple Juice (1000ml)', 'Apple Pomace', 'Pineapple Juice (1000ml)'];

    // 1. Search for 'APPLE', then search again for 'apple'.
    await page.getByRole('button', { name: 'Open search' }).click();
    const searchBox = page.getByRole('textbox');
    for (const term of ['APPLE', 'apple']) {
      await searchBox.fill(term);
      await searchBox.press('Enter');
      await expect(page).toHaveURL((url) => url.hash === `#/search?q=${term}`);
      await expect(page.getByText(`Search Results - ${term}`)).toBeVisible();

      // expect: both searches return the same 3 products
      for (const name of products) {
        await expect(page.getByRole('img', { name, exact: true })).toBeVisible();
      }
      await expect(page.getByRole('article')).toHaveCount(3);
    }
  });
});
