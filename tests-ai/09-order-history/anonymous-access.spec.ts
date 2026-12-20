// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { dismissBanners } from '../checkout/helper';

test.describe('Opening order history', () => {
  test('Anonymous visitor cannot see order history', async ({ page }) => {
    // 1. Without logging in, open /#/order-history directly (verify actual behavior)
    await dismissBanners(page);
    await page.goto('/#/order-history');

    // Observed: no redirect to login; the page renders the empty state and no order data.
    const history = page.locator('app-order-history');
    await expect(history.getByText('No results found')).toBeVisible();
    await expect(history.getByText('You have not placed any orders yet.')).toBeVisible();
    await expect(history.getByText('Order ID')).toHaveCount(0);
    await expect(history.getByRole('table')).toHaveCount(0);

    // The account menu offers only Login while logged out
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await expect(page.getByRole('menuitem', { name: 'Go to login page' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Show Orders and Payment Menu' })).toHaveCount(0);
    await expect(page.getByRole('menuitem', { name: 'Go to order history page' })).toHaveCount(0);
  });
});
