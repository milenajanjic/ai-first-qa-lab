// spec: specs/05-checkout.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Checkout', () => {
  test('Address form validation', async ({ page }) => {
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

    // 1. Go to #/address/create via checkout. Leave all fields empty.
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
    await expect(page).toHaveURL(/#\/address\/create/);

    const name = page.getByRole('textbox', { name: 'Name' });
    const country = page.getByRole('textbox', { name: 'Country' });
    const mobile = page.getByRole('spinbutton', { name: 'Mobile Number' });
    const zip = page.getByRole('textbox', { name: 'ZIP Code' });
    const address = page.getByRole('textbox', { name: 'Address' });
    const city = page.getByRole('textbox', { name: 'City' });
    const submit = page.getByRole('button', { name: 'Submit' });

    await expect(submit).toBeDisabled();

    // 2. Fill all required fields except one at a time; State is optional.
    const required = [
      { field: name, value: 'Jane Doe' },
      { field: country, value: 'Serbia' },
      { field: mobile, value: '123456789' },
      { field: zip, value: '11000' },
      { field: address, value: '1 Main St' },
      { field: city, value: 'Belgrade' },
    ];
    for (const { field, value } of required) {
      await field.fill(value);
    }
    // All required fields filled, State left empty
    await expect(submit).toBeEnabled();

    for (const { field, value } of required) {
      await field.fill('');
      await expect(submit).toBeDisabled();
      await field.fill(value);
      await expect(submit).toBeEnabled();
    }

    // 3. Enter a ZIP code longer than 8 characters and an address longer than 160 characters.
    await expect(page.getByText('5/8')).toBeVisible();
    await expect(page.getByText('9/160')).toBeVisible();
    await zip.fill('123456789');
    await address.fill('a'.repeat(200));
    // Input is blocked at the limits (observed: Submit stays enabled with truncated values)
    await expect(zip).toHaveValue('12345678');
    await expect(address).toHaveValue('a'.repeat(160));
    await expect(page.getByText('8/8')).toBeVisible();
    await expect(page.getByText('160/160')).toBeVisible();
    await expect(page.getByText('Max. 160 characters')).toBeVisible();

    // 4. Click Back from the form.
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(page).toHaveURL(/#\/address\/select/);
    await expect(page.getByRole('heading', { name: 'Select an address' })).toBeVisible();
    await expect(page.getByRole('radio')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled();
  });
});
