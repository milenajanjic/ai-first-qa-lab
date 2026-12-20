// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { APPLE, addToBasket, goToOrderSummary, placeOrder, setupLoggedInUser } from '../checkout/helper';

test.describe('Opening order history', () => {
  test('Direct URL and reload keep the history', async ({ page, request }) => {
    // 1. Log in, place one order, open Order History
    await setupLoggedInUser(page, request);
    await addToBasket(page, APPLE);
    await goToOrderSummary(page);
    const orderId = await placeOrder(page);

    const history = page.locator('app-order-history');
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Show Orders and Payment Menu' }).click();
    await page.getByRole('menuitem', { name: 'Go to order history page' }).click();
    await expect(page).toHaveURL(/#\/order-history/);
    await expect(history.getByText('Order ID')).toHaveCount(1);
    await expect(history).toContainText(orderId);

    // 2. Reload the page, then navigate directly to /#/order-history
    await page.reload();
    await expect(page).toHaveURL(/#\/order-history/);
    await expect(history.getByText('Order ID')).toHaveCount(1);
    await expect(history).toContainText(orderId);
    await expect(history.getByText('No results found')).toHaveCount(0);

    await page.goto('/#/search');
    await page.goto('/#/order-history');
    await expect(page).toHaveURL(/#\/order-history/);
    await expect(history.getByText('Order ID')).toHaveCount(1);
    await expect(history).toContainText(orderId);
    await expect(history.getByText('No results found')).toHaveCount(0);
  });
});
