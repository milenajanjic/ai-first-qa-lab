// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { APPLE_JUICE, APPLE_POMACE, dismissBanners, expandReviews, openProduct } from './helper';

test.describe('Reading reviews (anonymous)', () => {
  test('Close dialog and reopen different product', async ({ page }) => {
    await dismissBanners(page);
    const dialog = page.getByRole('dialog');

    // 1. Open a product, click Close, then open another product
    await openProduct(page, APPLE_JUICE);
    await expandReviews(dialog);
    await expect(dialog.getByText('One of my favorites!')).toBeVisible();

    await dialog.getByRole('button', { name: 'Close Dialog' }).click();
    await expect(dialog).toHaveCount(0);

    await openProduct(page, APPLE_POMACE);
    await expect(dialog.getByRole('heading', { name: APPLE_JUICE })).toHaveCount(0);
    await dialog.getByRole('button', { name: 'Reviews (0)' }).click();
    // Positive control first: the empty state shows the list has loaded, then absence is meaningful
    await expect(dialog.getByText('There is no review for this product yet.')).toBeVisible();
    await expect(dialog.getByText('One of my favorites!')).toHaveCount(0);
    await expect(dialog.getByText('admin@juice-sh.op')).toHaveCount(0);
  });
});
