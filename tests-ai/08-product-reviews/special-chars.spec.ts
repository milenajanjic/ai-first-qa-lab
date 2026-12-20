// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { APPLE_JUICE, expandReviews, openProduct, reviewItem, setupLoggedInUser, submitReview, uniqueReview } from './helper';

test.describe('Validation and edge cases', () => {
  test('Special characters and HTML are rendered as text', async ({ page, request }) => {
    const scriptDialogs: string[] = [];
    page.on('dialog', async (d) => {
      scriptDialogs.push(d.message());
      await d.dismiss();
    });

    await setupLoggedInUser(page, request);
    const dialog = await openProduct(page, APPLE_JUICE);
    await expandReviews(dialog);

    // 1. Submit a review containing <b>bold</b>, quotes, ampersand, and emoji
    const token = uniqueReview('special');
    const text = `${token} <b>bold</b> "quoted" 'single' Tom & Jerry 🍎 <img src=x onerror=alert(1)>`;
    await submitReview(page, dialog, text);

    const item = reviewItem(dialog, token);
    await expect(item).toHaveCount(1);
    // The markup is shown literally as text, not interpreted
    await expect(item).toContainText(text);
    await expect(item.locator('b')).toHaveCount(0);
    await expect(item.locator('img')).toHaveCount(0);
    expect(scriptDialogs).toEqual([]);
  });
});
