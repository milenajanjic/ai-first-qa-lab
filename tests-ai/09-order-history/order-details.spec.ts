// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import {
  DELIVERY,
  addToBasket,
  goToOrderSummary,
  money,
  placeOrder,
  productPriceCents,
  setupLoggedInUser,
} from '../05-checkout/helper';
import { TEST_PRODUCTS } from './helper';

const { first, second } = TEST_PRODUCTS['order-details'];

test.describe('Order contents, total and status', () => {
  test('Single order shows items, total and status', async ({ page, request }) => {
    // 1. Log in, add the two products (different prices), check out with Fast Delivery, place the order
    await setupLoggedInUser(page, request);
    await page.goto('/#/search');
    const firstPrice = await productPriceCents(page, first);
    const secondPrice = await productPriceCents(page, second);
    await addToBasket(page, first);
    await addToBasket(page, second);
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

    // Order total = line totals + delivery fee
    const totalPrice = history.getByText('Total Price', { exact: true }).first().locator('xpath=following-sibling::*[1]');
    await expect(totalPrice).toHaveText(money(firstPrice + secondPrice + DELIVERY['Fast Delivery'].fee));

    const table = history.getByRole('table');
    await expect(table.getByRole('columnheader', { name: 'Product' })).toBeVisible();
    await expect(table.getByRole('columnheader', { name: 'Price', exact: true })).toBeVisible();
    await expect(table.getByRole('columnheader', { name: 'Quantity' })).toBeVisible();
    await expect(table.getByRole('columnheader', { name: 'Total Price' })).toBeVisible();

    // One data row per product (header row excluded)
    await expect(table.getByRole('row').filter({ has: page.getByRole('cell') })).toHaveCount(2);
    const firstRow = table.getByRole('row').filter({ hasText: first });
    await expect(firstRow.getByRole('cell').nth(0)).toHaveText(first);
    await expect(firstRow.getByRole('cell').nth(1)).toHaveText(money(firstPrice));
    await expect(firstRow.getByRole('cell').nth(2)).toHaveText('1');
    await expect(firstRow.getByRole('cell').nth(3)).toHaveText(money(firstPrice));
    const secondRow = table.getByRole('row').filter({ hasText: second });
    await expect(secondRow.getByRole('cell').nth(0)).toHaveText(second);
    await expect(secondRow.getByRole('cell').nth(1)).toHaveText(money(secondPrice));
    await expect(secondRow.getByRole('cell').nth(2)).toHaveText('1');
    await expect(secondRow.getByRole('cell').nth(3)).toHaveText(money(secondPrice));
  });
});
