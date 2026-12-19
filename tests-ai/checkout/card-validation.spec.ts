// spec: specs/05-checkout.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Checkout', () => {
  test('Card form validation', async ({ page }) => {
    const email = `checkout${Date.now()}${Math.random().toString(36).slice(2, 8)}@example.com`;
    const password = 'Passw0rd!x';

    // Seed: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // Register and log in a new unique user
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

    // Get to the payment page: basket, address, delivery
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

    // 1. Reach payment page, expand 'Add new card', leave fields empty.
    await page.getByRole('button', { name: 'Add new card Add a credit or' }).click();
    const name = page.getByRole('textbox', { name: 'Name' });
    const cardNumber = page.getByRole('spinbutton', { name: 'Card Number' });
    const submit = page.getByRole('button', { name: 'Submit' });
    const continueButton = page.getByRole('button', { name: 'Proceed to review' });
    await expect(submit).toBeDisabled();
    await expect(continueButton).toBeDisabled();
    await expect(page.getByRole('button', { name: /^Pay / })).toBeDisabled();

    // 2. Enter a card number with fewer than 16 digits and with more than 16 digits.
    await name.fill('Jane Doe');
    await page.getByLabel('Expiry Month').selectOption('12');
    await page.getByLabel('Expiry Year').selectOption('2090');

    await cardNumber.fill('411111111111111');
    await expect(page.getByText('15/16')).toBeVisible();
    await expect(submit).toBeDisabled();

    await cardNumber.fill('41111111111111111');
    await expect(page.getByText('17/16')).toBeVisible();
    await expect(submit).toBeDisabled();

    // 3. Enter valid data except leave Name empty.
    await cardNumber.fill('4111111111111111');
    await expect(page.getByText('16/16')).toBeVisible();
    await name.fill('');
    await expect(page.getByText('Please provide a name.')).toBeVisible();
    await expect(submit).toBeDisabled();

    // 4. Without selecting a saved card, try to click Continue.
    await expect(continueButton).toBeDisabled();
    await expect(page).toHaveURL(/#\/payment\/shop/);
  });
});
