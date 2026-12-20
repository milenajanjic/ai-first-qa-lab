// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { WRITE_PRODUCT, expandReviews, openProduct, reviewField, sendButton, setupLoggedInUser } from './helper';

// Decision: blocking whitespace-only text in the UI (disabled button) is enough for this story.
// The server is not tested for it.
test.describe('Validation and edge cases', () => {
  test('Whitespace-only review is rejected', async ({ page, request }) => {
    await setupLoggedInUser(page, request);
    const dialog = await openProduct(page, WRITE_PRODUCT);
    await expandReviews(dialog);

    // Control: real text enables the button
    await reviewField(dialog).fill('a');
    await expect(sendButton(dialog)).toBeEnabled();

    // 1. Enter only spaces and try to submit
    await reviewField(dialog).fill('     ');
    await expect(dialog.getByText('5/160')).toBeVisible();
    await expect(sendButton(dialog)).toBeDisabled();
  });
});
