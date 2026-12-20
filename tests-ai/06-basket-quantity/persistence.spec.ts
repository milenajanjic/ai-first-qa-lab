// spec: specs/06-basket-quantity.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Basket quantity and removal', () => {
  test('Quantity changes persist after reload and navigation', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Add Apple Juice and Apple Pomace, open basket, increase Apple Juice to 3, remove Apple Pomace.
    await page.getByRole('article').filter({ hasText: 'Apple Juice (1000ml) 1.99¤' }).getByLabel('Add to Basket').click();
    await page.getByRole('article').filter({ hasText: 'Apple Pomace 0.89¤' }).getByLabel('Add to Basket').click();
    await page.getByRole('button', { name: 'Show the shopping cart' }).click();
    await expect(page).toHaveURL(/#\/basket/);

    const juiceRow = page.getByRole('row').filter({ hasText: 'Apple Juice (1000ml)' });
    const pomaceRow = page.getByRole('row').filter({ hasText: 'Apple Pomace' });
    const juicePlus = juiceRow.getByRole('button').nth(1);

    await expect(juiceRow.getByRole('cell', { name: '1', exact: true })).toBeVisible();
    await juicePlus.click();
    await expect(juiceRow.getByRole('cell', { name: '2', exact: true })).toBeVisible();
    await juicePlus.click();
    await expect(juiceRow.getByRole('cell', { name: '3', exact: true })).toBeVisible();

    await pomaceRow.getByRole('button').nth(2).click();
    await expect(pomaceRow).toHaveCount(0);
    await expect(juiceRow.getByRole('cell', { name: '3', exact: true })).toBeVisible();
    await expect(page.getByText('Total Price: 5.97¤')).toBeVisible();

    // 2. Reload the page, and separately navigate to home and back to the basket.
    await page.reload();
    await expect(juiceRow.getByRole('cell', { name: '3', exact: true })).toBeVisible();
    await expect(pomaceRow).toHaveCount(0);
    await expect(page.getByText('Total Price: 5.97¤')).toBeVisible();

    await page.getByRole('button', { name: 'Back to homepage' }).click();
    await page.getByRole('button', { name: 'Show the shopping cart' }).click();
    await expect(page).toHaveURL(/#\/basket/);
    await expect(juiceRow.getByRole('cell', { name: '3', exact: true })).toBeVisible();
    await expect(pomaceRow).toHaveCount(0);
    await expect(page.getByText('Total Price: 5.97¤')).toBeVisible();
  });
});
