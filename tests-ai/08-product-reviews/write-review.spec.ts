// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { APPLE_JUICE, expandReviews, openProduct, reviewCount, reviewItem, setupLoggedInUser, submitReview, uniqueReview } from './helper';

test.describe('Writing reviews (logged in)', () => {
  test('Logged-in user submits a review and it appears', async ({ page, request }) => {
    const user = await setupLoggedInUser(page, request);

    // 1. Register a new unique user, log in, open Apple Juice details and expand Reviews
    const dialog = await openProduct(page, APPLE_JUICE);
    await expandReviews(dialog);
    await expect(dialog.getByRole('textbox', { name: 'Text field to review a product' })).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Send the review' })).toBeVisible();
    const before = await reviewCount(dialog);

    // 2. Type a unique review text and click Submit
    const text = uniqueReview();
    await submitReview(page, dialog, text);

    await expect(page.getByText('You review has been saved.')).toBeVisible();
    // Other tests add reviews to the same product in parallel, so the count is checked as "went up", not as "3".
    await expect.poll(() => reviewCount(dialog)).toBeGreaterThan(before);
    const item = reviewItem(dialog, text);
    await expect(item).toHaveCount(1);
    await expect(item).toContainText(user.email);
    await expect(item.getByRole('button', { name: 'Rate a helpful review' })).toContainText('0');
  });
});
