// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { WRITE_PRODUCT, expandReviews, openProduct, reviewCount, reviewItem, setupLoggedInUser, submitReview, uniqueReview } from './helper';

test.describe('Writing reviews (logged in)', () => {
  test('Multiple reviews by the same user on one product', async ({ page, request }) => {
    const user = await setupLoggedInUser(page, request);
    const first = uniqueReview('first');
    const second = uniqueReview('second');

    // 1. Submit two different unique reviews on the same product
    const dialog = await openProduct(page, WRITE_PRODUCT);
    await expandReviews(dialog);
    const before = await reviewCount(dialog);
    await submitReview(page, dialog, first);
    await submitReview(page, dialog, second);

    await expect(reviewItem(dialog, first)).toHaveCount(1);
    await expect(reviewItem(dialog, first)).toContainText(user.email);
    await expect(reviewItem(dialog, second)).toHaveCount(1);
    await expect(reviewItem(dialog, second)).toContainText(user.email);

    // Other writing tests add reviews to the same product in parallel, so the total is "at least before + 2".
    // The exact check is on this user's own reviews: exactly two are listed.
    await expect(dialog.getByRole('listitem').filter({ hasText: user.email })).toHaveCount(2);
    await expect.poll(() => reviewCount(dialog)).toBeGreaterThanOrEqual(before + 2);
  });
});
