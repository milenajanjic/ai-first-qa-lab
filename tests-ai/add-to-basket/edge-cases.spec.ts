// spec: specs/02-add-to-basket.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Add to basket', () => {
  test('Empty basket and limited-stock product edge cases', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    const basketButton = page.getByRole('button', { name: 'Show the shopping cart' });

    // 1. Open the basket without adding anything
    await basketButton.click();
    await expect(page.getByRole('heading', { name: 'Your Basket (anonymous)' })).toBeVisible();
    await expect(page.getByRole('row')).toHaveCount(1); // only the (empty) header row, no product rows
    await expect(page.getByText('Total Price: 0¤')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Checkout' })).toBeDisabled();

    // 2. Add 'Best Juice Shop Salesman Artwork' (labelled 'Only 1 left') once, then attempt to add it again
    await page.getByRole('button', { name: 'Back to homepage' }).click();
    const artwork = page.getByRole('article').filter({ hasText: 'Best Juice Shop Salesman Artwork' });
    await expect(artwork.getByText('Only 1 left')).toBeVisible();

    await artwork.getByLabel('Add to Basket').click();
    await expect(page.getByText('Placed Best Juice Shop Salesman Artwork into basket.')).toBeVisible();
    await expect(basketButton).toHaveText(/Your Basket\s*1/);

    // Observed: the second add is rejected with an out-of-stock message; quantity stays at 1 (not exceeding stock)
    await artwork.getByLabel('Add to Basket').click();
    await expect(page.getByText('We are out of stock! Sorry for the inconvenience.')).toBeVisible();
    await expect(basketButton).toHaveText(/Your Basket\s*1/);

    await basketButton.click();
    const rows = page.getByRole('row').filter({ hasText: 'Best Juice Shop Salesman Artwork' });
    await expect(rows).toHaveCount(1);
    await expect(rows.getByRole('cell', { name: '1', exact: true })).toBeVisible();
    await expect(page.getByText('Total Price: 5000¤')).toBeVisible();
  });
});
