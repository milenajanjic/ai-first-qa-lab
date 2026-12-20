// spec: specs/02-add-to-basket.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Add to basket', () => {
  test('Basket persists across navigation and reload within the same session', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    const basketButton = page.getByRole('button', { name: 'Show the shopping cart' });

    // 1. Add a product, navigate to the home page via 'Back to homepage', then reload the page
    await page
      .getByRole('article')
      .filter({ hasText: 'Apple Juice (1000ml) 1.99¤' })
      .getByLabel('Add to Basket')
      .click();
    await expect(page.getByText('Placed Apple Juice (1000ml) into basket.')).toBeVisible();
    await expect(basketButton).toHaveText(/Your Basket\s*1$/);

    await basketButton.click();
    await expect(page.getByRole('heading', { name: 'Your Basket (anonymous)' })).toBeVisible();

    await page.getByRole('button', { name: 'Back to homepage' }).click();
    await expect(page).toHaveURL(/#\/search/);

    await page.reload();

    // expect: header counter still shows 1
    await expect(basketButton).toHaveText(/Your Basket\s*1$/);

    // 2. Open the basket
    await basketButton.click();

    // expect: the product is still listed with quantity 1
    await expect(page.getByRole('heading', { name: 'Your Basket (anonymous)' })).toBeVisible();
    const row = page.getByRole('row').filter({ hasText: 'Apple Juice (1000ml)' });
    await expect(row).toHaveCount(1);
    await expect(row.getByRole('cell', { name: '1', exact: true })).toBeVisible();
    await expect(row.getByRole('cell', { name: '1.99¤' })).toBeVisible();
    await expect(page.getByText('Total Price: 1.99¤')).toBeVisible();
  });
});
