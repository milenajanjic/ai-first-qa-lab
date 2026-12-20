// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import {
  BANANA,
  addToBasket,
  goToOrderSummary,
  money,
  placeOrder,
  productPriceCents,
  setupLoggedInUser,
} from '../05-checkout/helper';
import { TEST_PRODUCTS } from './helper';

const { twice } = TEST_PRODUCTS['quantity-and-line-total'];

test.describe('Order contents, total and status', () => {
  test('Quantity greater than one is reflected in line and total', async ({ page, request }) => {
    // 1. Add the first product twice and Banana Juice once, check out with Standard Delivery, open Order History
    await setupLoggedInUser(page, request);
    await page.goto('/#/search');
    const applePrice = await productPriceCents(page, twice);
    const bananaPrice = await productPriceCents(page, BANANA);
    await addToBasket(page, twice);
    await addToBasket(page, twice);
    await addToBasket(page, BANANA);
    await goToOrderSummary(page, 'Standard Delivery');
    await placeOrder(page);

    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Show Orders and Payment Menu' }).click();
    await page.getByRole('menuitem', { name: 'Go to order history page' }).click();
    await expect(page).toHaveURL(/#\/order-history/);

    const history = page.locator('app-order-history');
    await expect(history.getByText('Order ID')).toHaveCount(1);
    const table = history.getByRole('table');

    // First product row shows quantity 2 and line total = 2 x price
    const appleRow = table.getByRole('row').filter({ hasText: twice });
    await expect(appleRow.getByRole('cell').nth(1)).toHaveText(money(applePrice));
    await expect(appleRow.getByRole('cell').nth(2)).toHaveText('2');
    await expect(appleRow.getByRole('cell').nth(3)).toHaveText(money(2 * applePrice));

    // Banana Juice row quantity 1
    const bananaRow = table.getByRole('row').filter({ hasText: BANANA });
    await expect(bananaRow.getByRole('cell').nth(2)).toHaveText('1');
    await expect(bananaRow.getByRole('cell').nth(3)).toHaveText(money(bananaPrice));

    // Order Total Price = sum of line totals (Standard has 0 fee)
    const totalPrice = history.getByText('Total Price', { exact: true }).first().locator('xpath=following-sibling::*[1]');
    await expect(totalPrice).toHaveText(money(2 * applePrice + bananaPrice));
  });
});
