// spec: specs/05-checkout.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import {
  ADDRESS, APPLE, BANANA, CARD, DELIVERY, addToBasket, chooseDeliveryAndContinue, fetchOrders, goToOrderSummary,
  money, placeOrder, productPriceCents, selectAddressAndContinue, selectCardAndContinue, setupLoggedInUser,
  startCheckout,
} from './helper';

test.describe('Checkout', () => {
  test('Second checkout reuses the saved address and card', async ({ page, request }) => {
    await setupLoggedInUser(page, request);
    const bananaPrice = await productPriceCents(page, BANANA);

    // First order (setup): Apple Juice, new address, Fast Delivery, new card
    await addToBasket(page, APPLE);
    await goToOrderSummary(page, 'Fast Delivery');
    await placeOrder(page);
    await expect(page.getByRole('heading', { name: 'Thank you for your purchase!' })).toBeVisible();

    // Second order: another product, start checkout again
    await addToBasket(page, BANANA);
    await startCheckout(page);

    // 1. The saved address is listed once.
    const savedAddressRow = page.getByRole('row').filter({ hasText: ADDRESS.name });
    await expect(savedAddressRow).toHaveCount(1);
    await expect(savedAddressRow.getByRole('cell', { name: ADDRESS.line })).toBeVisible();
    await expect(savedAddressRow.getByRole('cell', { name: ADDRESS.country })).toBeVisible();

    // 2. Select it, choose Standard Delivery.
    await selectAddressAndContinue(page);
    await chooseDeliveryAndContinue(page, 'Standard Delivery');

    // The saved card is listed once; Standard Delivery is free, so Pay shows the item price only.
    const savedCardRow = page.getByRole('row').filter({ hasText: CARD.masked });
    await expect(savedCardRow).toHaveCount(1);
    await expect(savedCardRow.getByRole('cell', { name: CARD.name })).toBeVisible();
    await expect(savedCardRow.getByRole('cell', { name: `${CARD.month}/${CARD.year}` })).toBeVisible();
    await expect(page.getByRole('button', { name: `Pay ${money(bananaPrice)}` })).toBeVisible();

    // 3. Select the saved card, review, place the order.
    await selectCardAndContinue(page);
    await placeOrder(page);
    await expect(page.getByRole('heading', { name: 'Thank you for your purchase!' })).toBeVisible();
    await expect(page.getByText(`Your order will be delivered in ${DELIVERY['Standard Delivery'].days} days.`)).toBeVisible();
    await expect(page.getByRole('cell', { name: BANANA })).toBeVisible();

    // Server side: two orders; the newest holds only the new product at the right total.
    const orders = await fetchOrders(page, request);
    expect(orders).toHaveLength(2);
    const second = orders.find((o) => o.products.some((p) => p.name === BANANA));
    expect(second, 'order containing the Banana Juice').toBeDefined();
    expect(second!.products.map((p) => p.name)).toEqual([BANANA]);
    expect(second!.totalPrice).toBeCloseTo(bananaPrice / 100, 2);
  });
});
