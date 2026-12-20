// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { APPLE_JUICE, expandReviews, openProduct, reviewItem, setupLoggedInUser, submitReview, uniqueReview } from './helper';

test.describe('Writing reviews (logged in)', () => {
  test('Review appears for other users and only on the correct product', async ({ page, request }) => {
    const userA = await setupLoggedInUser(page, request);
    const text = uniqueReview('visibility');

    // 1. As user A submit a review on Apple Juice, then log out and open Apple Pomace
    let dialog = await openProduct(page, APPLE_JUICE);
    await expandReviews(dialog);
    await submitReview(page, dialog, text);
    await dialog.getByRole('button', { name: 'Close Dialog' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);

    const accountMenuButton = page.getByRole('button', { name: 'Show/hide account menu' });
    await accountMenuButton.click();
    await page.getByRole('menuitem', { name: 'Logout' }).click();
    await accountMenuButton.click();
    await expect(page.getByRole('menuitem', { name: 'Login' })).toBeVisible();
    await page.keyboard.press('Escape');

    await page.goto('/#/search');
    dialog = await openProduct(page, 'Apple Pomace');
    await expandReviews(dialog);
    await expect(reviewItem(dialog, text)).toHaveCount(0);
    await dialog.getByRole('button', { name: 'Close Dialog' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);

    // 2. Open Apple Juice as anonymous or as a second user
    dialog = await openProduct(page, APPLE_JUICE);
    await expandReviews(dialog);
    await expect(reviewItem(dialog, text)).toHaveCount(1);
    await expect(reviewItem(dialog, text)).toContainText(userA.email);
  });
});
