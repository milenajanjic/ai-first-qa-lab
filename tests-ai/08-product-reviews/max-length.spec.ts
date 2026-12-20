// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import {
  MAX_REVIEW_LENGTH, WRITE_PRODUCT, expandReviews, openProduct, reviewField, reviewItem, setupLoggedInUser, submitReview,
  uniqueReview,
} from './helper';

function maxText(): string {
  const unique = uniqueReview('max');
  const text = unique + 'x'.repeat(MAX_REVIEW_LENGTH - unique.length);
  expect(text).toHaveLength(MAX_REVIEW_LENGTH);
  return text;
}

test.describe('Validation and edge cases', () => {
  test('Maximum length: text of exactly 160 characters is accepted', async ({ page, request }) => {
    await setupLoggedInUser(page, request);
    const dialog = await openProduct(page, WRITE_PRODUCT);
    await expandReviews(dialog);

    const text = maxText();
    await reviewField(dialog).fill(text);
    await expect(dialog.getByText(`${MAX_REVIEW_LENGTH}/${MAX_REVIEW_LENGTH}`)).toBeVisible();
    await expect(reviewField(dialog)).toHaveValue(text);

    // The max-length text is accepted and displayed fully
    await submitReview(page, dialog, text);
    await expect(reviewItem(dialog, text)).toHaveCount(1);
  });

  // Decision: silently truncating at 160 characters is the intended behaviour (no warning required).
  test('Maximum length: the 161st typed character is dropped', async ({ page, request }) => {
    await setupLoggedInUser(page, request);
    const dialog = await openProduct(page, WRITE_PRODUCT);
    await expandReviews(dialog);

    const text = maxText();
    await reviewField(dialog).fill(text);
    // Type the extra character like a user, so the browser's own maxlength handling is exercised
    await reviewField(dialog).pressSequentially('Z');
    await expect(reviewField(dialog)).toHaveValue(text);
    await expect(dialog.getByText(`${MAX_REVIEW_LENGTH}/${MAX_REVIEW_LENGTH}`)).toBeVisible();
  });
});
