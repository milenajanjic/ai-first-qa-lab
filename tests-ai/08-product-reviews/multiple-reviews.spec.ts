// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { APPLE_JUICE, expandReviews, openProduct, reviewCount, reviewItem, setupLoggedInUser, submitReview, uniqueReview } from './helper';

test.describe('Writing reviews (logged in)', () => {
  test('Multiple reviews by the same user on one product', async ({ page, request }) => {
    const user = await setupLoggedInUser(page, request);
    const first = uniqueReview('first');
    const second = uniqueReview('second');

    // 1. Submit two different unique reviews on the same product
    const dialog = await openProduct(page, APPLE_JUICE);
    await expandReviews(dialog);
    await submitReview(page, dialog, first);
    await submitReview(page, dialog, second);

    await expect(reviewItem(dialog, first)).toHaveCount(1);
    await expect(reviewItem(dialog, first)).toContainText(user.email);
    await expect(reviewItem(dialog, second)).toHaveCount(1);
    await expect(reviewItem(dialog, second)).toContainText(user.email);

    // The product is shared with parallel tests, so the exact count is not stable. The user's own reviews are
    // counted instead: this user must have exactly two of them listed.
    await expect(dialog.getByRole('listitem').filter({ hasText: user.email })).toHaveCount(2);
    expect(await reviewCount(dialog)).toBeGreaterThanOrEqual(4);
  });
});
