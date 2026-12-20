// spec: specs/06-basket-quantity.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Basket quantity and removal', () => {
  test('Increase quantity updates quantity and total', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Click 'Add to Basket' on the first product (Apple Juice (1000ml)) and the second (Apple Pomace), then click 'Show the shopping cart'.
    await page.getByRole('article').filter({ hasText: 'Apple Juice (1000ml) 1.99¤' }).getByLabel('Add to Basket').click();
    await expect(page.getByText('Placed Apple Juice (1000ml) into basket.')).toBeVisible();
    await page.getByRole('article').filter({ hasText: 'Apple Pomace' }).getByLabel('Add to Basket').click();
    await expect(page.getByText('Placed Apple Pomace into basket.')).toBeVisible();
    await page.getByRole('button', { name: 'Show the shopping cart' }).click();

    await expect(page).toHaveURL(/#\/basket/);
    const juiceRow = page.getByRole('row', { name: /Apple Juice/ });
    const pomaceRow = page.getByRole('row', { name: /Apple Pomace/ });
    await expect(juiceRow.getByRole('cell', { name: '1', exact: true })).toBeVisible();
    await expect(pomaceRow.getByRole('cell', { name: '1', exact: true })).toBeVisible();
    await expect(page.getByText('Total Price: 2.88¤')).toBeVisible();

    // 2. Click the plus button in the Apple Juice row once.
    await juiceRow.getByRole('button').nth(1).click();
    await expect(juiceRow.getByRole('cell', { name: '2', exact: true })).toBeVisible();
    await expect(juiceRow.getByRole('cell', { name: '1.99¤' })).toBeVisible();
    await expect(page.getByText('Total Price: 4.87¤')).toBeVisible();
    await expect(pomaceRow.getByRole('cell', { name: '1', exact: true })).toBeVisible();

    // 3. Click the plus button in the Apple Juice row several more times (to quantity 5).
    for (const quantity of ['3', '4', '5']) {
      await juiceRow.getByRole('button').nth(1).click();
      await expect(juiceRow.getByRole('cell', { name: quantity, exact: true })).toBeVisible();
    }
    await expect(page.getByText('Total Price: 10.84¤')).toBeVisible();

    // 4. Reload: the server must hold the same basket as the screen.
    await page.reload();
    await expect(juiceRow.getByRole('cell', { name: '5', exact: true })).toBeVisible();
    await expect(page.getByText('Total Price: 10.84¤')).toBeVisible();
  });
});
