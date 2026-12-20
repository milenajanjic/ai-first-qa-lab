// spec: specs/08-product-reviews.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { APPLE_POMACE, dismissBanners, openProduct } from './helper';

test.describe('Reading reviews (anonymous)', () => {
  test('Product with no reviews shows empty or zero state', async ({ page }) => {
    await dismissBanners(page);

    // 1. Open a product without reviews. Apple Pomace is on the first page and no test ever writes to it
    // (writers use WRITE_PRODUCT), so it stays at zero reviews.
    const dialog = await openProduct(page, APPLE_POMACE);

    const reviewsToggle = dialog.getByRole('button', { name: 'Reviews (0)' });
    await expect(reviewsToggle).toBeVisible();
    await reviewsToggle.click();
    await expect(reviewsToggle).toHaveAttribute('aria-expanded', 'true');

    await expect(dialog.getByText('There is no review for this product yet.')).toBeVisible();
    await expect(dialog.getByRole('listitem')).toHaveCount(0);
    await expect(dialog.getByRole('button', { name: 'Close Dialog' })).toBeVisible();
  });
});
