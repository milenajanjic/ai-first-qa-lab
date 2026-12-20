// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import {
  addToBasket,
  fetchOrders,
  goToOrderSummary,
  money,
  placeOrder,
  setupLoggedInUser,
} from '../05-checkout/helper';
import { TEST_PRODUCTS } from './helper';

const { first, second } = TEST_PRODUCTS['matches-api'];

test.describe('Order contents, total and status', () => {
  test('Order history matches the server data', async ({ page, request }) => {
    // 1. Place an order, then read GET /rest/order-history via fetchOrders
    await setupLoggedInUser(page, request);
    await addToBasket(page, first);
    await addToBasket(page, second);
    await goToOrderSummary(page, 'Fast Delivery');
    const orderId = await placeOrder(page);

    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Show Orders and Payment Menu' }).click();
    await page.getByRole('menuitem', { name: 'Go to order history page' }).click();
    await expect(page).toHaveURL(/#\/order-history/);

    const history = page.locator('app-order-history');
    await expect(history.getByText('Order ID')).toHaveCount(1);

    const orders = await fetchOrders(page, request);
    expect(orders).toHaveLength(1);
    const [order] = orders;
    expect(order.orderId).toBe(orderId);
    expect(order.products).toHaveLength(2);

    // UI shows the same id, total and product names/quantities
    await expect(history.getByText(/^#[\w-]+$/)).toHaveText(`#${order.orderId}`);
    const totalPrice = history.getByText('Total Price', { exact: true }).first().locator('xpath=following-sibling::*[1]');
    await expect(totalPrice).toHaveText(money(Math.round(order.totalPrice * 100)));
    for (const product of order.products) {
      const row = history.getByRole('table').getByRole('row').filter({ hasText: product.name });
      await expect(row.getByRole('cell').nth(0)).toHaveText(product.name);
      await expect(row.getByRole('cell').nth(2)).toHaveText(String(product.quantity));
    }
  });
});
