// spec: specs/10-change-password.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Change Password', () => {
  test('Navigate to Change Password from account menu', async ({ page }) => {
    const email = `nav-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
    const password = 'Old12345!';

    // Seed: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Register and log in a new user
    await page.goto('/#/register');
    await page.getByRole('textbox', { name: 'Email address field' }).fill(email);
    await page.getByRole('textbox', { name: 'Field for the password' }).fill(password);
    await page.getByRole('textbox', { name: 'Field to confirm the password' }).fill(password);
    await page.getByRole('combobox', { name: 'Selection list for the' }).click();
    await page.getByRole('option', { name: "Mother's maiden name?" }).click();
    await page.getByRole('textbox', { name: 'Field for the answer to the' }).fill('Smith');
    await page.getByRole('button', { name: 'Button to complete the registration' }).click();
    await expect(page).toHaveURL(/#\/login/);
    await page.getByRole('textbox', { name: 'Text field for the login email' }).fill(email);
    await page.getByRole('textbox', { name: 'Text field for the login password' }).fill(password);
    await page.getByRole('button', { name: 'Login', exact: true }).click();

    // Click Account, then Privacy & Security, then Change Password
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Show Privacy and Security Menu' }).click();
    await page.getByRole('menuitem', { name: 'Go to change password page' }).click();

    // expect: URL is #/privacy-security/change-password
    await expect(page).toHaveURL(/#\/privacy-security\/change-password/);

    // expect: Heading and the three fields are visible
    await expect(page.getByRole('heading', { name: 'Change Password' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Field to enter the current' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Field for the new password' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Field to repeat the new' })).toBeVisible();

    // expect: Change button is disabled
    await expect(page.getByRole('button', { name: 'Button to confirm the change' })).toBeDisabled();
  });
});
