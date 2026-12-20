// spec: specs/06-basket-quantity.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Basket quantity and removal', () => {
  test('Header basket badge reflects quantity changes', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Add Apple Juice, open basket, note badge, click plus twice, then minus once.
    await page.getByRole('article').filter({ hasText: 'Apple Juice (1000ml) 1.99¤' }).getByLabel('Add to Basket').click();
    await expect(page.getByText('Placed Apple Juice (1000ml) into basket.')).toBeVisible();
    const cartButton = page.getByRole('button', { name: 'Show the shopping cart' });
    await cartButton.click();

    const juiceRow = page.getByRole('row', { name: /Apple Juice/ });
    const plusButton = juiceRow.getByRole('button').nth(1);
    const minusButton = juiceRow.getByRole('button').first();

    await expect(juiceRow.getByRole('cell', { name: '1', exact: true })).toBeVisible();
    await expect(cartButton).toHaveText(/Your Basket\s*1\s*$/);

    await plusButton.click();
    await expect(juiceRow.getByRole('cell', { name: '2', exact: true })).toBeVisible();
    await plusButton.click();
    await expect(juiceRow.getByRole('cell', { name: '3', exact: true })).toBeVisible();
    await expect(cartButton).toHaveText(/Your Basket\s*3\s*$/);

    await minusButton.click();
    await expect(juiceRow.getByRole('cell', { name: '2', exact: true })).toBeVisible();
    await expect(cartButton).toHaveText(/Your Basket\s*2\s*$/);
    await expect(page.getByText('Total Price: 3.98¤')).toBeVisible();

    // Reload: the badge (sum of quantities) must match the persisted basket
    await page.reload();
    await expect(juiceRow.getByRole('cell', { name: '2', exact: true })).toBeVisible();
    await expect(cartButton).toHaveText(/Your Basket\s*2\s*$/);
    await expect(page.getByText('Total Price: 3.98¤')).toBeVisible();
  });
});
