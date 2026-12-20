// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { addToBasket, goToOrderSummary, placeOrder, setupLoggedInUser } from '../05-checkout/helper';
import { TEST_PRODUCTS } from './helper';

const { product } = TEST_PRODUCTS['order-controls'];

test.describe('Order contents, total and status', () => {
  test('Order controls are present', async ({ page, request }) => {
    // 1. Place an order, open Order History
    await setupLoggedInUser(page, request);
    await addToBasket(page, product);
    await goToOrderSummary(page);
    await placeOrder(page);

    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Show Orders and Payment Menu' }).click();
    await page.getByRole('menuitem', { name: 'Go to order history page' }).click();
    await expect(page).toHaveURL(/#\/order-history/);

    const history = page.locator('app-order-history');
    await expect(history.getByText('Order ID')).toHaveCount(1);
    await expect(history.getByRole('button', { name: 'Track Your Order' })).toBeVisible();
    // The same 'Print order confirmation' name is also used by the per-row review icons. Scoped to the order card,
    // there must be one Print button for the card plus one icon per product row, so a missing card button is caught.
    const card = history.locator('.orders-container > div');
    await expect(card).toHaveCount(1);
    const productRows = card.getByRole('row').filter({ has: page.getByRole('cell') });
    await expect(productRows).toHaveCount(1);
    await expect(card.getByRole('button', { name: 'Print order confirmation' })).toHaveCount(1 + 1);

    // Clicking 'Track Your Order' shows the ordered product
    await history.getByRole('button', { name: 'Track Your Order' }).click();
    const track = page.locator('app-track-result');
    await expect(track.getByRole('cell', { name: product })).toBeVisible();
  });
});
