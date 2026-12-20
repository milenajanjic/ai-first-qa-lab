// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Reading reviews (anonymous)', () => {
  test('Anonymous user cannot write a review', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Open Apple Juice details and expand Reviews while logged out
    await page
      .getByRole('button', { name: 'Click for more information about the product' })
      .filter({ hasText: 'Apple Juice (1000ml)' })
      .click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Reviews (2)' }).click();
    await expect(dialog.getByRole('region', { name: 'Reviews (2)' })).toBeVisible();

    // No usable review form is exposed (the textarea exists in the DOM but is not visible/accessible)
    await expect(dialog.getByRole('textbox')).toHaveCount(0);
    await expect(dialog.getByRole('button', { name: 'Submit' })).toHaveCount(0);
    await expect(dialog.locator('textarea')).toBeHidden();
  });
});
