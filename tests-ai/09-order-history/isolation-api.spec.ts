// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import {
  APPLE,
  BANANA,
  addToBasket,
  fetchOrders,
  goToOrderSummary,
  placeOrder,
  setupLoggedInUser,
} from '../checkout/helper';

test.describe('Order privacy (own orders only)', () => {
  test("Order history API returns only the caller's orders", async ({ page, browser, request }) => {
    // 1. Place an order as A and an order as B (separate contexts)
    await setupLoggedInUser(page, request);
    await addToBasket(page, APPLE);
    await goToOrderSummary(page, 'Standard Delivery');
    const orderA = await placeOrder(page);

    const contextB = await browser.newContext();
    try {
      const pageB = await contextB.newPage();
      await setupLoggedInUser(pageB, contextB.request);
      await addToBasket(pageB, BANANA);
      await goToOrderSummary(pageB, 'Standard Delivery');
      const orderB = await placeOrder(pageB);
      expect(orderB).not.toBe(orderA);

      const ordersA = await fetchOrders(page, request);
      expect(ordersA.map((o) => o.orderId)).toEqual([orderA]);
      expect(ordersA[0].products.map((p) => p.name)).toEqual([APPLE]);

      const ordersB = await fetchOrders(pageB, contextB.request);
      expect(ordersB.map((o) => o.orderId)).toEqual([orderB]);
      expect(ordersB[0].products.map((p) => p.name)).toEqual([BANANA]);
    } finally {
      await contextB.close();
    }

    // 2. Call GET /rest/order-history without a token
    // Observed: the server answers with an error page (HTTP 500), not with data
    const anonymous = await request.get('/rest/order-history');
    expect(anonymous.ok()).toBe(false);
    expect(anonymous.status()).toBe(500);
    const body = await anonymous.text();
    expect(body).not.toContain(orderA);
    expect(body).not.toContain('orderId');
  });
});
