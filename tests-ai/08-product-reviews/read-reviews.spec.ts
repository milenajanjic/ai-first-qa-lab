// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Reading reviews (anonymous)', () => {
  test('Open product details and see existing reviews', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. On the home page click the Apple Juice (1000ml) card
    await page
      .getByRole('button', { name: 'Click for more information about the product' })
      .filter({ hasText: 'Apple Juice (1000ml)' })
      .click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { name: 'Apple Juice (1000ml)' })).toBeVisible();
    await expect(dialog.getByText('The all-time classic.')).toBeVisible();
    await expect(dialog.getByText('1.99¤')).toBeVisible();

    // 2. Click the 'Reviews (2)' expander
    await dialog.getByRole('button', { name: 'Reviews (2)' }).click();
    const reviews = dialog.getByRole('listitem');
    await expect(reviews).toHaveCount(2);

    const adminReview = reviews.filter({ hasText: 'admin@juice-sh.op' });
    await expect(adminReview.getByText('One of my favorites!')).toBeVisible();
    await expect(adminReview.getByRole('button', { name: 'Rate a helpful review' })).toContainText('thumb_up');
    await expect(adminReview.getByRole('button', { name: 'Rate a helpful review' })).toContainText('0');

    const basilReview = reviews.filter({ hasText: 'basil@juice-sh.op' });
    await expect(basilReview.getByText("Great! We'll have an apple party.")).toBeVisible();
    await expect(basilReview.getByRole('button', { name: 'Rate a helpful review' })).toContainText('thumb_up');
    await expect(basilReview.getByRole('button', { name: 'Rate a helpful review' })).toContainText('0');
  });
});
