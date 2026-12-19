// spec: specs/03-register.md
// seed: tests-ai/seed.spec.ts
import { test, expect } from '@playwright/test';
import { openRegisterPage, selectFirstSecurityQuestion } from './helper';

test.describe('Register', () => {
  test('Invalid email format is rejected', async ({ page }) => {
    // seed: dismiss welcome banner and cookie message
    await openRegisterPage(page);
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();


    // Fill other fields validly
    await page.getByRole('textbox', { name: 'Field for the password' }).fill('Passw0rd!');
    await page.getByRole('textbox', { name: 'Field to confirm the password' }).fill('Passw0rd!');
    await selectFirstSecurityQuestion(page);
    await page.getByRole('textbox', { name: 'Field for the answer to the security question' }).fill('Anna');

    const email = page.getByRole('textbox', { name: 'Email address field' });
    const registerButton = page.getByRole('button', { name: 'Button to complete the registration' });

    // 1. Enter invalid emails in Email and blur Email
    for (const invalid of ['notanemail', 'a@', '@b.com']) {
      await email.fill(invalid);
      await email.blur();

      // expect: error shown, Register button disabled
      await expect(page.getByText('Email address is not valid.')).toBeVisible();
      await expect(registerButton).toBeDisabled();
    }
  });
});
