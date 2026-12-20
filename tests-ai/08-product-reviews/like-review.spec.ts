// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { APPLE_JUICE, expandReviews, likeButton, openProduct, setupLoggedInUser } from './helper';

/** The number shown on a like button ('thumb_up 3' gives 3). */
async function likes(button: ReturnType<typeof likeButton>): Promise<number> {
  const text = (await button.textContent()) ?? '';
  return parseInt(text.match(/(\d+)\s*$/)?.[1] ?? 'NaN', 10);
}

test.describe('Writing reviews (logged in)', () => {
  test('Like a review', async ({ page, request }) => {
    await setupLoggedInUser(page, request);

    // Likes the seeded admin review (not the user's own). Each run adds one like to it, so the count is
    // compared relative to the value before the click, and reading tests never assert like counts.
    let dialog = await openProduct(page, APPLE_JUICE);
    await expandReviews(dialog);
    let button = likeButton(dialog.getByRole('listitem').filter({ hasText: 'admin@juice-sh.op' }));
    await expect(button).toBeEnabled();
    const before = await likes(button);
    expect(before).not.toBeNaN();

    // 1. Logged in, click thumb_up on the review
    await button.click();
    await expect(button).toHaveText(new RegExp(`thumb_up\\s*${before + 1}\\s*$`));
    await expect(button).toBeDisabled();
    // A second click is ignored
    await button.click({ force: true });
    await expect(button).toHaveText(new RegExp(`thumb_up\\s*${before + 1}\\s*$`));

    // The like persists after a reload
    await page.reload();
    dialog = await openProduct(page, APPLE_JUICE);
    await expandReviews(dialog);
    button = likeButton(dialog.getByRole('listitem').filter({ hasText: 'admin@juice-sh.op' }));
    await expect(button).toHaveText(new RegExp(`thumb_up\\s*${before + 1}\\s*$`));
    await expect(button).toBeDisabled();
  });
});
