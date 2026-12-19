// spec: specs/05-checkout.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Checkout', () => {
  test('Happy path: complete checkout with new address and new card', async ({ page }) => {
    const email = `checkout${Date.now()}${Math.random().toString(36).slice(2, 8)}@example.com`;
    const password = 'Passw0rd!x';

    // Seed: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Register a new unique user, log in, add Apple Juice (1000ml) to the basket, open the basket via 'Show the shopping cart'.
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

    await expect(page).toHaveURL(/#\/basket/);
    const basketRow = page.getByRole('row').filter({ hasText: 'Apple Juice (1000ml)' });
    await expect(basketRow.getByRole('cell', { name: '1', exact: true })).toBeVisible();
    await expect(basketRow.getByRole('cell', { name: '1.99¤' })).toBeVisible();
    await expect(page.getByText('Total Price: 1.99¤')).toBeVisible();
    const checkoutButton = page.getByRole('button', { name: 'Checkout' });
    await expect(checkoutButton).toBeVisible();

    // 2. Click Checkout.
    await checkoutButton.click();
    await expect(page).toHaveURL(/#\/address\/select/);
    await expect(page.getByRole('heading', { name: 'Select an address' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled();

    // 3. Click 'Add New Address', fill all required fields with test data, click Submit.
    await page.getByRole('button', { name: 'Add New Address' }).click();
    await page.getByRole('textbox', { name: 'Name' }).fill('Jane Doe');
    await page.getByRole('textbox', { name: 'Country' }).fill('Serbia');
    await page.getByRole('spinbutton', { name: 'Mobile Number' }).fill('123456789');
    await page.getByRole('textbox', { name: 'ZIP Code' }).fill('11000');
    await page.getByRole('textbox', { name: 'Address' }).fill('1 Main St');
    await page.getByRole('textbox', { name: 'City' }).fill('Belgrade');
    await page.getByRole('button', { name: 'Submit' }).click();

    await expect(page).toHaveURL(/#\/address\/select/);
    const addressRow = page.getByRole('row').filter({ hasText: 'Jane Doe' });
    await expect(addressRow.getByRole('cell', { name: 'Jane Doe' })).toBeVisible();
    await expect(addressRow.getByRole('cell', { name: '1 Main St, Belgrade, , 11000' })).toBeVisible();
    await expect(addressRow.getByRole('cell', { name: 'Serbia' })).toBeVisible();

    // 4. Select the address radio and click Continue.
    await addressRow.getByRole('radio').click();
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page).toHaveURL(/#\/delivery-method/);
    await expect(page.getByText('Jane Doe')).toBeVisible();
    await expect(page.getByText('1 Main St, Belgrade, , 11000')).toBeVisible();
    await expect(page.getByText('Phone Number 123456789')).toBeVisible();
    await expect(page.getByRole('row').filter({ hasText: 'One Day Delivery' })).toBeVisible();
    await expect(page.getByRole('row').filter({ hasText: 'Fast Delivery' })).toBeVisible();
    await expect(page.getByRole('row').filter({ hasText: 'Standard Delivery' })).toBeVisible();
    const deliveryContinue = page.getByRole('button', { name: 'Proceed to delivery method selection' });
    await expect(deliveryContinue).toBeDisabled();

    // 5. Select Fast Delivery and click Continue.
    await page.getByRole('row', { name: /Fast Delivery/ }).getByRole('radio').click();
    await deliveryContinue.click();

    await expect(page).toHaveURL(/#\/payment\/shop/);
    await expect(page.getByRole('heading', { name: 'My Payment Options' })).toBeVisible();

    // 6. Expand 'Add new card', fill name, card number, month 12, year 2090, Submit.
    await page.getByRole('button', { name: 'Add new card Add a credit or' }).click();
    await page.getByRole('textbox', { name: 'Name' }).fill('Jane Doe');
    await page.getByRole('spinbutton', { name: 'Card Number' }).fill('4111111111111111');
    await page.getByLabel('Expiry Month').selectOption('12');
    await page.getByLabel('Expiry Year').selectOption('2090');
    await page.getByRole('button', { name: 'Submit' }).click();

    const cardRow = page.getByRole('row').filter({ hasText: '************1111' });
    await expect(cardRow.getByRole('cell', { name: '************1111' })).toBeVisible();
    await expect(cardRow.getByRole('cell', { name: 'Jane Doe' })).toBeVisible();
    await expect(cardRow.getByRole('cell', { name: '12/2090' })).toBeVisible();

    // 7. Select the card radio and click Continue.
    await cardRow.getByRole('radio').click();
    await page.getByRole('button', { name: 'Proceed to review' }).click();

    await expect(page).toHaveURL(/#\/order-summary/);
    await expect(page.getByText('Jane Doe').first()).toBeVisible();
    await expect(page.getByText('1 Main St, Belgrade, , 11000')).toBeVisible();
    await expect(page.getByText('Card ending in 1111')).toBeVisible();
    await expect(page.getByRole('row').filter({ hasText: 'Apple Juice (1000ml)' })).toBeVisible();
    await expect(page.getByRole('row', { name: 'Items 1.99¤' })).toBeVisible();
    await expect(page.getByRole('row', { name: 'Delivery 0.50¤' })).toBeVisible();
    await expect(page.getByRole('row', { name: 'Promotion 0.00¤' })).toBeVisible();
    await expect(page.getByRole('row', { name: 'Total Price 2.49¤' })).toBeVisible();

    // 8. Click 'Place your order and pay'.
    await page.getByRole('button', { name: 'Complete your purchase' }).click();

    await expect(page).toHaveURL(/#\/order-completion\/[\w-]+/);
    await expect(page.getByRole('heading', { name: 'Thank you for your purchase!' })).toBeVisible();
    await expect(page.getByText('Your order will be delivered in 3 days.')).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Apple Juice (1000ml)' })).toBeVisible();
    await expect(page.getByRole('cell', { name: '2.49¤', exact: true })).toBeVisible();
  });
});
