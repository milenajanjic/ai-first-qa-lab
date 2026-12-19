// spec: specs/05-checkout.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import {
  APPLE, CARROT, DELIVERY, addToBasket, chooseDeliveryAndContinue, goToOrderSummary, moneyText, productPriceCents,
  selectCardAndContinue, setupLoggedInUser,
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
  });
});
