// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Reading reviews (anonymous)', () => {
  test('Product with no reviews shows empty or zero state', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Open several products (use next page) until one shows 'Reviews (0)' or no review count
    // Apple Pomace is on the first page and has no reviews.
    await page
      .getByRole('button', { name: 'Click for more information about the product' })
      .filter({ hasText: 'Apple Pomace' })
      .click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { name: 'Apple Pomace' })).toBeVisible();

    const reviewsToggle = dialog.getByRole('button', { name: 'Reviews (0)' });
    await expect(reviewsToggle).toBeVisible();
    await reviewsToggle.click();
    await expect(reviewsToggle).toHaveAttribute('aria-expanded', 'true');

    await expect(dialog.getByText('There is no review for this product yet.')).toBeVisible();
    await expect(dialog.getByRole('listitem')).toHaveCount(0);
    await expect(dialog.getByRole('button', { name: 'Close Dialog' })).toBeVisible();
  });
});
