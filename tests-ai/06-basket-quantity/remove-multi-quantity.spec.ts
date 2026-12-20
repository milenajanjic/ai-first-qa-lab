// spec: specs/06-basket-quantity.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Basket quantity and removal', () => {
  test('Remove a product with quantity greater than 1', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Add Apple Juice and Apple Pomace, open basket, increase Apple Juice to 3, then click its trash button.
    await page.getByRole('article').filter({ hasText: 'Apple Juice (1000ml) 1.99¤' }).getByLabel('Add to Basket').click();
    await expect(page.getByText('Placed Apple Juice (1000ml) into basket.')).toBeVisible();
    await page.getByRole('article').filter({ hasText: 'Apple Pomace 0.89¤' }).getByLabel('Add to Basket').click();
    await expect(page.getByText('Placed Apple Pomace into basket.')).toBeVisible();
    await page.getByRole('button', { name: 'Show the shopping cart' }).click();

    const juiceRow = page.getByRole('row', { name: /Apple Juice/ });
    const pomaceRow = page.getByRole('row', { name: /Apple Pomace/ });
    const plusButton = juiceRow.getByRole('button').nth(1);

    await plusButton.click();
    await expect(juiceRow.getByRole('cell', { name: '2', exact: true })).toBeVisible();
    await plusButton.click();
    await expect(juiceRow.getByRole('cell', { name: '3', exact: true })).toBeVisible();

    await juiceRow.getByRole('button').last().click();
    await expect(juiceRow).toHaveCount(0);
    await expect(pomaceRow).toBeVisible();
    await expect(page.getByText('Total Price: 0.89¤')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Show the shopping cart' })).toHaveText(/Your Basket\s*1\s*$/);

    // Reload: removal must be persisted on the server
    await page.reload();
    await expect(pomaceRow).toBeVisible();
    await expect(juiceRow).toHaveCount(0);
    await expect(page.getByText('Total Price: 0.89¤')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Show the shopping cart' })).toHaveText(/Your Basket\s*1\s*$/);
  });
});
