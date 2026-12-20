// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Reading reviews (anonymous)', () => {
  test('Close dialog and reopen different product', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    const productCard = (name: string) =>
      page
        .getByRole('button', { name: 'Click for more information about the product' })
        .filter({ hasText: name });
    const dialog = page.getByRole('dialog');

    // 1. Open a product, click Close, then open another product
    await productCard('Apple Juice (1000ml)').click();
    await expect(dialog.getByRole('heading', { name: 'Apple Juice (1000ml)' })).toBeVisible();
    await dialog.getByRole('button', { name: 'Reviews (2)' }).click();
    await expect(dialog.getByText('One of my favorites!')).toBeVisible();

    await dialog.getByRole('button', { name: 'Close Dialog' }).click();
    await expect(dialog).toHaveCount(0);

    await productCard('Apple Pomace').click();
    await expect(dialog.getByRole('heading', { name: 'Apple Pomace' })).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'Apple Juice (1000ml)' })).toHaveCount(0);
    await dialog.getByRole('button', { name: 'Reviews (0)' }).click();
    await expect(dialog.getByText('There is no review for this product yet.')).toBeVisible();
    await expect(dialog.getByText('One of my favorites!')).toHaveCount(0);
    await expect(dialog.getByText('admin@juice-sh.op')).toHaveCount(0);
  });
});
