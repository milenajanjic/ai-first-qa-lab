// spec: specs/10-change-password.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Change Password', () => {
  test('Special characters and whitespace in new password', async ({ page }) => {
    const email = `special-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
    const oldPassword = 'Old12345!';
    const specialPassword = 'P@ss w0rd!#%&<>"';

    // Seed: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // Setup: register and log in a new user
    await page.goto('/#/register');
    await page.getByRole('textbox', { name: 'Email address field' }).fill(email);
    await page.getByRole('textbox', { name: 'Field for the password' }).fill(oldPassword);
    await page.getByRole('textbox', { name: 'Field to confirm the password' }).fill(oldPassword);
    await page.getByRole('combobox', { name: 'Selection list for the' }).click();
    await page.getByRole('option', { name: "Mother's maiden name?" }).click();
    await page.getByRole('textbox', { name: 'Field for the answer to the' }).fill('Smith');
    await page.getByRole('button', { name: 'Button to complete the registration' }).click();
    await expect(page).toHaveURL(/#\/login/);
    const emailField = page.getByRole('textbox', { name: 'Text field for the login email' });
    const passwordField = page.getByRole('textbox', { name: 'Text field for the login password' });
    const loginButton = page.getByRole('button', { name: 'Login', exact: true });
    await emailField.fill(email);
    await passwordField.fill(oldPassword);
    await loginButton.click();
    await expect(page).toHaveURL(/#\/search/);

    // 1. Change password to 'P@ss w0rd!#%&<>"' with matching repeat.
    await page.goto('/#/privacy-security/change-password');
    await page.getByRole('textbox', { name: 'Field to enter the current password' }).fill(oldPassword);
    await page.getByRole('textbox', { name: 'Field for the new password' }).fill(specialPassword);
    await page.getByRole('textbox', { name: 'Field to repeat the new password' }).fill(specialPassword);
    await page.getByRole('button', { name: 'Button to confirm the change' }).click();

    // expect: Change succeeds
    // NOTE: observed on the live app, the change is rejected with 'New and repeated password do not match.'
    // (the new password is sent unencoded in the query string, so '#' / '&' truncate it). Finding.
    await expect(page.getByText('Your password was successfully changed.')).toBeVisible();

    // expect: Login with that exact password works after logout
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Logout' }).click();
    await page.goto('/#/login');
    await emailField.fill(email);
    await passwordField.fill(specialPassword);
    await loginButton.click();
    await expect(page).toHaveURL(/#\/search/);
  });
});
