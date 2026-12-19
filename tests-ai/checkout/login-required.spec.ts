// spec: specs/05-checkout.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Checkout', () => {
  test('Unauthenticated user is asked to log in at checkout and keeps basket', async ({ page }) => {
    const email = `checkout${Date.now()}${Math.random().toString(36).slice(2, 8)}@example.com`;
    const password = 'Passw0rd!x';

    // Seed: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. As a guest, add Apple Juice to the basket, open the basket, click Checkout.
    await page
      .getByRole('article')
      .filter({ hasText: 'Apple Juice (1000ml)' })
      .getByRole('button', { name: 'Add to Basket' })
      .click();
    await expect(page.getByText('Placed Apple Juice (1000ml) into basket.')).toBeVisible();
    await page.getByRole('button', { name: 'Show the shopping cart' }).click();
    await expect(page).toHaveURL(/#\/basket/);
    await page.getByRole('button', { name: 'Checkout' }).click();

    await expect(page).toHaveURL(/#\/login\?redirectUrl=%2Fbasket/);
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Show the shopping cart' })).toContainText('1');
    await expect(page.getByRole('link', { name: 'Not yet a customer?' })).toBeVisible();

    // 2. Click 'Not yet a customer?' and register a new account.
    await page.getByRole('link', { name: 'Not yet a customer?' }).click();
    await expect(page).toHaveURL(/#\/register/);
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
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();

    // 3. Log in with the new account, open the basket and click Checkout.
    await page.getByRole('textbox', { name: 'Text field for the login email' }).fill(email);
    await page.getByRole('textbox', { name: 'Text field for the login password' }).fill(password);
    await page.getByRole('textbox', { name: 'Text field for the login password' }).press('Enter');

    // Observation: post-login redirect lands on #/search rather than the basket
    await expect(page).toHaveURL(/#\/search/);

    await page.getByRole('button', { name: 'Show the shopping cart' }).click();
    await expect(page).toHaveURL(/#\/basket/);
    await expect(page.getByRole('cell', { name: 'Apple Juice (1000ml)' }).last()).toBeVisible();
    await page.getByRole('button', { name: 'Checkout' }).click();

    await expect(page).toHaveURL(/#\/address\/select/);
  });
});
