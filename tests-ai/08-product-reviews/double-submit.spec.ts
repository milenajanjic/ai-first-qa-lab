// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { APPLE_JUICE, expandReviews, openProduct, reviewItem, setupLoggedInUser, uniqueReview } from './helper';

test.describe('Validation and edge cases', () => {
  test('Double-click on Submit creates one review', async ({ page, request }) => {
    await setupLoggedInUser(page, request);
    const dialog = await openProduct(page, APPLE_JUICE);
    await expandReviews(dialog);

    // 1. Enter a unique review and double-click Submit
    const text = uniqueReview('double');
    await dialog.getByRole('textbox', { name: 'Text field to review a product' }).fill(text);
    await dialog.getByRole('button', { name: 'Send the review' }).dblclick();

    await expect(reviewItem(dialog, text)).toHaveCount(1);

    // Re-open the product so the list comes from the server, not from the local state
    await dialog.getByRole('button', { name: 'Close Dialog' }).click();
    await expect(dialog).toBeHidden();
    const reopened = await openProduct(page, APPLE_JUICE);
    await expandReviews(reopened);
    await expect(reviewItem(reopened, text)).toHaveCount(1);
  });
});
