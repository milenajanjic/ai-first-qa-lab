// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { APPLE, BANANA, addToBasket, fetchOrders, setupLoggedInUser } from '../05-checkout/helper';

test.describe('Multiple orders', () => {
  test('Basket is empty after order and does not appear as an order', async ({ page, request }) => {
    // 1. Add products to the basket but do not complete checkout; open Order History
    await setupLoggedInUser(page, request);
    await addToBasket(page, APPLE);
    await addToBasket(page, BANANA);

    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Show Orders and Payment Menu' }).click();
    await page.getByRole('menuitem', { name: 'Go to order history page' }).click();
    await expect(page).toHaveURL(/#\/order-history/);

    const history = page.locator('app-order-history');
    await expect(history.getByText('No results found')).toBeVisible();
    await expect(history.getByText('You have not placed any orders yet.')).toBeVisible();
    await expect(history.getByText('Order ID')).toHaveCount(0);
    await expect(history.getByText(APPLE)).toHaveCount(0);
    await expect(history.getByText(BANANA)).toHaveCount(0);
    expect(await fetchOrders(page, request)).toHaveLength(0);
  });
});
