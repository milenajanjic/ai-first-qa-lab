import { test, expect } from '@playwright/test';
import { addToBasket, goToOrderSummary, placeOrder, setupLoggedInUser } from '../tests-ai/05-checkout/helper';

test.describe('Order tracking (IDOR)', () => {
  // Verified manually (2026-12-21): /rest/track-order/<orderId> without login returned the order with a weakly
  // masked email (t*st@t*st.c*m), products, total, paymentId and addressId. The order ID is the only protection.
  test.fail('FINDING: order tracking without login exposes personal data and internal IDs', async ({ page, request }) => {
    // User A places a real order.
    await setupLoggedInUser(page, request);
    await addToBasket(page, 'Orange Juice (1000ml)');
    await goToOrderSummary(page);
    const orderId = await placeOrder(page);

    // An anonymous caller asks for that order ('request' carries no login).
    const response = await request.get(`/rest/track-order/${orderId}`);
    expect(response.status()).toBe(200);
    const order = (await response.json()).data[0];

    // Control: we are looking at the right order.
    expect(order.orderId).toBe(orderId);

    // Public tracking may show status and ETA, nothing that identifies or describes the customer.
    expect(order).not.toHaveProperty('email');
    expect(order).not.toHaveProperty('products');
    expect(order).not.toHaveProperty('paymentId');
    expect(order).not.toHaveProperty('addressId');
  });
});