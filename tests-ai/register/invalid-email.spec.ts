// spec: Register - Invalid email format is rejected
// seed: tests-ai/seed.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Register', () => {
  test('Invalid email format is rejected', async ({ page }) => {
    // seed: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    await page.goto('/#/register');

    // Fill other fields validly
    await page.getByRole('textbox', { name: 'Field for the password' }).fill('Passw0rd!');
    await page.getByRole('textbox', { name: 'Field to confirm the password' }).fill('Passw0rd!');
    // The dropdown may not open if clicked before the form/questions are ready, so retry the open
    await expect(async () => {
      await page.getByRole('combobox', { name: 'Selection list for the security question' }).click();
      await expect(page.getByRole('option').first()).toBeVisible({ timeout: 2000 });
    }).toPass();
    await page.getByRole('option').first().click();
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
