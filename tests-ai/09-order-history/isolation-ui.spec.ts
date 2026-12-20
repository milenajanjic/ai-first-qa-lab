// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import {
  BANANA,
  addToBasket,
  createUser,
  dismissBanners,
  goToOrderSummary,
  loginViaUi,
  placeOrder,
} from '../05-checkout/helper';
import { TEST_PRODUCTS } from './helper';

const { productA } = TEST_PRODUCTS['isolation-ui'];

test.describe('Order privacy (own orders only)', () => {
  test("User B does not see user A's orders", async ({ page, request }) => {
    const history = page.locator('app-order-history');
    const cards = page.locator('app-order-history .orders-container > div');

    async function openOrderHistory() {
      await page.getByRole('button', { name: 'Show/hide account menu' }).click();
      await page.getByRole('menuitem', { name: 'Show Orders and Payment Menu' }).click();
      await page.getByRole('menuitem', { name: 'Go to order history page' }).click();
      await expect(page).toHaveURL(/#\/order-history/);
    }

    // 1. Create users A and B. As A place an order with the first product and note its id
    await dismissBanners(page);
    const userA = await createUser(request, 'isolation-a');
    const userB = await createUser(request, 'isolation-b');
    await loginViaUi(page, userA.email, userA.password);
    await addToBasket(page, productA);
    await goToOrderSummary(page, 'Standard Delivery');
    const orderA = await placeOrder(page);

    await openOrderHistory();
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText(`#${orderA}`);
    await expect(cards.first().getByText(productA)).toBeVisible();

    // 2. Log out, log in as B, open Order History
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Logout' }).click();
    await loginViaUi(page, userB.email, userB.password);
    await openOrderHistory();

    await expect(history.getByText('No results found')).toBeVisible();
    await expect(history.getByText('You have not placed any orders yet.')).toBeVisible();
    await expect(cards).toHaveCount(0);
    await expect(history).not.toContainText(orderA);
    await expect(history.getByText(productA)).toHaveCount(0);

    // 3. As B place an order for Banana Juice and reopen Order History
    await addToBasket(page, BANANA);
    await goToOrderSummary(page, 'Standard Delivery');
    const orderB = await placeOrder(page);
    expect(orderB).not.toBe(orderA);

    await openOrderHistory();
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText(`#${orderB}`);
    await expect(cards.first().getByText(BANANA)).toBeVisible();
    await expect(history).not.toContainText(orderA);
    await expect(history.getByText(productA)).toHaveCount(0);
  });
});
