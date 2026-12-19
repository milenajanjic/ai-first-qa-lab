// spec: specs/05-checkout.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Checkout', () => {
  test('Delivery speed choices change delivery cost and total', async ({ page }) => {
    const email = `checkout${Date.now()}${Math.random().toString(36).slice(2, 8)}@example.com`;
    const password = 'Passw0rd!x';

    // Seed: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Reach the delivery-method page with Apple Juice in basket.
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
    const continueButton = page.getByRole('button', { name: 'Proceed to delivery method selection' });
    await expect(continueButton).toBeDisabled();

    // 2. Select One Day Delivery, continue to review (with address and card set up).
    await page.getByRole('row', { name: /One Day Delivery/ }).getByRole('radio').click();
    await expect(continueButton).toBeEnabled();
    await continueButton.click();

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
    await expect(page.getByRole('row', { name: /^Delivery/ })).toContainText('0.99¤');
    await expect(page.getByRole('row', { name: /^Total Price/ })).toContainText('2.98¤');

    // 3. Go back to delivery, choose Standard Delivery, proceed to review.
    await page.goto('/#/delivery-method');
    await page.getByRole('row', { name: /Standard Delivery/ }).getByRole('radio').click();
    await page.getByRole('button', { name: 'Proceed to delivery method selection' }).click();

    await expect(page).toHaveURL(/#\/payment\/shop/);
    await page.getByRole('row').filter({ hasText: '************1111' }).getByRole('radio').click();
    await page.getByRole('button', { name: 'Proceed to review' }).click();

    await expect(page).toHaveURL(/#\/order-summary/);
    await expect(page.getByRole('row', { name: /^Delivery/ })).toContainText('0.00¤');
    await expect(page.getByRole('row', { name: /^Total Price/ })).toContainText('1.99¤');
  });
});
