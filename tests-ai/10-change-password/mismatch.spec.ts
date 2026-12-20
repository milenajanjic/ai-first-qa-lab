// spec: specs/10-change-password.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Change Password', () => {
  test('New password and repeat mismatch', async ({ page }) => {
    const email = `mismatch-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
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

    await page.goto('/#/privacy-security/change-password');
    const currentField = page.getByRole('textbox', { name: 'Field to enter the current password' });
    const newField = page.getByRole('textbox', { name: 'Field for the new password' });
    const repeatField = page.getByRole('textbox', { name: 'Field to repeat the new password' });
    const changeButton = page.getByRole('button', { name: 'Button to confirm the change' });

    // 1. Enter correct current password, new New12345!, repeat Mismatch1!, then blur the field.
    await currentField.fill(oldPassword);
    await newField.fill(newPassword);
    await repeatField.fill('Mismatch1!');
    await repeatField.blur();

    // expect: 'Passwords do not match' is shown
    await expect(page.getByText('Passwords do not match')).toBeVisible();
    // expect: Change button stays disabled
    await expect(changeButton).toBeDisabled();

    // 2. Correct the repeat field to New12345!.
    await repeatField.fill(newPassword);

    // expect: Error disappears and Change button is enabled
    await expect(page.getByText('Passwords do not match')).toBeHidden();
    await expect(changeButton).toBeEnabled();
  });
});
