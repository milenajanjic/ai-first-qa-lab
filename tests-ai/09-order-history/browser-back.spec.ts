// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import {
  APPLE,
  addToBasket,
  goToOrderSummary,
  money,
  placeOrder,
  productPriceCents,
  setupLoggedInUser,
} from '../checkout/helper';

test.describe('Edge cases', () => {
  test('Order History page survives navigation back', async ({ page, request }) => {
    await setupLoggedInUser(page, request);
    await page.goto('/#/search');
    const price = await productPriceCents(page, APPLE);
    await addToBasket(page, APPLE);
    await goToOrderSummary(page, 'Standard Delivery');
    const orderId = await placeOrder(page);

    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (error) => consoleErrors.push(error.message));

    // 1. Open Order History, go to Digital Wallet from the menu, press browser Back
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Show Orders and Payment Menu' }).click();
    await page.getByRole('menuitem', { name: 'Go to order history page' }).click();
    await expect(page).toHaveURL(/#\/order-history/);

    const orders = page.locator('app-order-history .orders-container > div');
    await expect(orders).toHaveCount(1);
    await expect(orders.first()).toContainText(`#${orderId}`);

    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Show Orders and Payment Menu' }).click();
    await page.getByRole('menuitem', { name: 'Go to wallet page' }).click();
    await expect(page).toHaveURL(/#\/wallet/);

    await page.goBack();

    // Order History is shown again with the same order and no console errors
    await expect(page).toHaveURL(/#\/order-history/);
    await expect(page.locator('app-order-history').getByText('Order History', { exact: true })).toBeVisible();
    await expect(orders).toHaveCount(1);
    await expect(orders.first()).toContainText(`#${orderId}`);
    await expect(orders.first()).toContainText('In Transit');
    await expect(orders.first()).toContainText(money(price));
    expect(consoleErrors).toEqual([]);
  });
});
