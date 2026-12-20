// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { APPLE_JUICE, expandReviews, openProduct, reviewCount, setupLoggedInUser } from './helper';

test.describe('Validation and edge cases', () => {
  test('Empty review cannot be submitted', async ({ page, request }) => {
    await setupLoggedInUser(page, request);
    const dialog = await openProduct(page, APPLE_JUICE);
    await expandReviews(dialog);
    const before = await reviewCount(dialog);

    // 1. Logged in, leave the review field empty
    const field = dialog.getByRole('textbox', { name: 'Text field to review a product' });
    await expect(field).toHaveValue('');
    await expect(dialog.getByRole('button', { name: 'Send the review' })).toBeDisabled();
    await expect(dialog.getByText('0/160')).toBeVisible();
    expect(await reviewCount(dialog)).toBe(before);
  });
});
