// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import {
  addToBasket,
  goToOrderSummary,
  moneyText,
  placeOrder,
  productPriceCents,
  setupLoggedInUser,
} from '../05-checkout/helper';
import { TEST_PRODUCTS } from './helper';

const { product } = TEST_PRODUCTS['browser-back'];

test.describe('Edge cases', () => {
  test('Order History page survives navigation back', async ({ page, request }) => {
    await setupLoggedInUser(page, request);
    await page.goto('/#/search');
    const price = await productPriceCents(page, product);
    await addToBasket(page, product);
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
    await expect(orders.first()).toContainText(moneyText(price));
    expect(consoleErrors).toEqual([]);
  });
});
