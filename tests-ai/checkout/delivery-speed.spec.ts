// spec: specs/05-checkout.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import {
  APPLE, DELIVERY, addAddressAndContinue, addCardAndContinue, addToBasket, chooseDeliveryAndContinue, moneyText,
  fetchOrders, placeOrder, productPriceCents, selectCardAndContinue, setupLoggedInUser, startCheckout,
} from './helper';

test.describe('Checkout', () => {
  test('Delivery speed changes the delivery cost and the total', async ({ page, request }) => {
    await setupLoggedInUser(page, request);
    const price = await productPriceCents(page, APPLE);
    await addToBasket(page, APPLE);
    await startCheckout(page);
    await addAddressAndContinue(page);

    // 1. Nothing selected yet: cannot continue.
    const continueButton = page.getByRole('button', { name: 'Proceed to delivery method selection' });
    await expect(continueButton).toBeDisabled();

    // 2. One Day Delivery, then the review.
    await page.getByRole('row', { name: /One Day Delivery/ }).getByRole('radio').click();
    await expect(continueButton).toBeEnabled();
    await continueButton.click();
    await expect(page).toHaveURL(/#\/payment\/shop/);
    await addCardAndContinue(page);

    const oneDay = DELIVERY['One Day Delivery'].fee;
    await expect(page.getByRole('row', { name: /^Delivery/ })).toContainText(moneyText(oneDay));
    await expect(page.getByRole('row', { name: /^Total Price/ })).toContainText(moneyText(price + oneDay));

    // 3. Go back to delivery with browser history (review-and-back covers the page's own Back button),
    //    choose Standard Delivery, review again.
    await page.goBack();
    await expect(page).toHaveURL(/#\/payment\/shop/);
    await page.goBack();
    await expect(page).toHaveURL(/#\/delivery-method/);
    await chooseDeliveryAndContinue(page, 'Standard Delivery');
    await selectCardAndContinue(page);

    await expect(page.getByRole('row', { name: /^Delivery/ })).toContainText(moneyText(0));
    await expect(page.getByRole('row', { name: /^Total Price/ })).toContainText(moneyText(price));

    // 4. The order that is placed carries the changed delivery choice: the stored total is the item price only.
    await placeOrder(page);
    const orders = await fetchOrders(page, request);
    expect(orders).toHaveLength(1);
    expect(orders[0].totalPrice).toBeCloseTo(price / 100, 2);
  });
});
