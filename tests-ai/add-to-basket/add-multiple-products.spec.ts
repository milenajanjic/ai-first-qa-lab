// spec: specs/02-add-to-basket.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Add to basket', () => {
  test('Add multiple different products', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    const basketButton = page.getByRole('button', { name: 'Show the shopping cart' });
    const products = [
      { name: 'Apple Juice (1000ml)', price: '1.99¤' },
      { name: 'Apple Pomace', price: '0.89¤' },
      { name: 'Basil Smoothie', price: '2.99¤' },
    ];

    // 1. Add 'Apple Juice (1000ml)', 'Apple Pomace' and 'Basil Smoothie'
    for (const [index, product] of products.entries()) {
      await page
        .getByRole('article')
        .filter({ hasText: `${product.name} ${product.price}` })
        .getByLabel('Add to Basket')
        .click();
      await expect(page.getByText(`Placed ${product.name} into basket.`)).toBeVisible();
      await expect(basketButton).toHaveText(new RegExp(`Your Basket\\s*${index + 1}$`));
    }
    await expect(basketButton).toHaveText(/Your Basket\s*3$/);

    // 2. Open the basket
    await basketButton.click();
    await expect(page.getByRole('heading', { name: 'Your Basket (anonymous)' })).toBeVisible();

    for (const product of products) {
      const row = page.getByRole('row').filter({ hasText: product.name });
      await expect(row).toHaveCount(1);
      await expect(row.getByRole('cell', { name: '1', exact: true })).toBeVisible();
      await expect(row.getByRole('cell', { name: product.price })).toBeVisible();
    }
    await expect(page.getByText('Total Price: 5.87¤')).toBeVisible();
  });
});
