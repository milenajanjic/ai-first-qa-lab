// spec: specs/06-basket-quantity.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Basket quantity and removal', () => {
  test('Decrease at quantity 1 does not go below 1 (boundary)', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Add Apple Juice and Apple Pomace, open basket, click minus on Apple Juice (quantity 1).
    await page.getByRole('article').filter({ hasText: 'Apple Juice (1000ml) 1.99¤' }).getByLabel('Add to Basket').click();
    await expect(page.getByText('Placed Apple Juice (1000ml) into basket.')).toBeVisible();
    await page.getByRole('article').filter({ hasText: 'Apple Pomace' }).getByLabel('Add to Basket').click();
    await expect(page.getByText('Placed Apple Pomace into basket.')).toBeVisible();
    await page.getByRole('button', { name: 'Show the shopping cart' }).click();

    const juiceRow = page.getByRole('row', { name: /Apple Juice/ });
    const pomaceRow = page.getByRole('row', { name: /Apple Pomace/ });
    await expect(page.getByText('Total Price: 2.88¤')).toBeVisible();

    await juiceRow.getByRole('button').first().click();

    // Intended (confirmed): minus at quantity 1 keeps the item at 1; removing is the trash button's job
    await expect(juiceRow).toBeVisible();
    await expect(pomaceRow).toBeVisible();
    await expect(juiceRow.getByRole('cell', { name: '1', exact: true })).toBeVisible();
    await expect(pomaceRow.getByRole('cell', { name: '1', exact: true })).toBeVisible();
    await expect(page.getByText('Total Price: 2.88¤')).toBeVisible();

    // Reload: a delayed removal or a quantity of 0 on the server would show up here
    await page.reload();
    await expect(juiceRow.getByRole('cell', { name: '1', exact: true })).toBeVisible();
    await expect(pomaceRow.getByRole('cell', { name: '1', exact: true })).toBeVisible();
    await expect(page.getByText('Total Price: 2.88¤')).toBeVisible();
  });
});
