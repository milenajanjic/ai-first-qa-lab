// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { MAX_REVIEW_LENGTH, WRITE_PRODUCT, expandReviews, openProduct, reviewField, sendButton, setupLoggedInUser } from './helper';

test.describe('Validation and edge cases', () => {
  test('Empty review cannot be submitted', async ({ page, request }) => {
    await setupLoggedInUser(page, request);
    const dialog = await openProduct(page, WRITE_PRODUCT);
    await expandReviews(dialog);

    // 1. Logged in, leave the review field empty
    await expect(reviewField(dialog)).toHaveValue('');
    await expect(sendButton(dialog)).toBeDisabled();
    await expect(dialog.getByText(`0/${MAX_REVIEW_LENGTH}`)).toBeVisible();

    // Control: the button is not permanently disabled. A character enables it, clearing disables it again.
    await reviewField(dialog).fill('a');
    await expect(sendButton(dialog)).toBeEnabled();
    await reviewField(dialog).clear();
    await expect(sendButton(dialog)).toBeDisabled();
  });
});
