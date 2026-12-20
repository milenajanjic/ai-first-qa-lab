// spec: specs/06-basket-quantity.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Basket quantity and removal', () => {
  test('Empty basket state after removing all items (negative)', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Add a product, open the basket and confirm the controls exist (positive control), then remove it.
    await page.getByRole('article').filter({ hasText: 'Apple Juice (1000ml) 1.99¤' }).getByLabel('Add to Basket').click();
    await expect(page.getByText('Placed Apple Juice (1000ml) into basket.')).toBeVisible();
    await page.getByRole('button', { name: 'Show the shopping cart' }).click();
    await expect(page).toHaveURL(/#\/basket/);
    const row = page.getByRole('row').filter({ hasText: 'Apple Juice (1000ml)' });
    await expect(row.getByRole('button')).toHaveCount(3);
    await expect(page.getByRole('button', { name: 'Checkout' })).toBeEnabled();
    await row.getByRole('button').last().click();

    // Empty state: no product rows, no quantity/remove buttons, total 0, Checkout disabled (intended)
    await expect(page.getByRole('heading', { name: 'Your Basket (anonymous)' })).toBeVisible();
    await expect(row).toHaveCount(0);
    await expect(page.getByRole('table')).toBeVisible();
    await expect(page.getByRole('table').getByRole('button')).toHaveCount(0);
    await expect(page.getByText('Total Price: 0¤')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Checkout' })).toBeDisabled();

    // 2. Add a product after emptying the basket and open it again.
    await page.getByRole('button', { name: 'Back to homepage' }).click();
    await page.getByRole('article').filter({ hasText: 'Apple Juice (1000ml) 1.99¤' }).getByLabel('Add to Basket').click();
    await expect(page.getByText('Placed Apple Juice (1000ml) into basket.')).toBeVisible();
    await page.getByRole('button', { name: 'Show the shopping cart' }).click();
    await expect(page).toHaveURL(/#\/basket/);

    const juiceRow = page.getByRole('row').filter({ hasText: 'Apple Juice (1000ml)' });
    await expect(juiceRow).toHaveCount(1);
    await expect(juiceRow.getByRole('cell', { name: '1', exact: true })).toBeVisible();
    await expect(page.getByText('Total Price: 1.99¤')).toBeVisible();
  });
});
