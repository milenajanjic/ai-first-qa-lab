// spec: specs/05-checkout.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import {
  APPLE, CARROT, DELIVERY, addAddressAndContinue, addCardAndContinue, addToBasket, chooseDeliveryAndContinue,
  expectPayButton, fetchOrders, goToOrderSummary, moneyText, placeOrder, productPriceCents, selectCardAndContinue,
  setupLoggedInUser, startCheckout,
} from './helper';

test.describe('Checkout', () => {
  test('Review order shows an accurate summary and totals stay correct after going back and forward', async ({ page, request }) => {
    await setupLoggedInUser(page, request);
    const applePrice = await productPriceCents(page, APPLE);
    const carrotPrice = await productPriceCents(page, CARROT);
    expect(carrotPrice, 'the two products must have different prices for this test').not.toBe(applePrice);
    const fee = DELIVERY['Fast Delivery'].fee;
    const items = 2 * applePrice + carrotPrice;

    // 1. Two Apple Juice and one Carrot Juice, up to the order summary.
    await addToBasket(page, APPLE);
    await addToBasket(page, APPLE);
    await addToBasket(page, CARROT);
    await goToOrderSummary(page, 'Fast Delivery');

    const appleRow = page.getByRole('row').filter({ hasText: APPLE });
    const carrotRow = page.getByRole('row').filter({ hasText: CARROT });
    await expect(appleRow.getByRole('cell', { name: '2', exact: true })).toBeVisible();
    await expect(appleRow.getByRole('cell', { name: moneyText(applePrice) })).toBeVisible();
    await expect(carrotRow.getByRole('cell', { name: '1', exact: true })).toBeVisible();
    await expect(carrotRow.getByRole('cell', { name: moneyText(carrotPrice) })).toBeVisible();
    const expectTotals = async () => {
      await expect(page.getByRole('row', { name: /^Items/ })).toContainText(moneyText(items));
      await expect(page.getByRole('row', { name: /^Delivery/ })).toContainText(moneyText(fee));
      await expect(page.getByRole('row', { name: /^Promotion/ })).toContainText(moneyText(0));
      await expect(page.getByRole('row', { name: /^Total Price/ })).toContainText(moneyText(items + fee));
    };
    await expectTotals();

    // 2. Go back to payment and delivery, then forward to the review again.
    // Whether earlier selections are kept or must be reselected is not pinned: the steps below work either way.
    await page.goBack();
    await expect(page).toHaveURL(/#\/payment\/shop/);
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(page).toHaveURL(/#\/delivery-method/);
    await chooseDeliveryAndContinue(page, 'Fast Delivery');
    await selectCardAndContinue(page);

    await expectTotals();
    await expect(appleRow.getByRole('cell', { name: '2', exact: true })).toBeVisible();
    await expect(carrotRow.getByRole('cell', { name: '1', exact: true })).toBeVisible();

    // 3. The order that is placed after the round trip holds the same quantities and total on the server.
    await placeOrder(page);
    const orders = await fetchOrders(page, request);
    expect(orders).toHaveLength(1);
    expect(orders[0].totalPrice).toBeCloseTo((items + fee) / 100, 2);
    const quantities = Object.fromEntries(orders[0].products.map((p) => [p.name, p.quantity]));
    expect(quantities).toEqual({ [APPLE]: 2, [CARROT]: 1 });
  });

  // Finding: after reaching the order summary and pressing the browser Back button, the payment page shows
  // 'Pay NaN¤' on the Pay button. Confirmed by hand. Expected to fail until the app is fixed.
  test('Pay button shows the correct total after browser Back', async ({ page, request }) => {
    test.fail(true, 'Finding: after browser Back from the order summary the Pay button shows "Pay NaN¤"');
    await setupLoggedInUser(page, request);
    const price = await productPriceCents(page, APPLE);
    const fee = DELIVERY['Fast Delivery'].fee;
    await addToBasket(page, APPLE);
    await startCheckout(page);
    await addAddressAndContinue(page);
    await chooseDeliveryAndContinue(page, 'Fast Delivery');
    // Control: on the first visit the Pay button shows the right amount (this also proves the locator and the
    // expected number). VERIFY BY HAND that Pay includes delivery; if it shows the item price only, use `price`.
    await expectPayButton(page, price + fee);
    await addCardAndContinue(page);

    await page.goBack();
    // Controls: browser Back landed on the payment page and the Pay button is there.
    await expect(page).toHaveURL(/#\/payment\/shop/);
    await expect(page.getByRole('button', { name: /^Pay / })).toBeVisible();
    // Intended assertion, the only one expected to fail:
    await expectPayButton(page, price + fee);
  });
});
