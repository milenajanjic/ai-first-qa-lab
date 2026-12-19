// spec: specs/05-checkout.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Checkout', () => {
  test('Cannot skip steps by direct navigation or without required selection', async ({ page }) => {
    const email = `checkout${Date.now()}${Math.random().toString(36).slice(2, 8)}@example.com`;
    const password = 'Passw0rd!x';

    // Seed: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Log in with a basket item, open #/address/select with no address selected.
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

    await page.goto('/#/address/select');
    await expect(page.getByRole('heading', { name: 'Select an address' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled();

    // 2. On delivery-method without a speed selected.
    await page.goto('/#/delivery-method');
    await expect(page.getByRole('heading', { name: 'Choose a delivery speed' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Proceed to delivery method selection' })).toBeDisabled();

    // 3. As a logged-out user, navigate directly to #/order-summary, #/payment/shop and #/address/select.
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Logout' }).click();

    // Observed: order-summary renders an empty anonymous summary (no redirect), nothing to pay
    await page.goto('/#/order-summary');
    await expect(page.getByRole('heading', { name: 'Your Basket (anonymous)' })).toBeVisible();
    await expect(page.getByRole('row', { name: /^Total Price/ })).toContainText('0.00¤');
    await expect(page).not.toHaveURL(/#\/order-completion/);

    // Observed: payment page renders but Continue is disabled, no card or order available
    await page.goto('/#/payment/shop');
    await expect(page.getByRole('heading', { name: 'My Payment Options' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Proceed to review' })).toBeDisabled();
    await expect(page).not.toHaveURL(/#\/order-completion/);

    // Observed: address select is denied with 403
    await page.goto('/#/address/select');
    await expect(page.getByText('403')).toBeVisible();
    await expect(page.getByText('Please login to view this page.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Select an address' })).toHaveCount(0);
  });
});
