// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { APPLE, addToBasket, goToOrderSummary, placeOrder, setupLoggedInUser } from '../checkout/helper';

test.describe('Order privacy (own orders only)', () => {
  test('Logout clears order history from view', async ({ page, request }) => {
    // 1. As a user with an order, view Order History
    await setupLoggedInUser(page, request);
    await addToBasket(page, APPLE);
    await goToOrderSummary(page, 'Standard Delivery');
    const orderId = await placeOrder(page);

    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Show Orders and Payment Menu' }).click();
    await page.getByRole('menuitem', { name: 'Go to order history page' }).click();
    await expect(page).toHaveURL(/#\/order-history/);
    const history = page.locator('app-order-history');
    await expect(history).toContainText(`#${orderId}`);

    // Click Logout, then navigate to /#/order-history
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Logout' }).click();
    await page.goto('/#/order-history');

    // Observed: the page shows the empty state, with no order data for the logged-out visitor
    await expect(history.getByText('No results found')).toBeVisible();
    await expect(history.getByText('You have not placed any orders yet.')).toBeVisible();
    await expect(history).not.toContainText(orderId);
    await expect(history.getByText('Order ID')).toHaveCount(0);
    await expect(history.getByText(APPLE)).toHaveCount(0);
    await expect(history.getByRole('table')).toHaveCount(0);
  });
});
