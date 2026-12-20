// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { APPLE, addToBasket, goToOrderSummary, placeOrder, setupLoggedInUser } from '../checkout/helper';

test.describe('Order contents, total and status', () => {
  test('Order controls are present', async ({ page, request }) => {
    // 1. Place an order, open Order History
    await setupLoggedInUser(page, request);
    await addToBasket(page, APPLE);
    await goToOrderSummary(page);
    const orderId = await placeOrder(page);

    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Show Orders and Payment Menu' }).click();
    await page.getByRole('menuitem', { name: 'Go to order history page' }).click();
    await expect(page).toHaveURL(/#\/order-history/);

    const history = page.locator('app-order-history');
    await expect(history.getByText('Order ID')).toHaveCount(1);
    await expect(history.getByRole('button', { name: 'Track Your Order' })).toBeVisible();
    // The same 'Print order confirmation' name is also used by the per-row review icons, so use the first (card) one
    await expect(history.getByRole('button', { name: 'Print order confirmation' }).first()).toBeVisible();

    // Clicking 'Track Your Order' opens the track-result page for that order id
    await history.getByRole('button', { name: 'Track Your Order' }).click();
    await expect(page).toHaveURL(new RegExp(`#/track-result\\?id=${orderId}$`));
    const track = page.locator('app-track-result');
    await expect(track.getByRole('heading', { name: /Search Results/ })).toContainText(orderId);
    await expect(track.getByRole('heading', { name: 'Ordered products' })).toBeVisible();
    await expect(track.getByRole('cell', { name: APPLE })).toBeVisible();
  });
});
