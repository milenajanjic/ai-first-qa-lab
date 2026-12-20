// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { APPLE_JUICE, createUser, dismissBanners, expandReviews, loginViaUi, openProduct, reviewField, sendButton } from './helper';

test.describe('Reading reviews (anonymous)', () => {
  test('Anonymous user cannot write a review', async ({ page, request }) => {
    await dismissBanners(page);

    // 1. Open Apple Juice details and expand Reviews while logged out
    let dialog = await openProduct(page, APPLE_JUICE);
    await expandReviews(dialog);
    await expect(dialog.getByRole('region', { name: /^Reviews/ })).toBeVisible();
    await expect(dialog.getByRole('listitem').filter({ hasText: 'admin@juice-sh.op' })).toBeVisible();

    // No review form is exposed to an anonymous user
    await expect(dialog.getByRole('textbox')).toHaveCount(0);
    await expect(sendButton(dialog)).toHaveCount(0);

    // Positive control: the same locators find the form once a user is logged in, so zero above is meaningful
    const user = await createUser(request);
    await loginViaUi(page, user.email, user.password);
    await page.goto('/');
    dialog = await openProduct(page, APPLE_JUICE);
    await expandReviews(dialog);
    await expect(reviewField(dialog)).toBeVisible();
    await expect(sendButton(dialog)).toBeVisible();
  });
});
