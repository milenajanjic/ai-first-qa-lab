// spec: specs/06-basket-quantity.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Basket quantity and removal', () => {
  test('Total at quantity 3 is shown rounded', async ({ page }) => {
    // FINDING (same root cause as story 02, add-from-page-2-and-expensive): the basket shows the
    // raw floating-point sum (6.859999999999999¤) instead of 6.86¤. Remove test.fail when fixed.
    test.fail(true, 'Finding: floating-point total display (6.859999999999999¤ instead of 6.86¤), see story 02');

    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    await page.getByRole('article').filter({ hasText: 'Apple Juice (1000ml) 1.99¤' }).getByLabel('Add to Basket').click();
    await expect(page.getByText('Placed Apple Juice (1000ml) into basket.')).toBeVisible();
    await page.getByRole('article').filter({ hasText: 'Apple Pomace 0.89¤' }).getByLabel('Add to Basket').click();
    await expect(page.getByText('Placed Apple Pomace into basket.')).toBeVisible();
    await page.getByRole('button', { name: 'Show the shopping cart' }).click();

    const juiceRow = page.getByRole('row', { name: /Apple Juice/ });
    const plus = juiceRow.getByRole('button').nth(1);
    await plus.click();
    await expect(juiceRow.getByRole('cell', { name: '2', exact: true })).toBeVisible();
    await plus.click();
    await expect(juiceRow.getByRole('cell', { name: '3', exact: true })).toBeVisible();

    // 3 x 1.99 + 0.89 = 6.86
    await expect(page.getByText('Total Price: 6.86¤')).toBeVisible();
  });
});
