// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import {
  BANANA,
  addToBasket,
  chooseDeliveryAndContinue,
  goToOrderSummary,
  placeOrder,
  selectAddressAndContinue,
  selectCardAndContinue,
  setupLoggedInUser,
  startCheckout,
} from '../05-checkout/helper';
import { TEST_PRODUCTS } from './helper';

const { orderA: productA } = TEST_PRODUCTS['order-sorting'];

test.describe('Multiple orders', () => {
  test('Newest order is listed first', async ({ page, request }) => {
    // 1. Place order A, then order B as the same user
    await setupLoggedInUser(page, request);
    await addToBasket(page, productA);
    await goToOrderSummary(page, 'Standard Delivery');
    const orderA = await placeOrder(page);

    // Address and card are already saved after the first order, so select them instead of adding new ones
    await addToBasket(page, BANANA);
    await startCheckout(page);
    await selectAddressAndContinue(page);
    await chooseDeliveryAndContinue(page, 'Standard Delivery');
    await selectCardAndContinue(page);
    const orderB = await placeOrder(page);
    expect(orderB).not.toBe(orderA);

    // 2. Open Order History
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Show Orders and Payment Menu' }).click();
    await page.getByRole('menuitem', { name: 'Go to order history page' }).click();
    await expect(page).toHaveURL(/#\/order-history/);

    // Verified manually: the newest order is on top
    const orders = page.locator('app-order-history .orders-container > div');
    await expect(orders).toHaveCount(2);
    await expect(orders.nth(0)).toContainText(`#${orderB}`);
    await expect(orders.nth(1)).toContainText(`#${orderA}`);
  });
});
