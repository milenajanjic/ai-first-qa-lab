// spec: specs/05-checkout.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { APPLE, addToBasket, fetchOrders, goToOrderSummary, openBasket, placeOrder, setupLoggedInUser } from './helper';

test.describe('Checkout', () => {
  test('Basket is empty after an order and revisiting does not create a second order', async ({ page, request }) => {
    await setupLoggedInUser(page, request);
    await addToBasket(page, APPLE);

    // Positive control: before the order the basket holds the item and the badge shows 1.
    await openBasket(page);
    await expect(page.getByRole('row').filter({ hasText: APPLE })).toHaveCount(1);
    await expect(page.getByRole('button', { name: 'Show the shopping cart' })).toContainText(/Basket\s*1$/);
    // Positive control for the disabled check below: with an item in the basket, Checkout is enabled.
    await expect(page.getByRole('button', { name: 'Checkout' })).toBeEnabled();

    await goToOrderSummary(page, 'Fast Delivery');
    const orderId = await placeOrder(page);

    // 1. The basket is empty and Checkout is disabled (an empty basket cannot be checked out).
    await openBasket(page);
    await expect(page.getByRole('button', { name: 'Show the shopping cart' })).toContainText(/Basket\s*0$/);
    await expect(page.getByText('Total Price: 0¤')).toBeVisible();
    await expect(page.getByRole('row').filter({ hasText: APPLE })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Checkout' })).toBeDisabled();

    // 2. Try to place the order again from the order summary (browser Back, then Complete your purchase if the
    //    app still offers it), and revisit the completion page: still exactly one order on the server.
    //    VERIFY BY HAND what the app shows after Back here; the assertions hold whichever way it behaves.
    await page.goBack();
    await page.waitForLoadState('networkidle');
    const complete = page.getByRole('button', { name: 'Complete your purchase' });
    if (await complete.isVisible()) {
      await complete.click();
      await page.waitForLoadState('networkidle');
    }
    await page.goto(`/#/order-completion/${orderId}`);
    const orders = await fetchOrders(page, request);
    expect(orders).toHaveLength(1);
    expect(orders[0].orderId).toBe(orderId);

    await page.goto('/#/order-history');
    await expect(page.getByText(`#${orderId}`)).toBeVisible();
  });
});
