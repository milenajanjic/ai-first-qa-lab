// spec: specs/03-register.md
// seed: tests-ai/seed.spec.ts

import { test, expect, Page } from '@playwright/test';
import { openRegisterPage, selectFirstSecurityQuestion, uniqueEmail } from './helper';

async function fillRegistration(page: Page, email: string) {
  await page.getByRole('textbox', { name: 'Email address field' }).fill(email);
  await page.getByRole('textbox', { name: 'Field for the password' }).fill('Passw0rd!');
  await page.getByRole('textbox', { name: 'Field to confirm the password' }).fill('Passw0rd!');
  await selectFirstSecurityQuestion(page);
  await page.getByRole('textbox', { name: 'Field for the answer to the security question' }).fill('Anna');
  await page.getByRole('button', { name: 'Button to complete the registration' }).click();
}

test.describe('Register', () => {
  test('Duplicate email is rejected', async ({ page }) => {
    await openRegisterPage(page);
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Register a unique email successfully
    const email = uniqueEmail('dup');
    await fillRegistration(page, email);
    await expect(page).toHaveURL(/#\/login/);

    // 2. Go to #/register again and submit the same email with valid data
    await openRegisterPage(page);
    const successSnackbar = page.getByText('Registration completed successfully. You can now log in.');
    // let the first attempt's snackbar go away so it cannot be confused with a second one
    await expect(successSnackbar).toBeHidden({ timeout: 15000 });
    await fillRegistration(page, email);
    await expect(page).toHaveURL(/#\/register/);
    await expect(page.getByText('Email must be unique')).toBeVisible();
    await expect(successSnackbar).toBeHidden();
  });
});
