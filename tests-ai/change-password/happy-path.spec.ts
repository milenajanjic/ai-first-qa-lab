// spec: specs/10-change-password.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Change Password', () => {
  test('Change password successfully and log in with new password', async ({ page }) => {
    const email = `happy-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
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

    // 1. Open Change Password. Enter current Old12345!, new New12345!, repeat New12345!.
    await page.goto('/#/privacy-security/change-password');
    await page.getByRole('textbox', { name: 'Field to enter the current password' }).fill(oldPassword);
    await page.getByRole('textbox', { name: 'Field for the new password' }).fill(newPassword);
    await page.getByRole('textbox', { name: 'Field to repeat the new password' }).fill(newPassword);

    // expect: Change button becomes enabled
    const changeButton = page.getByRole('button', { name: 'Button to confirm the change' });
    await expect(changeButton).toBeEnabled();

    // 2. Click Change.
    await changeButton.click();

    // expect: A success confirmation is shown
    await expect(page.getByText('Your password was successfully changed.')).toBeVisible();

    // 3. Log out, then log in with the email and New12345!.
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Logout' }).click();
    await page.goto('/#/login');
    await page.getByRole('textbox', { name: 'Text field for the login email' }).fill(email);
    await page.getByRole('textbox', { name: 'Text field for the login password' }).fill(newPassword);
    await page.getByRole('button', { name: 'Login', exact: true }).click();

    // expect: Login succeeds and the user's email appears in the account menu
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await expect(page.getByRole('menuitem', { name: 'Go to user profile' })).toContainText(email);
  });
});
