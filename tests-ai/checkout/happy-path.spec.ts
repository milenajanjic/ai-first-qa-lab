// spec: specs/05-checkout.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import {
  ADDRESS, APPLE, CARD, DELIVERY, fetchOrders, money, moneyText, productPriceCents, setupLoggedInUser,
  addToBasket, openBasket,
} from './helper';

test.describe('Checkout', () => {
  test('Happy path: complete checkout with new address and new card', async ({ page, request }) => {
    await setupLoggedInUser(page, request);

    // 1. Add Apple Juice to the basket, open the basket.
    const price = await productPriceCents(page, APPLE);
    const fee = DELIVERY['Fast Delivery'].fee;
    await addToBasket(page, APPLE);
    await openBasket(page);
    const basketRow = page.getByRole('row').filter({ hasText: APPLE });
    await expect(basketRow.getByRole('cell', { name: '1', exact: true })).toBeVisible();
    await expect(basketRow.getByRole('cell', { name: money(price) })).toBeVisible();
    await expect(page.getByText(`Total Price: ${money(price)}`)).toBeVisible();

    // 2. Click Checkout.
    await page.getByRole('button', { name: 'Checkout' }).click();
    await expect(page).toHaveURL(/#\/address\/select/);
    await expect(page.getByRole('heading', { name: 'Select an address' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled();

    // 3. Add a new address.
    await page.getByRole('button', { name: 'Add New Address' }).click();
    await page.getByRole('textbox', { name: 'Name' }).fill(ADDRESS.name);
    await page.getByRole('textbox', { name: 'Country' }).fill(ADDRESS.country);
    await page.getByRole('spinbutton', { name: 'Mobile Number' }).fill(ADDRESS.mobile);
    await page.getByRole('textbox', { name: 'ZIP Code' }).fill(ADDRESS.zip);
    await page.getByRole('textbox', { name: 'Address' }).fill(ADDRESS.street);
    await page.getByRole('textbox', { name: 'City' }).fill(ADDRESS.city);
    await page.getByRole('button', { name: 'Submit' }).click();

    await expect(page).toHaveURL(/#\/address\/select/);
    const addressRow = page.getByRole('row').filter({ hasText: ADDRESS.name });
    await expect(addressRow).toHaveCount(1);
    await expect(addressRow.getByRole('cell', { name: ADDRESS.line })).toBeVisible();
    await expect(addressRow.getByRole('cell', { name: ADDRESS.country })).toBeVisible();

    // 4. Select the address and continue.
    await addressRow.getByRole('radio').click();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page).toHaveURL(/#\/delivery-method/);
    await expect(page.getByText(ADDRESS.line)).toBeVisible();
    await expect(page.getByText(`Phone Number ${ADDRESS.mobile}`)).toBeVisible();
    for (const speed of Object.keys(DELIVERY)) {
      await expect(page.getByRole('row').filter({ hasText: speed })).toBeVisible();
    }
    const deliveryContinue = page.getByRole('button', { name: 'Proceed to delivery method selection' });
    await expect(deliveryContinue).toBeDisabled();

    // 5. Select Fast Delivery and continue.
    await page.getByRole('row', { name: /Fast Delivery/ }).getByRole('radio').click();
    await expect(deliveryContinue).toBeEnabled();
    await deliveryContinue.click();
    await expect(page).toHaveURL(/#\/payment\/shop/);
    await expect(page.getByRole('heading', { name: 'My Payment Options' })).toBeVisible();

    // 6. Add a new card.
    await page.getByRole('button', { name: 'Add new card Add a credit or' }).click();
    await page.getByRole('textbox', { name: 'Name' }).fill(CARD.name);
    await page.getByRole('spinbutton', { name: 'Card Number' }).fill(CARD.number);
    await page.getByLabel('Expiry Month').selectOption(CARD.month);
    await page.getByLabel('Expiry Year').selectOption(CARD.year);
    await page.getByRole('button', { name: 'Submit' }).click();

    const cardRow = page.getByRole('row').filter({ hasText: CARD.masked });
    await expect(cardRow).toHaveCount(1);
    await expect(cardRow.getByRole('cell', { name: CARD.name })).toBeVisible();
    await expect(cardRow.getByRole('cell', { name: `${CARD.month}/${CARD.year}` })).toBeVisible();

    // 7. Select the card and continue to the order summary.
    await cardRow.getByRole('radio').click();
    await page.getByRole('button', { name: 'Proceed to review' }).click();
    await expect(page).toHaveURL(/#\/order-summary/);
    // The summary repeats the address and the card; the exact address line is the unique anchor.
    await expect(page.getByText(ADDRESS.line)).toBeVisible();
    await expect(page.getByText(ADDRESS.name).first()).toBeVisible();
    await expect(page.getByText('Card ending in 1111')).toBeVisible();
    const itemRow = page.getByRole('row').filter({ hasText: APPLE });
    await expect(itemRow.getByRole('cell', { name: '1', exact: true })).toBeVisible();
    await expect(itemRow.getByRole('cell', { name: money(price) })).toBeVisible();
    await expect(page.getByRole('row', { name: /^Items/ })).toContainText(moneyText(price));
    await expect(page.getByRole('row', { name: /^Delivery/ })).toContainText(moneyText(fee));
    await expect(page.getByRole('row', { name: /^Promotion/ })).toContainText(moneyText(0));
    await expect(page.getByRole('row', { name: /^Total Price/ })).toContainText(moneyText(price + fee));

    // 8. Place the order.
    await page.getByRole('button', { name: 'Complete your purchase' }).click();
    await expect(page).toHaveURL(/#\/order-completion\/[\w-]+/);
    const orderId = page.url().split('/order-completion/')[1];
    await expect(page.getByRole('heading', { name: 'Thank you for your purchase!' })).toBeVisible();
    await expect(page.getByText(`Your order will be delivered in ${DELIVERY['Fast Delivery'].days} days.`)).toBeVisible();
    await expect(page.getByRole('cell', { name: APPLE })).toBeVisible();
    await expect(page.getByRole('cell', { name: money(price + fee), exact: true })).toBeVisible();

    // Server side: the order exists, belongs to this user and has the right content.
    const orders = await fetchOrders(page, request);
    expect(orders).toHaveLength(1);
    expect(orders[0].orderId).toBe(orderId);
    expect(orders[0].totalPrice).toBeCloseTo((price + fee) / 100, 2);
    expect(orders[0].products.map((p) => p.name)).toEqual([APPLE]);
    expect(orders[0].products[0].quantity).toBe(1);
  });
});
