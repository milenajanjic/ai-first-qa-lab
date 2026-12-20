// spec: specs/06-basket-quantity.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Basket quantity and removal', () => {
  // FIXME: app bug. The UI shows quantity 4 / 7.96 after the clicks, but the server persisted
  // quantity 3 (5.97), so after reload the basket differs from the UI (UI/server mismatch,
  // likely the max-5 per-product limit). Expected: values identical after reload.
  test.fixme('Rapid repeated clicks produce consistent totals', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Add Apple Juice, open basket, click plus 5 times quickly, then minus 2 times quickly.
    await page.getByRole('article').filter({ hasText: 'Apple Juice (1000ml) 1.99¤' }).getByLabel('Add to Basket').click();
    await page.getByRole('button', { name: 'Show the shopping cart' }).click();
    await expect(page).toHaveURL(/#\/basket/);

    const juiceRow = page.getByRole('row').filter({ hasText: 'Apple Juice (1000ml)' });
    const minus = juiceRow.getByRole('button').first();
    const plus = juiceRow.getByRole('button').nth(1);

    await expect(juiceRow.getByRole('cell', { name: '1', exact: true })).toBeVisible();

    for (let i = 0; i < 5; i++) {
      await plus.click();
    }
    for (let i = 0; i < 2; i++) {
      await minus.click();
    }

    // Expected per plan: 1 + 5 - 2 = 4. NOTE: during exploration, quick successive clicks
    // were observed to lose some increments (quantity ended lower than expected).
    await expect(juiceRow.getByRole('cell', { name: '4', exact: true })).toBeVisible();
    await expect(page.getByText('Total Price: 7.96¤')).toBeVisible();

    // Reloading shows the same values
    await page.reload();
    await expect(juiceRow.getByRole('cell', { name: '4', exact: true })).toBeVisible();
    await expect(page.getByText('Total Price: 7.96¤')).toBeVisible();
  });
});
