// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect, type Page } from '@playwright/test';
import {
  DELIVERY,
  addToBasket,
  goToOrderSummary,
  money,
  placeOrder,
  productPriceCents,
  setupLoggedInUser,
  type DeliverySpeed,
} from '../05-checkout/helper';
import { TEST_PRODUCTS } from './helper';

const { product } = TEST_PRODUCTS['total-with-delivery'];

async function openOrderHistory(page: Page) {
  await page.getByRole('button', { name: 'Show/hide account menu' }).click();
  await page.getByRole('menuitem', { name: 'Show Orders and Payment Menu' }).click();
  await page.getByRole('menuitem', { name: 'Go to order history page' }).click();
  await expect(page).toHaveURL(/#\/order-history/);
}

test.describe('Order contents, total and status', () => {
  test('Order total includes delivery fee', async ({ browser, request }) => {
    const speeds: DeliverySpeed[] = ['Standard Delivery', 'One Day Delivery'];

    for (const speed of speeds) {
      // 1. Place an order for the product with this delivery speed (each order by its own user)
      const context = await browser.newContext({ baseURL: test.info().project.use.baseURL });
      const page = await context.newPage();
      await setupLoggedInUser(page, request);
      await page.goto('/#/search');
      const price = await productPriceCents(page, product);
      await addToBasket(page, product);
      await goToOrderSummary(page, speed);
      await placeOrder(page);

      await openOrderHistory(page);
      const history = page.locator('app-order-history');
      await expect(history.getByText('Order ID')).toHaveCount(1);

      // Total Price equals line total plus delivery fee, formatted with two decimals and never NaN
      const expectedTotal = money(price + DELIVERY[speed].fee);
      const totalPrice = history.getByText('Total Price', { exact: true }).first().locator('xpath=following-sibling::*[1]');
      await expect(totalPrice).toHaveText(expectedTotal);
      await expect(totalPrice).toHaveText(/^\d+\.\d{2}¤$/);
      await expect(history).not.toContainText('NaN');

      await context.close();
    }
  });
});
