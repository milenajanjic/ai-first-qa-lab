// spec: specs/01-search.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Product Search', () => {
  test('Direct URL search and reload persistence', async ({ page }) => {
    const expectApple = async () => {
      await expect(page.getByText('Search Results - apple')).toBeVisible();
      await expect(page.getByRole('img', { name: 'Apple Juice (1000ml)', exact: true })).toBeVisible();
      await expect(page.getByRole('img', { name: 'Apple Pomace', exact: true })).toBeVisible();
      await expect(page.getByRole('img', { name: 'Pineapple Juice (1000ml)', exact: true })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Click for more information about the product' })).toHaveCount(3);
    };

       // 1. Navigate directly to /#/search?q=apple, then reload.
    await page.goto('/#/search?q=apple');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();
    await expect(page.getByText('Pineapple Juice (1000ml)').first()).toBeVisible();
    await expectApple();

    await page.reload();
    await expect(page.getByText('Pineapple Juice (1000ml)').first()).toBeVisible();
    await expect(page).toHaveURL(/#\/search\?q=apple$/);
    await expectApple();
  });
});
