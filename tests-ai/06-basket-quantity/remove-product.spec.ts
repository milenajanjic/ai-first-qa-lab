// spec: specs/06-basket-quantity.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Basket quantity and removal', () => {
  test('Remove a product with the trash button', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Add Apple Juice and Apple Pomace, open basket, click the trash button on the Apple Juice row.
    await page.getByRole('article').filter({ hasText: 'Apple Juice (1000ml) 1.99¤' }).getByLabel('Add to Basket').click();
    await expect(page.getByText('Placed Apple Juice (1000ml) into basket.')).toBeVisible();
    await page.getByRole('article').filter({ hasText: 'Apple Pomace 0.89¤' }).getByLabel('Add to Basket').click();
    await expect(page.getByText('Placed Apple Pomace into basket.')).toBeVisible();
    const cartButton = page.getByRole('button', { name: 'Show the shopping cart' });
    await cartButton.click();

    const juiceRow = page.getByRole('row', { name: /Apple Juice/ });
    const pomaceRow = page.getByRole('row', { name: /Apple Pomace/ });
    await expect(juiceRow).toBeVisible();
    await expect(pomaceRow).toBeVisible();

    await juiceRow.getByRole('button').last().click();
    await expect(juiceRow).toHaveCount(0);
    await expect(pomaceRow).toBeVisible();
    await expect(page.getByText('Total Price: 0.89¤')).toBeVisible();
    await expect(cartButton).toHaveText(/Your Basket\s*1\s*$/);

    // 2. Click the trash button on the remaining row.
    await pomaceRow.getByRole('button').last().click();
    await expect(pomaceRow).toHaveCount(0);
    // No product rows remain (pomaceRow was visible just before, so the locator can match)
    await expect(page.getByRole('row').filter({ hasText: /Apple/ })).toHaveCount(0);
    await expect(page.getByText('Total Price: 0¤')).toBeVisible();
    await expect(cartButton).toHaveText(/Your Basket\s*0\s*$/);
  });
});
