// spec: specs/10-change-password.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Change Password', () => {
  test('Wrong current password is rejected', async ({ page }) => {
    const email = `wrong-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
    const oldPassword = 'Old12345!';
    const newPassword = 'New12345!';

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
    await page.getByRole('textbox', { name: 'Text field for the login email' }).fill(email);
    await page.getByRole('textbox', { name: 'Text field for the login password' }).fill(oldPassword);
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page).toHaveURL(/#\/search/);

    // 1. Enter current Wrong123!, new New12345!, repeat New12345!, click Change.
    await page.goto('/#/privacy-security/change-password');
    await page.getByRole('textbox', { name: 'Field to enter the current password' }).fill('Wrong123!');
    await page.getByRole('textbox', { name: 'Field for the new password' }).fill(newPassword);
    await page.getByRole('textbox', { name: 'Field to repeat the new password' }).fill(newPassword);
    await page.getByRole('button', { name: 'Button to confirm the change' }).click();

    // expect: Error 'Current password is not correct.' is displayed
    await expect(page.getByText('Current password is not correct.')).toBeVisible();

    // expect: Password is not changed: after logout, Old12345! still logs in and New12345! does not
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Logout' }).click();
    await page.goto('/#/login');

    const emailField = page.getByRole('textbox', { name: 'Text field for the login email' });
    const passwordField = page.getByRole('textbox', { name: 'Text field for the login password' });
    const loginButton = page.getByRole('button', { name: 'Login', exact: true });

    await emailField.fill(email);
    await passwordField.fill(newPassword);
    await loginButton.click();
    await expect(page.getByText('Invalid email or password.')).toBeVisible();
    await expect(page).toHaveURL(/#\/login/);

    await passwordField.fill(oldPassword);
    await loginButton.click();
    await expect(page).toHaveURL(/#\/search/);
  });
});
