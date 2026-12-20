// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import {
  WRITE_PRODUCT, expandReviews, getProductId, getStoredReviews, likeButton, openProduct, reviewCount, reviewField,
  reviewItem, sendButton, setupLoggedInUser, submitReview, uniqueReview,
} from './helper';

// FINDING (story 08): the success snackbar reads 'You review has been saved.' (typo). Intended copy:
// 'Your review has been saved.'. The exact-text test below is marked test.fail until the app is fixed.
// NOTE: test.fail passes on ANY failure, so the control test (a success message is shown) is kept separate
// and is NOT marked test.fail.
const FINDING = 'FINDING (story 08): snackbar says "You review has been saved." instead of "Your review has been saved."';

test.describe('Writing reviews (logged in)', () => {
  test('Logged-in user submits a review and it appears', async ({ page, request }) => {
    const user = await setupLoggedInUser(page, request);

    // 1. Register a new unique user, log in, open the product details and expand Reviews
    const dialog = await openProduct(page, WRITE_PRODUCT);
    await expandReviews(dialog);
    await expect(reviewField(dialog)).toBeVisible();
    await expect(sendButton(dialog)).toBeVisible();
    const before = await reviewCount(dialog);

    // 2. Type a unique review text and click Submit
    const text = uniqueReview();
    await submitReview(page, dialog, text);

    // Other writing tests add reviews to the same product in parallel, so the count is "went up", not an exact number.
    await expect.poll(() => reviewCount(dialog)).toBeGreaterThan(before);
    const item = reviewItem(dialog, text);
    await expect(item).toHaveCount(1);
    await expect(item).toContainText(user.email);
    await expect(likeButton(item)).toHaveText(/thumb_up\s*0\s*$/);

    // The stored review has the right author and product
    const productId = await getProductId(request, WRITE_PRODUCT);
    const stored = (await getStoredReviews(request, productId)).filter((r) => r.message === text);
    expect(stored).toHaveLength(1);
    expect(stored[0].author).toBe(user.email);
    expect(String(stored[0].product)).toBe(String(productId));
  });

  test('Success message is shown after submitting a review (control)', async ({ page, request }) => {
    await setupLoggedInUser(page, request);
    const dialog = await openProduct(page, WRITE_PRODUCT);
    await expandReviews(dialog);
    await submitReview(page, dialog, uniqueReview('snackbar'));
    await expect(page.getByText(/review has been saved/i)).toBeVisible();
  });

  test('Success message has the intended text', async ({ page, request }) => {
    test.fail(true, FINDING);
    await setupLoggedInUser(page, request);
    const dialog = await openProduct(page, WRITE_PRODUCT);
    await expandReviews(dialog);
    await submitReview(page, dialog, uniqueReview('snackbar-text'));
    await expect(page.getByText('Your review has been saved.')).toBeVisible({ timeout: 3000 });
  });
});
