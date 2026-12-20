// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import {
  addToBasket,
  chooseDeliveryAndContinue,
  goToOrderSummary,
  moneyText,
  placeOrder,
  productPriceCents,
  selectAddressAndContinue,
  selectCardAndContinue,
  setupLoggedInUser,
  startCheckout,
} from '../05-checkout/helper';
import { TEST_PRODUCTS } from './helper';

const { orderA: productA, orderB: productB } = TEST_PRODUCTS['multiple-orders'];

test.describe('Multiple orders', () => {
  test('Two orders are both listed as separate cards', async ({ page, request }) => {
    // 1. Place order A (first product), then order B (second product, different price) as the same user
    await setupLoggedInUser(page, request);
    await page.goto('/#/search');
    const priceA = await productPriceCents(page, productA);
    const priceB = await productPriceCents(page, productB);

    await addToBasket(page, productA);
    await goToOrderSummary(page, 'Standard Delivery');
    const orderA = await placeOrder(page);

    // Address and card are already saved after the first order, so select them instead of adding new ones
    await addToBasket(page, productB);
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

    const orders = page.locator('app-order-history .orders-container > div');
    await expect(orders).toHaveCount(2);

    // Each card is found by its order id, so these checks do not depend on the order of the cards
    const cardA = orders.filter({ hasText: `#${orderA}` });
    const cardB = orders.filter({ hasText: `#${orderB}` });
    await expect(cardA).toHaveCount(1);
    await expect(cardB).toHaveCount(1);

    await expect(cardB).toContainText('In Transit');
    await expect(cardB).toContainText(moneyText(priceB));
    await expect(cardB.getByText(productB)).toBeVisible();
    await expect(cardB.getByText(productA)).toHaveCount(0);

    await expect(cardA).toContainText('In Transit');
    await expect(cardA).toContainText(moneyText(priceA));
    await expect(cardA.getByText(productA)).toBeVisible();
    await expect(cardA.getByText(productB)).toHaveCount(0);

    // One product row per card (header row excluded)
    await expect(cardA.getByRole('row').filter({ has: page.getByRole('cell') })).toHaveCount(1);
    await expect(cardB.getByRole('row').filter({ has: page.getByRole('cell') })).toHaveCount(1);
  });
});
