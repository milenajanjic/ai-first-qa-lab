// spec: specs/02-add-to-basket.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Add to basket', () => {
  test('Add a product from a later page and a high-priced product', async ({ page }) => {
    // KNOWN BUG: the basket page shows the raw floating-point sum (92.97999999999999¤) instead of a rounded total (92.98¤). Remove test.fail() when the display bug is fixed.
    test.fail();

    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    const basketButton = page.getByRole('button', { name: 'Show the shopping cart' });

    // 1. Add 'Fruit Press' (89.99¤) on page 1, go to next page and add the first product listed there
    await page
      .getByRole('article')
      .filter({ hasText: 'Fruit Press 89.99¤' })
      .getByLabel('Add to Basket')
      .click();
    await expect(page.getByText('Placed Fruit Press into basket.')).toBeVisible();
    await expect(basketButton).toHaveText(/Your Basket\s*1$/);

    await page.getByRole('button', { name: 'Next page' }).click();
    await expect(page.getByText('16 – 30 of 46')).toBeVisible();

    const lemon = page.getByRole('article').filter({ hasText: 'Lemon Juice (500ml)' });
    await expect(lemon).toHaveCount(1);
    await expect(lemon).toContainText('2.99¤');
    await lemon.getByLabel('Add to Basket').click();
    await expect(page.getByText('Placed Lemon Juice (500ml) into basket.')).toBeVisible();
    await expect(basketButton).toHaveText(/Your Basket\s*2$/);

    // 2. Open the basket
    await basketButton.click();
    await expect(page.getByRole('heading', { name: 'Your Basket (anonymous)' })).toBeVisible();

    const products = [
      { name: 'Fruit Press', price: '89.99¤' },
      { name: 'Lemon Juice (500ml)', price: '2.99¤' },
    ];
    for (const product of products) {
      const row = page.getByRole('row').filter({ hasText: product.name });
      await expect(row).toHaveCount(1);
      await expect(row.getByRole('cell', { name: '1', exact: true })).toBeVisible();
      await expect(row.getByRole('cell', { name: product.price })).toBeVisible();
    }
    await expect(page.getByText('Total Price: 92.98¤')).toBeVisible();
  });
});
