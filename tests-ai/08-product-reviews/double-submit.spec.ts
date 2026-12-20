// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { WRITE_PRODUCT, expandReviews, openProduct, reviewField, reviewItem, sendButton, setupLoggedInUser, uniqueReview } from './helper';

test.describe('Validation and edge cases', () => {
  test('Double-click on Submit creates one review', async ({ page, request }) => {
    await setupLoggedInUser(page, request);
    const dialog = await openProduct(page, WRITE_PRODUCT);
    await expandReviews(dialog);

    // 1. Enter a unique review and double-click Submit
    const text = uniqueReview('double');
    await reviewField(dialog).fill(text);
    const putResponses: number[] = [];
    page.on('response', (r) => {
      if (r.request().method() === 'PUT' && r.url().endsWith('/reviews')) putResponses.push(r.status());
    });
    await sendButton(dialog).dblclick();

    // Wait until at least one PUT was answered, then until the network is quiet, so a late duplicate would show up
    await expect.poll(() => putResponses.length).toBeGreaterThan(0);
    await page.waitForLoadState('networkidle');
    await expect(reviewItem(dialog, text)).toHaveCount(1);

    // Re-open the product so the list comes from the server, not from the local state
    await dialog.getByRole('button', { name: 'Close Dialog' }).click();
    await expect(dialog).toBeHidden();
    const reopened = await openProduct(page, WRITE_PRODUCT);
    await expandReviews(reopened);
    await expect(reviewItem(reopened, text)).toHaveCount(1);
  });
});
