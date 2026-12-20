// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { APPLE_JUICE, expandReviews, openProduct, reviewItem, setupLoggedInUser, submitReview, uniqueReview } from './helper';

test.describe('Validation and edge cases', () => {
  test('Maximum length boundary', async ({ page, request }) => {
    await setupLoggedInUser(page, request);
    const dialog = await openProduct(page, APPLE_JUICE);
    await expandReviews(dialog);
    const field = dialog.getByRole('textbox', { name: 'Text field to review a product' });

    // 1. Enter text at the field's max length (160 chars), then 1 char over
    const unique = uniqueReview('max');
    const maxText = unique + 'x'.repeat(160 - unique.length);
    expect(maxText).toHaveLength(160);
    await field.fill(maxText);
    await expect(dialog.getByText('160/160')).toBeVisible();
    await expect(field).toHaveValue(maxText);

    // Over the limit: the field truncates to 160 characters and the counter says so (nothing is lost silently)
    await field.fill(maxText + 'Z');
    await expect(field).toHaveValue(maxText);
    await expect(dialog.getByText('160/160')).toBeVisible();

    // The max-length text is accepted and displayed fully
    await submitReview(page, dialog, maxText);
    await expect(reviewItem(dialog, maxText)).toHaveCount(1);
  });
});
