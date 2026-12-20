// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect, type Page, type APIRequestContext } from '@playwright/test';
import {
  APPLE_POMACE, WRITE_PRODUCT, expandReviews, openProduct, reviewItem, setupLoggedInUser, submitReview, uniqueReview,
} from './helper';

/** User A writes a review on WRITE_PRODUCT, then logs out. */
async function writeAsUserAThenLogout(page: Page, request: APIRequestContext) {
  const userA = await setupLoggedInUser(page, request);
  const text = uniqueReview('visibility');
  const dialog = await openProduct(page, WRITE_PRODUCT);
  await expandReviews(dialog);
  await submitReview(page, dialog, text);
  await dialog.getByRole('button', { name: 'Close Dialog' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  const accountMenuButton = page.getByRole('button', { name: 'Show/hide account menu' });
  await accountMenuButton.click();
  await page.getByRole('menuitem', { name: 'Logout' }).click();
  await accountMenuButton.click();
  await expect(page.getByRole('menuitem', { name: 'Login' })).toBeVisible();
  // Close the menu again and check that it is closed
  // The menu backdrop intercepts clicks on the button, so close with Escape
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menuitem', { name: 'Login' })).toBeHidden();
  await page.goto('/#/search');
  return { userA, text };
}

test.describe('Writing reviews (logged in)', () => {
  test('Review does not appear on another product', async ({ page, request }) => {
    const { text } = await writeAsUserAThenLogout(page, request);

    const dialog = await openProduct(page, APPLE_POMACE);
    await expandReviews(dialog);
    // Wait for the empty state first, so the list has loaded and the absence check is meaningful
    await expect(dialog.getByText('There is no review for this product yet.')).toBeVisible();
    await expect(reviewItem(dialog, text)).toHaveCount(0);
  });

  test('Review appears for an anonymous user on the correct product', async ({ page, request }) => {
    const { userA, text } = await writeAsUserAThenLogout(page, request);

    const dialog = await openProduct(page, WRITE_PRODUCT);
    await expandReviews(dialog);
    await expect(reviewItem(dialog, text)).toHaveCount(1);
    await expect(reviewItem(dialog, text)).toContainText(userA.email);
  });
});
