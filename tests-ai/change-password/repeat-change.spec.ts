// spec: specs/10-change-password.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Change Password', () => {
  test('Change password twice in a row', async ({ page }) => {
    const email = `repeat-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
    const oldPassword = 'Old12345!';
    const newPassword = 'New12345!';
    const newerPassword = 'Newer12345!';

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

    const current = page.getByRole('textbox', { name: 'Field to enter the current password' });
    const next = page.getByRole('textbox', { name: 'Field for the new password' });
    const repeat = page.getByRole('textbox', { name: 'Field to repeat the new password' });
    const changeButton = page.getByRole('button', { name: 'Button to confirm the change' });

    // 1. Change Old12345! to New12345!
    await page.goto('/#/privacy-security/change-password');
    await current.fill(oldPassword);
    await next.fill(newPassword);
    await repeat.fill(newPassword);
    await changeButton.click();

    // expect: First change succeeds and form fields are cleared
    await expect(page.getByText('Your password was successfully changed.')).toBeVisible();
    await expect(current).toHaveValue('');
    await expect(next).toHaveValue('');
    await expect(repeat).toHaveValue('');

    // ...then reopen the page and change New12345! to Newer12345!
    await page.goto('/#/privacy-security/change-password');
    await current.fill(newPassword);
    await next.fill(newerPassword);
    await repeat.fill(newerPassword);
    await changeButton.click();

    // expect: Second change succeeds and form fields are cleared
    // NOTE: observed on the live app, the second change in the same session is rejected with
    // 'Current password is not correct.' (the session still validates against the original password).
    await expect(page.getByText('Your password was successfully changed.')).toBeVisible();
    await expect(current).toHaveValue('');
    await expect(next).toHaveValue('');
    await expect(repeat).toHaveValue('');

    // expect: only Newer12345! logs in afterward
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Logout' }).click();

    for (const rejected of [oldPassword, newPassword]) {
      await page.goto('/#/login');
      await emailField.fill(email);
      await passwordField.fill(rejected);
      await loginButton.click();
      await expect(page.getByText('Invalid email or password.')).toBeVisible();
      await expect(page).toHaveURL(/#\/login/);
    }

    await emailField.fill(email);
    await passwordField.fill(newerPassword);
    await loginButton.click();
    await expect(page).toHaveURL(/#\/search/);
  });
});
