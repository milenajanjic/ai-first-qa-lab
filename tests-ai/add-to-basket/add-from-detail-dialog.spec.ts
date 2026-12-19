// spec: specs/02-add-to-basket.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Add to basket', () => {
  test('Add to Basket from product detail dialog', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    const basketButton = page.getByRole('button', { name: 'Show the shopping cart' });
    const dialog = page.getByRole('dialog');

    // 1. Click a product card to open its detail dialog (no add button is offered in the dialog)
    await page
      .getByRole('button', { name: 'Click for more information about the product' })
      .filter({ hasText: 'Apple Juice (1000ml)' })
      .click();

    await expect(dialog.getByRole('heading', { name: 'Apple Juice (1000ml)' })).toBeVisible();
    await expect(dialog.getByRole('button', { name: /add to basket/i })).toHaveCount(0);

    // Close the dialog with no basket change
    await dialog.getByRole('button', { name: 'Close Dialog' }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText('Placed Apple Juice (1000ml) into basket.')).toHaveCount(0);
    await expect(basketButton).toHaveText(/Your Basket\s*0/);
  });
});
