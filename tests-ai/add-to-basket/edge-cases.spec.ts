// spec: specs/02-add-to-basket.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Add to basket', () => {
  test('Empty basket shows no products and a zero total', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    const basketButton = page.getByRole('button', { name: 'Show the shopping cart' });

    // 1. Open the basket without adding anything
    await basketButton.click();
    await expect(page.getByRole('heading', { name: 'Your Basket (anonymous)' })).toBeVisible();
    await expect(page.getByRole('row')).toHaveCount(1); // the header row only, no product rows
    await expect(page.getByText('Total Price: 0¤')).toBeVisible();
    // Zero-count check is meaningful: the heading and total above prove the page rendered
    await expect(page.getByText(/error/i)).toHaveCount(0);
  });

  test('Limited-stock product cannot be added beyond stock', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    const basketButton = page.getByRole('button', { name: 'Show the shopping cart' });

    // 2. Add 'Best Juice Shop Salesman Artwork' (labelled 'Only 1 left') once, then attempt to add it again
    const artwork = page.getByRole('article').filter({ hasText: 'Best Juice Shop Salesman Artwork' });
    await expect(artwork.getByText('Only 1 left')).toBeVisible();
    const cardText = (await artwork.textContent()) ?? '';
    const price = cardText.match(/(\d+(?:\.\d+)?)¤/)?.[1];
    expect(price).toBeDefined();

    await artwork.getByLabel('Add to Basket').click();
    await expect(page.getByText('Placed Best Juice Shop Salesman Artwork into basket.')).toBeVisible();
    await expect(basketButton).toHaveText(/Your Basket\s*1$/);

    // Expected per plan: the second add is rejected with an error message or the quantity is capped.
    // The app shows an out-of-stock message and the quantity stays at 1 (not exceeding stock).
    await artwork.getByLabel('Add to Basket').click();
    await expect(page.getByText(/out of stock/i)).toBeVisible();
    await expect(basketButton).toHaveText(/Your Basket\s*1$/);

    await basketButton.click();
    const rows = page.getByRole('row').filter({ hasText: 'Best Juice Shop Salesman Artwork' });
    await expect(rows).toHaveCount(1);
    await expect(rows.getByRole('cell', { name: '1', exact: true })).toBeVisible();
    await expect(page.getByText(`Total Price: ${price}¤`)).toBeVisible();
  });
});
