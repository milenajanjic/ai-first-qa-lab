// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { APPLE_JUICE, expandReviews, openProduct, reviewCount, setupLoggedInUser } from './helper';

test.describe('Validation and edge cases', () => {
  test('Whitespace-only review is rejected', async ({ page, request }) => {
    await setupLoggedInUser(page, request);
    const dialog = await openProduct(page, APPLE_JUICE);
    await expandReviews(dialog);
    const before = await reviewCount(dialog);

    // 1. Enter only spaces and try to submit
    await dialog.getByRole('textbox', { name: 'Text field to review a product' }).fill('     ');
    await expect(dialog.getByText('5/160')).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Send the review' })).toBeDisabled();
    expect(await reviewCount(dialog)).toBe(before);
  });
});
