// spec: specs/06-basket-quantity.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Basket quantity and removal', () => {
  test('Decrease quantity updates quantity and total', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Add Apple Juice, open basket, click plus twice (quantity 3, total 5.97¤).
    await page.getByRole('article').filter({ hasText: 'Apple Juice (1000ml) 1.99¤' }).getByLabel('Add to Basket').click();
    await expect(page.getByText('Placed Apple Juice (1000ml) into basket.')).toBeVisible();
    await page.getByRole('button', { name: 'Show the shopping cart' }).click();

    const juiceRow = page.getByRole('row', { name: /Apple Juice/ });
    const plusButton = juiceRow.getByRole('button').nth(1);
    const minusButton = juiceRow.getByRole('button').first();

    await plusButton.click();
    await expect(juiceRow.getByRole('cell', { name: '2', exact: true })).toBeVisible();
    await plusButton.click();
    await expect(juiceRow.getByRole('cell', { name: '3', exact: true })).toBeVisible();
    await expect(page.getByText('Total Price: 5.97¤')).toBeVisible();

    // 2. Click the minus button once.
    await minusButton.click();
    await expect(juiceRow.getByRole('cell', { name: '2', exact: true })).toBeVisible();
    await expect(page.getByText('Total Price: 3.98¤')).toBeVisible();

    // 3. Click the minus button again.
    await minusButton.click();
    await expect(juiceRow.getByRole('cell', { name: '1', exact: true })).toBeVisible();
    await expect(page.getByText('Total Price: 1.99¤')).toBeVisible();
  });
});
