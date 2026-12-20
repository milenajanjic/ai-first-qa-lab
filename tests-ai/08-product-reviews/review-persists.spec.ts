// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { WRITE_PRODUCT, expandReviews, openProduct, reviewItem, setupLoggedInUser, submitReview, uniqueReview } from './helper';

test.describe('Writing reviews (logged in)', () => {
  test('Review persists after closing and reopening the dialog and reloading', async ({ page, request }) => {
    const user = await setupLoggedInUser(page, request);
    const text = uniqueReview('persist');

    // 1. Submit a unique review, close the dialog, reopen the same product and expand Reviews
    let dialog = await openProduct(page, WRITE_PRODUCT);
    await expandReviews(dialog);
    await submitReview(page, dialog, text);
    await dialog.getByRole('button', { name: 'Close Dialog' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);

    dialog = await openProduct(page, WRITE_PRODUCT);
    await expandReviews(dialog);
    await expect(reviewItem(dialog, text)).toHaveCount(1);
    await expect(reviewItem(dialog, text)).toContainText(user.email);

    // 2. Reload the page, open the product again as the same logged-in user
    await page.reload();
    dialog = await openProduct(page, WRITE_PRODUCT);
    await expandReviews(dialog);
    await expect(reviewItem(dialog, text)).toHaveCount(1);
    await expect(reviewItem(dialog, text)).toContainText(user.email);
  });
});
