// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import {
  APPLE,
  BANANA,
  addToBasket,
  chooseDeliveryAndContinue,
  goToOrderSummary,
  money,
  placeOrder,
  productPriceCents,
  selectAddressAndContinue,
  selectCardAndContinue,
  setupLoggedInUser,
  startCheckout,
} from '../checkout/helper';

test.describe('Multiple orders', () => {
  test('Two orders are both listed as separate cards', async ({ page, request }) => {
    // 1. Place order A (Apple Juice), then order B (Banana Juice) as the same user
    await setupLoggedInUser(page, request);
    await page.goto('/#/search');
    const applePrice = await productPriceCents(page, APPLE);
    const bananaPrice = await productPriceCents(page, BANANA);

    await addToBasket(page, APPLE);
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

    const orders = page.locator('app-order-history .orders-container > div');
    await expect(orders).toHaveCount(2);

    // Observed ordering: newest order first
    const cardB = orders.nth(0);
    const cardA = orders.nth(1);

    await expect(cardB).toContainText(`#${orderB}`);
    await expect(cardB).toContainText('In Transit');
    await expect(cardB).toContainText(money(bananaPrice));
    await expect(cardB.getByText(BANANA)).toBeVisible();
    await expect(cardB.getByText(APPLE)).toHaveCount(0);

    await expect(cardA).toContainText(`#${orderA}`);
    await expect(cardA).toContainText('In Transit');
    await expect(cardA).toContainText(money(applePrice));
    await expect(cardA.getByText(APPLE)).toBeVisible();
    await expect(cardA.getByText(BANANA)).toHaveCount(0);

    // One product row per card (header row excluded)
    await expect(cardA.getByRole('row').filter({ has: page.getByRole('cell') })).toHaveCount(1);
    await expect(cardB.getByRole('row').filter({ has: page.getByRole('cell') })).toHaveCount(1);
  });
});
