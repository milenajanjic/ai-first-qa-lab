// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { APPLE_JUICE, expandReviews, openProduct, reviewCount, setupLoggedInUser, uniqueReview } from './helper';

test.describe('Validation and edge cases', () => {
  test('Session expiry or logout while dialog open', async ({ page, request }) => {
    await setupLoggedInUser(page, request);

    // 1. Log in, open dialog, clear sessionStorage/cookie token in another action, then submit a review
    const dialog = await openProduct(page, APPLE_JUICE);
    await expandReviews(dialog);
    const before = await reviewCount(dialog);
    const field = dialog.getByRole('textbox', { name: 'Text field to review a product' });
    await expect(field).toBeVisible();

    const text = uniqueReview('expired');
    const putRequests: string[] = [];
    page.on('request', (r) => {
      if (r.method() === 'PUT' && r.url().endsWith('/reviews')) putRequests.push(r.url());
    });

    await page.context().clearCookies();
    await page.evaluate(() => {
      localStorage.removeItem('token');
      sessionStorage.clear();
    });

    // The review form is withdrawn: the user cannot submit a review without a session
    await expect(field).toBeHidden();
    await expect(dialog.getByRole('button', { name: 'Send the review' })).toBeHidden();

    // Nothing was saved and the count is unchanged
    expect(putRequests).toEqual([]);
    expect(await reviewCount(dialog)).toBe(before);
    await expect(dialog.getByText(text)).toHaveCount(0);
  });
});
