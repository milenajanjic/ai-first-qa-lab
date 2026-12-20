// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { addToBasket, goToOrderSummary, placeOrder, setupLoggedInUser } from '../05-checkout/helper';
import { TEST_PRODUCTS } from './helper';

const { product } = TEST_PRODUCTS['new-order-appears'];

async function openOrderHistory(page: import('@playwright/test').Page) {
  await page.getByRole('button', { name: 'Show/hide account menu' }).click();
  await page.getByRole('menuitem', { name: 'Show Orders and Payment Menu' }).click();
  await page.getByRole('menuitem', { name: 'Go to order history page' }).click();
  await expect(page).toHaveURL(/#\/order-history/);
}

test.describe('Multiple orders', () => {
  test('New order appears without re-login', async ({ page, request }) => {
    // 1. Open Order History (empty), then place an order and return to Order History
    await setupLoggedInUser(page, request);
    await openOrderHistory(page);
    const history = page.locator('app-order-history');
    await expect(history.getByText('You have not placed any orders yet.')).toBeVisible();

    await addToBasket(page, product);
    await goToOrderSummary(page, 'Standard Delivery');
    const orderId = await placeOrder(page);

    await openOrderHistory(page);
    await expect(history.getByText('You have not placed any orders yet.')).toHaveCount(0);
    await expect(history.getByText('No results found')).toHaveCount(0);
    await expect(history.getByText('Order ID')).toHaveCount(1);
    await expect(history).toContainText(`#${orderId}`);
    await expect(history.getByText(product)).toBeVisible();
  });
});
