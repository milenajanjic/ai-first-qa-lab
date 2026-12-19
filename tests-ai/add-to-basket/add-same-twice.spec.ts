// spec: specs/02-add-to-basket.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Add to basket', () => {
  test('Adding the same product twice increases quantity', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    const basketButton = page.getByRole('button', { name: 'Show the shopping cart' });
    const addButton = page
      .getByRole('article')
      .filter({ hasText: 'Apple Juice (1000ml) 1.99¤' })
      .getByLabel('Add to Basket');
    const confirmation = page.getByText('Placed Apple Juice (1000ml) into basket.');
    // Snackbar close button (verified with codegen; exact: true so it can't match "Next page")
    const closeSnackbar = page.getByRole('button', { name: 'X', exact: true });

    // 1. Click 'Add to Basket' on 'Apple Juice (1000ml)' twice (wait for each confirmation)
    await addButton.click();
    await expect(confirmation).toBeVisible();
    await expect(basketButton).toHaveText(/Your Basket\s*1$/);

    // Close the first confirmation so the second one is provably new
    await closeSnackbar.click();
    await expect(confirmation).toBeHidden();

    await addButton.click();
    await expect(confirmation).toBeVisible();
    await expect(basketButton).toHaveText(/Your Basket\s*2$/);

    // 2. Open the basket
    await basketButton.click();
    await expect(page.getByRole('heading', { name: 'Your Basket (anonymous)' })).toBeVisible();

    const rows = page.getByRole('row').filter({ hasText: 'Apple Juice (1000ml)' });
    await expect(rows).toHaveCount(1);
    // Quantity cell shows 2; the price column shows the unit price (1.99¤), not the line price
    await expect(rows.getByRole('cell', { name: '2', exact: true })).toBeVisible();
    await expect(rows.getByRole('cell', { name: '1.99¤' })).toBeVisible();
    await expect(page.getByText('Total Price: 3.98¤')).toBeVisible();
  });
});