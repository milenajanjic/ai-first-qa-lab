// spec: specs/02-add-to-basket.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Add to basket', () => {
  test('Add one product shows confirmation and updates counter', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    const basketButton = page.getByRole('button', { name: 'Show the shopping cart' });

    // 1. Verify the header basket counter reads 0
    await expect(basketButton).toHaveText(/Your Basket\s*0$/);

    // 2. Click 'Add to Basket' on 'Apple Juice (1000ml)' (1.99¤)
    await page
      .getByRole('article')
      .filter({ hasText: 'Apple Juice (1000ml) 1.99¤' })
      .getByLabel('Add to Basket')
      .click();

    await expect(page.getByText('Placed Apple Juice (1000ml) into basket.')).toBeVisible();
    await expect(basketButton).toHaveText(/Your Basket\s*1$/);
  });
});
