// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import {
  addToBasket,
  goToOrderSummary,
  money,
  moneyText,
  placeOrder,
  productPriceCents,
  setupLoggedInUser,
} from '../05-checkout/helper';

const FRUIT_PRESS = 'Fruit Press';

test.describe('Edge cases', () => {
  test('Order with expensive product renders correctly', async ({ page, request }) => {
    // 1. Order Fruit Press (89.99) and open Order History
    await setupLoggedInUser(page, request);
    await page.goto('/#/search');
    const price = await productPriceCents(page, FRUIT_PRESS);
    expect(price).toBe(8999);

    await addToBasket(page, FRUIT_PRESS);
    await goToOrderSummary(page, 'Standard Delivery');
    const orderId = await placeOrder(page);

    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Show Orders and Payment Menu' }).click();
    await page.getByRole('menuitem', { name: 'Go to order history page' }).click();
    await expect(page).toHaveURL(/#\/order-history/);

    const orders = page.locator('app-order-history .orders-container > div');
    await expect(orders).toHaveCount(1);
    const card = orders.first();
    await expect(card).toContainText(`#${orderId}`);

    // Order total (Standard Delivery has no fee) is shown in full
    const totalBlock = card.getByText('Total Price').first().locator('..');
    await expect(totalBlock).toContainText(moneyText(price));

    // Product row: name, price, quantity and line total are intact
    const row = card.getByRole('row').filter({ has: page.getByRole('cell') });
    await expect(row).toHaveCount(1);
    const cells = row.getByRole('cell');
    await expect(cells.nth(0)).toHaveText(FRUIT_PRESS);
    await expect(cells.nth(1)).toHaveText(money(price));
    await expect(cells.nth(2)).toHaveText('1');
    await expect(cells.nth(3)).toHaveText(money(price));
    await expect(card).not.toContainText('NaN');
  });
});
