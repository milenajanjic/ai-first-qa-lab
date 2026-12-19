// spec: specs/05-checkout.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Checkout', () => {
  test('Basket is empty after order and empty-basket checkout is handled', async ({ page }) => {
    const email = `checkout${Date.now()}${Math.random().toString(36).slice(2, 8)}@example.com`;
    const password = 'Passw0rd!x';

    // Seed: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Complete an order, then open the basket.
    await page.goto('/#/register');
    await page.getByRole('textbox', { name: 'Email address field' }).fill(email);
    await page.getByRole('textbox', { name: 'Field for the password' }).fill(password);
    await page.getByRole('textbox', { name: 'Field to confirm the password' }).fill(password);
    await expect(async () => {
      await page.keyboard.press('Escape');
      await page.getByRole('combobox', { name: 'Selection list for the' }).click();
      await page.getByRole('option', { name: 'Name of your favorite pet?' }).click({ timeout: 2000 });
    }).toPass();
    await page.getByRole('textbox', { name: 'Field for the answer to the' }).fill('Rex');
    await page.getByRole('button', { name: 'Button to complete the registration' }).click();
    await expect(page).toHaveURL(/#\/login/);

    await page.getByRole('textbox', { name: 'Text field for the login email' }).fill(email);
    await page.getByRole('textbox', { name: 'Text field for the login password' }).fill(password);
    await page.getByRole('textbox', { name: 'Text field for the login password' }).press('Enter');
    await expect(page).toHaveURL(/#\/search/);

    await page
      .getByRole('article')
      .filter({ hasText: 'Apple Juice (1000ml)' })
      .getByRole('button', { name: 'Add to Basket' })
      .click();
    await expect(page.getByText('Placed Apple Juice (1000ml) into basket.')).toBeVisible();
    await page.getByRole('button', { name: 'Show the shopping cart' }).click();
    await page.getByRole('button', { name: 'Checkout' }).click();
    await expect(page).toHaveURL(/#\/address\/select/);

    await page.getByRole('button', { name: 'Add New Address' }).click();
    await page.getByRole('textbox', { name: 'Name' }).fill('Jane Doe');
    await page.getByRole('textbox', { name: 'Country' }).fill('Serbia');
    await page.getByRole('spinbutton', { name: 'Mobile Number' }).fill('123456789');
    await page.getByRole('textbox', { name: 'ZIP Code' }).fill('11000');
    await page.getByRole('textbox', { name: 'Address' }).fill('1 Main St');
    await page.getByRole('textbox', { name: 'City' }).fill('Belgrade');
    await page.getByRole('button', { name: 'Submit' }).click();
    await page.getByRole('row').filter({ hasText: 'Jane Doe' }).getByRole('radio').click();
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page).toHaveURL(/#\/delivery-method/);
    await page.getByRole('row', { name: /Fast Delivery/ }).getByRole('radio').click();
    await page.getByRole('button', { name: 'Proceed to delivery method selection' }).click();

    await expect(page).toHaveURL(/#\/payment\/shop/);
    await page.getByRole('button', { name: 'Add new card Add a credit or' }).click();
    await page.getByRole('textbox', { name: 'Name' }).fill('Jane Doe');
    await page.getByRole('spinbutton', { name: 'Card Number' }).fill('4111111111111111');
    await page.getByLabel('Expiry Month').selectOption('12');
    await page.getByLabel('Expiry Year').selectOption('2090');
    await page.getByRole('button', { name: 'Submit' }).click();
    await page.getByRole('row').filter({ hasText: '************1111' }).getByRole('radio').click();
    await page.getByRole('button', { name: 'Proceed to review' }).click();

    await expect(page).toHaveURL(/#\/order-summary/);
    await page.getByRole('button', { name: 'Complete your purchase' }).click();
    await expect(page).toHaveURL(/#\/order-completion\/[\w-]+/);
    const orderId = page.url().split('/order-completion/')[1];

    await page.getByRole('button', { name: 'Show the shopping cart' }).click();
    await expect(page).toHaveURL(/#\/basket/);
    await expect(page.getByRole('button', { name: 'Show the shopping cart' })).toContainText('0');
    await expect(page.getByText('Total Price: 0¤')).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Apple Juice (1000ml)' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Checkout' })).toBeDisabled();

    // 2. Navigate to #/order-completion/<previous id> again and #/order-history.
    await page.goto(`/#/order-completion/${orderId}`);
    await expect(page).toHaveURL(new RegExp(`#/order-completion/${orderId}`));

    await page.goto('/#/order-history');
    await expect(page.getByText(`#${orderId}`)).toBeVisible();
    // Exactly one order exists: no duplicate was created by revisiting the completion page
    await expect(page.getByText('Order ID')).toHaveCount(1);
    await expect(page.getByRole('cell', { name: 'Apple Juice (1000ml)' })).toHaveCount(1);
    await expect(page.getByRole('button', { name: 'Track Your Order' })).toHaveCount(1);
  });
});
