// spec: specs/10-change-password.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Change Password', () => {
  test('Required fields and length validation', async ({ page }) => {
    const email = `validation-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
    const oldPassword = 'Old12345!';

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

    // 1. Open the page with all fields empty.
    await page.goto('/#/privacy-security/change-password');
    const currentField = page.getByRole('textbox', { name: 'Field to enter the current password' });
    const newField = page.getByRole('textbox', { name: 'Field for the new password' });
    const repeatField = page.getByRole('textbox', { name: 'Field to repeat the new password' });
    const changeButton = page.getByRole('button', { name: 'Button to confirm the change' });
    const lengthError = page.getByText('Password must be 5-40 characters long.');

    // expect: Change button is disabled
    await expect(changeButton).toBeDisabled();

    // 2. Fill current and leave new/repeat empty; then enter new password 'abc' (3 chars) and blur.
    await currentField.fill(oldPassword);
    await expect(changeButton).toBeDisabled();
    await newField.fill('abc');
    await newField.blur();

    // expect: 'Password must be 5-40 characters long.' error shown
    await expect(lengthError).toBeVisible();
    // expect: Change button disabled
    await expect(changeButton).toBeDisabled();

    // 3. Enter a 4-char then exactly 5-char new password with matching repeat (boundary), and a 41-char password.
    await newField.fill('abcd');
    await repeatField.fill('abcd');
    // expect: 4 chars rejected
    await expect(lengthError.first()).toBeVisible();
    await expect(changeButton).toBeDisabled();

    // expect: 5 chars accepted and enabled
    await newField.fill('abcde');
    await repeatField.fill('abcde');
    await expect(changeButton).toBeEnabled();

    // expect: max length of 40 enforced (input limited)
    const tooLong = 'abcdefghij'.repeat(4) + 'A';
    await newField.fill(tooLong);
    await expect(newField).toHaveValue(tooLong.slice(0, 40));

    // 4. Leave current password empty with valid new+repeat.
    await newField.fill('abcde');
    await repeatField.fill('abcde');
    await currentField.fill('');

    // expect: Change button disabled
    await expect(changeButton).toBeDisabled();
  });
});
