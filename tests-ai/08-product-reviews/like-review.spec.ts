// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { APPLE_JUICE, expandReviews, openProduct, reviewItem, setupLoggedInUser, submitReview, uniqueReview } from './helper';

test.describe('Writing reviews (logged in)', () => {
  test('Like a review', async ({ page, request }) => {
    await setupLoggedInUser(page, request);

    // The plan likes the seeded admin review. Likes are permanent and shared, which would break the
    // "count 0" check of the read-reviews test on the next run, so the user's own new review is liked instead.
    const dialog = await openProduct(page, APPLE_JUICE);
    await expandReviews(dialog);
    const text = uniqueReview('like');
    await submitReview(page, dialog, text);

    // 1. Logged in, click thumb_up on the review
    const likeButton = reviewItem(dialog, text).getByRole('button', { name: 'Rate a helpful review' });
    await expect(likeButton).toContainText('0');
    await expect(likeButton).toBeEnabled();
    await likeButton.click();

    await expect(likeButton).toContainText('1');
    await expect(likeButton).toBeDisabled();
    // A second click is ignored
    await likeButton.click({ force: true });
    await expect(likeButton).toContainText('1');
  });
});
