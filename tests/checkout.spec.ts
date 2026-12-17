import { test, expect } from './fixtures';

test('visitor adds to basket, registers and completes purchase', async ({ page }) => {
  const email = `test-${crypto.randomUUID()}@example.com`;
  const password = 'Apptest01!';

  // Browse as a visitor and add to basket
  await page.goto('/');
  await page.getByRole('button', { name: 'Open search' }).click();
  await page.getByRole('textbox').fill('banana');
  await page.getByRole('textbox').press('Enter');
  await page.getByRole('button', { name: 'Add to Basket' }).click();

  // Go to checkout as a visitor → sent to login → register instead
  await page.getByRole('button', { name: 'Show the shopping cart' }).click();
  await expect(page).toHaveURL(/#\/basket/);
  await page.getByRole('button', { name: 'Checkout' }).click();
  await expect(page).toHaveURL(/#\/login/);

  // Start listening for the security questions BEFORE opening the register page
  const questionsLoaded = page.waitForResponse(
    (response) => response.url().includes('/api/SecurityQuestions') && response.ok()
  );
  await page.getByRole('link', { name: 'Not yet a customer?' }).click();
  await expect(page).toHaveURL(/#\/register/);
  await questionsLoaded;

  // Register
  await page.getByRole('textbox', { name: 'Email address field' }).fill(email);
  await page.getByRole('textbox', { name: 'Field for the password' }).fill(password);
  await page.getByRole('textbox', { name: 'Field to confirm the password' }).fill(password);
  await page.getByRole('combobox', { name: 'Selection list for the' }).click();
  await expect(page.getByRole('listbox')).toBeVisible();
  await page.getByRole('option').first().click();
  await page.getByRole('textbox', { name: 'Field for the answer to the' }).fill('milena');
  await page.getByRole('button', { name: 'Button to complete the' }).click();
  await expect(page).toHaveURL(/#\/login/);

  // Log in
  await page.getByRole('textbox', { name: 'Text field for the login email' }).fill(email);
  await page.getByRole('textbox', { name: 'Text field for the login password' }).fill(password);
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  await expect(page).toHaveURL(/#\/search/);

  // The basket should still contain what the visitor added
  await page.getByRole('button', { name: 'Show the shopping cart' }).click();
  await expect(page).toHaveURL(/#\/basket/);
  await expect(page.getByRole('row', { name: /Banana Juice/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Checkout' })).toBeEnabled();
  await page.getByRole('button', { name: 'Checkout' }).click();

  // Address
  await page.getByRole('button', { name: 'Add New Address' }).click();
  await page.getByRole('textbox', { name: 'Country' }).fill('Germany');
  await page.getByRole('textbox', { name: 'Name' }).fill('Milena Janjic');
  await page.getByRole('spinbutton', { name: 'Mobile Number' }).fill('12345678');
  await page.getByRole('textbox', { name: 'ZIP Code' }).fill('1234');
  await page.getByRole('textbox', { name: 'Address' }).fill('German strasse 12');
  await page.getByRole('textbox', { name: 'City' }).fill('Berlin');
  await page.getByRole('button', { name: 'Submit' }).click();
  await page.getByRole('row', { name: /Milena Janjic/ }).getByRole('radio').check();
  await page.getByRole('button', { name: 'Continue' }).click();

  // Delivery
  await page.getByRole('row', { name: /Fast Delivery/ }).getByRole('radio').check();
  await page.getByRole('button', { name: 'Proceed to delivery method' }).click();

  // Payment
  await page.getByRole('button', { name: 'Add new card Add a credit or' }).click();
  await page.getByRole('textbox', { name: 'Name' }).fill('Milena Janjic');
  await page.getByRole('spinbutton', { name: 'Card Number' }).fill('4111111111111111');
  await page.getByLabel('Expiry Month').selectOption('12');
  await page.getByLabel('Expiry Year').selectOption('2080');
  await page.getByRole('button', { name: 'Submit' }).click();
  await page.getByRole('row', { name: /1111/ }).getByRole('radio').check();
  await page.getByRole('button', { name: 'Proceed to review' }).click();

  // Complete and verify
  await page.getByRole('button', { name: 'Complete your purchase' }).click();
  await expect(page.getByText('Thank you for your purchase!')).toBeVisible();
});