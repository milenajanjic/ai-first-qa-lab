// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { APPLE_JUICE, dismissBanners, expandReviews, likeButton, openProduct } from './helper';

test.describe('Reading reviews (anonymous)', () => {
  test('Open product details and see existing reviews', async ({ page }) => {
    await dismissBanners(page);

    // 1. On the home page click the Apple Juice (1000ml) card
    const dialog = await openProduct(page, APPLE_JUICE);
    await expect(dialog.getByText('The all-time classic.')).toBeVisible();
    await expect(dialog.getByText('1.99¤')).toBeVisible();

    // 2. Expand Reviews. Other tests may add reviews or likes to this product, so the known seeded reviews
    // are checked by author and text, never by total count or like count.
    await expandReviews(dialog);
    const reviews = dialog.getByRole('listitem');

    const adminReview = reviews.filter({ hasText: 'admin@juice-sh.op' });
    await expect(adminReview.getByText('One of my favorites!')).toBeVisible();
    await expect(likeButton(adminReview)).toHaveText(/thumb_up\s*\d+\s*$/);

    const basilReview = reviews.filter({ hasText: 'basil@juice-sh.op' });
    await expect(basilReview.getByText("Great! We'll have an apple party.")).toBeVisible();
    await expect(likeButton(basilReview)).toHaveText(/thumb_up\s*\d+\s*$/);
  });
});
