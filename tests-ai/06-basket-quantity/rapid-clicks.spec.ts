// spec: specs/06-basket-quantity.md
// seed: tests-ai/seed.spec.ts

import { test, expect, type Page } from '@playwright/test';

test.describe('Basket quantity and removal', () => {
  async function openBasketWithJuice(page: Page) {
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

        // 1 + 3 - 1 = 3 (Apple Juice has enough stock on a fresh app)
    for (let i = 0; i < 3; i++) await plus.click();
    await minus.click();

    await expect(juiceRow.getByRole('cell', { name: '3', exact: true })).toBeVisible();
    await expect(page.getByText('Total Price: 5.97¤')).toBeVisible();

    await page.reload();
    await expect(juiceRow.getByRole('cell', { name: '3', exact: true })).toBeVisible();
    await expect(page.getByText('Total Price: 5.97¤')).toBeVisible();
  });
});
