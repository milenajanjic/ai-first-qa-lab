// spec: specs/05-checkout.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { ADDRESS, APPLE, addToBasket, setupLoggedInUser, startCheckout } from './helper';

test.describe('Checkout', () => {
  test('Address form validation', async ({ page, request }) => {
    await setupLoggedInUser(page, request);
    await addToBasket(page, APPLE);
    await startCheckout(page);
    await page.getByRole('button', { name: 'Add New Address' }).click();
    await expect(page).toHaveURL(/#\/address\/create/);

    const name = page.getByRole('textbox', { name: 'Name' });
    const country = page.getByRole('textbox', { name: 'Country' });
    const mobile = page.getByRole('spinbutton', { name: 'Mobile Number' });
    const zip = page.getByRole('textbox', { name: 'ZIP Code' });
    const address = page.getByRole('textbox', { name: 'Address' });
    const city = page.getByRole('textbox', { name: 'City' });
    const submit = page.getByRole('button', { name: 'Submit' });

    // 1. All fields empty: Submit disabled.
    await expect(submit).toBeDisabled();

    // 2. Each required field is needed; State is optional.
    const required = [
      { field: name, value: ADDRESS.name },
      { field: country, value: ADDRESS.country },
      { field: mobile, value: ADDRESS.mobile },
      { field: zip, value: ADDRESS.zip },
      { field: address, value: ADDRESS.street },
      { field: city, value: ADDRESS.city },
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

    // 3. Length limits (ZIP 8, address 160). Intended behaviour: the input is capped at the limit
    // (extra characters are dropped), the counter shows the limit, and the form stays submittable.
    await expect(page.getByText('5/8')).toBeVisible();
    await expect(page.getByText('9/160')).toBeVisible();
    await zip.fill('123456789');
    await address.fill('a'.repeat(200));
    await expect(zip).toHaveValue('12345678');
    await expect(address).toHaveValue('a'.repeat(160));
    await expect(page.getByText('8/8')).toBeVisible();
    await expect(page.getByText('160/160')).toBeVisible();
    await expect(page.getByText('Max. 160 characters')).toBeVisible();
    await expect(submit).toBeEnabled();

    // 4. Back from the form: no address was created.
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(page).toHaveURL(/#\/address\/select/);
    await expect(page.getByRole('heading', { name: 'Select an address' })).toBeVisible();
    await expect(page.getByRole('radio')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled();

    // Positive control for the radio locator: once an address is saved, one radio appears.
    await page.getByRole('button', { name: 'Add New Address' }).click();
    await name.fill(ADDRESS.name);
    await country.fill(ADDRESS.country);
    await mobile.fill(ADDRESS.mobile);
    await zip.fill(ADDRESS.zip);
    await address.fill(ADDRESS.street);
    await city.fill(ADDRESS.city);
    await submit.click();
    await expect(page.getByRole('radio')).toHaveCount(1);
  });
});
