// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import {
  APPLE,
  CARROT,
  addToBasket,
  goToOrderSummary,
  money,
  placeOrder,
  productPriceCents,
  setupLoggedInUser,
} from '../checkout/helper';

test.describe('Order contents, total and status', () => {
  test('Single order shows items, total and status', async ({ page, request }) => {
    // 1. Log in, add Apple Juice and Carrot Juice, check out with Fast Delivery, place the order
    await setupLoggedInUser(page, request);
    await page.goto('/#/search');
    const applePrice = await productPriceCents(page, APPLE);
    const carrotPrice = await productPriceCents(page, CARROT);
    await addToBasket(page, APPLE);
    await addToBasket(page, CARROT);
    await goToOrderSummary(page, 'Fast Delivery');
    const orderId = await placeOrder(page);

    // 2. Open Order History from the Account menu
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Show Orders and Payment Menu' }).click();
    await page.getByRole('menuitem', { name: 'Go to order history page' }).click();
    await expect(page).toHaveURL(/#\/order-history/);

    const history = page.locator('app-order-history');
    await expect(history.getByText('Order ID')).toHaveCount(1);
    await expect(history.getByText(/^#[\w-]+$/)).toHaveText(`#${orderId}`);
    await expect(history.getByText('In Transit')).toBeVisible();

    const table = history.getByRole('table');
    await expect(table.getByRole('columnheader', { name: 'Product' })).toBeVisible();
    await expect(table.getByRole('columnheader', { name: 'Price', exact: true })).toBeVisible();
    await expect(table.getByRole('columnheader', { name: 'Quantity' })).toBeVisible();
    await expect(table.getByRole('columnheader', { name: 'Total Price' })).toBeVisible();

    // One data row per product (header row excluded)
    await expect(table.getByRole('row').filter({ has: page.getByRole('cell') })).toHaveCount(2);
    const appleRow = table.getByRole('row').filter({ hasText: APPLE });
    await expect(appleRow.getByRole('cell').nth(0)).toHaveText(APPLE);
    await expect(appleRow.getByRole('cell').nth(1)).toHaveText(money(applePrice));
    await expect(appleRow.getByRole('cell').nth(2)).toHaveText('1');
    await expect(appleRow.getByRole('cell').nth(3)).toHaveText(money(applePrice));
    const carrotRow = table.getByRole('row').filter({ hasText: CARROT });
    await expect(carrotRow.getByRole('cell').nth(0)).toHaveText(CARROT);
    await expect(carrotRow.getByRole('cell').nth(1)).toHaveText(money(carrotPrice));
    await expect(carrotRow.getByRole('cell').nth(2)).toHaveText('1');
    await expect(carrotRow.getByRole('cell').nth(3)).toHaveText(money(carrotPrice));
  });
});
