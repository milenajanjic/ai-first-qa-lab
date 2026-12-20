// spec: specs/06-basket-quantity.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Basket quantity and removal', () => {
  async function openBasketWithJuice(page) {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();
    await page.getByRole('article').filter({ hasText: 'Apple Juice (1000ml) 1.99¤' }).getByLabel('Add to Basket').click();
    await expect(page.getByText('Placed Apple Juice (1000ml) into basket.')).toBeVisible();
    await page.getByRole('button', { name: 'Show the shopping cart' }).click();
    await expect(page).toHaveURL(/#\/basket/);
    const juiceRow = page.getByRole('row').filter({ hasText: 'Apple Juice (1000ml)' });
    await expect(juiceRow.getByRole('cell', { name: '1', exact: true })).toBeVisible();
    return {
      juiceRow,
      minus: juiceRow.getByRole('button').first(),
      plus: juiceRow.getByRole('button').nth(1),
    };
  }

  test('Rapid clicks within the limit: screen matches the basket after reload', async ({ page }) => {
    const { juiceRow, minus, plus } = await openBasketWithJuice(page);

    // 1 + 3 - 1 = 3, never above the max of 5 per product
    for (let i = 0; i < 3; i++) await plus.click();
    await minus.click();

    await expect(juiceRow.getByRole('cell', { name: '3', exact: true })).toBeVisible();
    await expect(page.getByText('Total Price: 5.97¤')).toBeVisible();

    await page.reload();
    await expect(juiceRow.getByRole('cell', { name: '3', exact: true })).toBeVisible();
    await expect(page.getByText('Total Price: 5.97¤')).toBeVisible();
  });

  test('Plus past the max of 5 keeps 5 on screen and after reload', async ({ page }) => {
    // FINDING: max 5 per product is intended (the app shows a message), but the screen keeps
    // counting past 5 while the server stays at 5 (earlier run: screen 4 / 7.96, server 3 / 5.97
    // after 5 plus + 2 minus). Remove test.fail when the screen/server mismatch is fixed.
    test.fail(true, 'Finding: UI quantity goes past the max of 5 and differs from the server after reload');
    const { juiceRow, plus } = await openBasketWithJuice(page);

    for (let i = 0; i < 5; i++) await plus.click(); // 1 + 5 = 6 requested, limit is 5

    await expect(juiceRow.getByRole('cell', { name: '5', exact: true })).toBeVisible();
    await expect(page.getByText('Total Price: 9.95¤')).toBeVisible();

    await page.reload();
    await expect(juiceRow.getByRole('cell', { name: '5', exact: true })).toBeVisible();
    await expect(page.getByText('Total Price: 9.95¤')).toBeVisible();
  });
});
