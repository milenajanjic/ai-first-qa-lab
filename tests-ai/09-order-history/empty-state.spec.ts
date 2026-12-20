// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { setupLoggedInUser } from '../05-checkout/helper';

test.describe('Opening order history', () => {
  test('Empty state for user with no orders', async ({ page, request }) => {
    // 1. Log in as a brand new user and open Order History from the menu
    await setupLoggedInUser(page, request);
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Show Orders and Payment Menu' }).click();
    await page.getByRole('menuitem', { name: 'Go to order history page' }).click();
    await expect(page).toHaveURL(/#\/order-history/);

    const history = page.locator('app-order-history');
    await expect(history.getByText('No results found')).toBeVisible();
    await expect(history.getByText('You have not placed any orders yet.')).toBeVisible();
    await expect(history.getByText('Order ID')).toHaveCount(0);
    await expect(history.getByRole('table')).toHaveCount(0);
    await expect(page.getByText(/error/i)).toHaveCount(0);
  });
});
