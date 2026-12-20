// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import {
  BANANA,
  CARROT,
  addToBasket,
  goToOrderSummary,
  money,
  moneyText,
  placeOrder,
  productPriceCents,
  setupLoggedInUser,
} from '../05-checkout/helper';
import { TEST_PRODUCTS } from './helper';

const GRAPE = 'Grape Juice (1000ml)';
const GREEN_SMOOTHIE = 'Green Smoothie';

test.describe('Edge cases', () => {
  test('Many products in one order', async ({ page, request }) => {
    const products = [TEST_PRODUCTS['many-products'].product, BANANA, CARROT, GRAPE, GREEN_SMOOTHIE];

    // 1. Add five different products, check out, open Order History
    await setupLoggedInUser(page, request);
    await page.goto('/#/search');
    const prices: number[] = [];
    for (const product of products) {
      prices.push(await productPriceCents(page, product));
    }

    for (const product of products) {
      await addToBasket(page, product);
    }
    await goToOrderSummary(page, 'Standard Delivery');
    const orderId = await placeOrder(page);

    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Show Orders and Payment Menu' }).click();
    await page.getByRole('menuitem', { name: 'Go to order history page' }).click();
    await expect(page).toHaveURL(/#\/order-history/);

    // All five products are rows of a single order card
    const orders = page.locator('app-order-history .orders-container > div');
    await expect(orders).toHaveCount(1);
    const card = orders.first();
    await expect(card).toContainText(`#${orderId}`);

    const rows = card.getByRole('row').filter({ has: page.getByRole('cell') });
    await expect(rows).toHaveCount(products.length);

    for (const [i, product] of products.entries()) {
      const row = rows.filter({ hasText: product });
      await expect(row).toHaveCount(1);
      const cells = row.getByRole('cell');
      await expect(cells.nth(1)).toHaveText(money(prices[i]));
      await expect(cells.nth(2)).toHaveText('1');
      await expect(cells.nth(3)).toHaveText(money(prices[i]));
    }

    // Order total is the sum of the line totals (Standard Delivery has no fee)
    const total = prices.reduce((sum, p) => sum + p, 0);
    await expect(card.getByText('Total Price').first().locator('..')).toContainText(moneyText(total));
    await expect(card).not.toContainText('NaN');
  });
});
