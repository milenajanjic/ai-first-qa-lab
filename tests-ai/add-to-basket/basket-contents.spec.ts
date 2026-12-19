// spec: specs/02-add-to-basket.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Add to basket', () => {
  test('Basket shows added product with price and quantity', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Add 'Apple Juice (1000ml)' then click 'Show the shopping cart'
    await page
      .getByRole('article')
      .filter({ hasText: 'Apple Juice (1000ml) 1.99¤' })
      .getByLabel('Add to Basket')
      .click();
    const basketButton = page.getByRole('button', { name: 'Show the shopping cart' });
    await expect(basketButton).toHaveText(/Your Basket\s*1$/);
    await basketButton.click();

    // expect: URL is #/basket and heading is 'Your Basket (anonymous)'
    await expect(page).toHaveURL(/#\/basket/);
    await expect(page.getByRole('heading', { name: 'Your Basket (anonymous)' })).toBeVisible();

    // expect: One row shows name, quantity 1, price 1.99¤
    const row = page.getByRole('row').filter({ hasText: 'Apple Juice (1000ml)' });
    await expect(row).toHaveCount(1);
    await expect(row.getByText('Apple Juice (1000ml)', { exact: true })).toBeVisible();
    await expect(row.getByRole('cell', { name: '1', exact: true })).toBeVisible();
    await expect(row.getByRole('cell', { name: '1.99¤' })).toBeVisible();

    // expect: Total Price displayed
    await expect(page.getByText('Total Price: 1.99¤')).toBeVisible();
  });
});
