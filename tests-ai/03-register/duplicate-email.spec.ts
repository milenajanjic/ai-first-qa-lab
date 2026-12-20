// spec: specs/03-register.md
// seed: tests-ai/seed.spec.ts

import { test, expect, Page } from '@playwright/test';
import { openRegisterPage, selectFirstSecurityQuestion, uniqueEmail } from './helper';

const SUCCESS_TEXT = 'Registration completed successfully. You can now log in.';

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

    // Positive control: the success snackbar locator can match, so the toBeHidden checks below mean something
    const successSnackbar = page.getByText(SUCCESS_TEXT);
    await expect(successSnackbar).toBeVisible();

    // 2. Go to #/register again and submit the same email with valid data
    await openRegisterPage(page);
    // let the first attempt's snackbar go away so it cannot be confused with a second one
    await expect(successSnackbar).toBeHidden({ timeout: 15000 });
    await fillRegistration(page, email);
    await expect(page).toHaveURL(/#\/register/);
    await expect(page.getByText('Email must be unique')).toBeVisible();
    await expect(successSnackbar).toBeHidden();
  });

  test('Duplicate email differing only in case is rejected', async ({ page }) => {
    // FINDING: email uniqueness is case-sensitive. Checked by hand: test@test.com and
    // Test@test.com both register and create two accounts. The assertions below state the
    // INTENDED behaviour (rejected as duplicate), so this test is expected to fail until fixed.
    test.fail(true, 'FINDING: email uniqueness is case-sensitive; a case-variant of an existing email creates a second account');

    await openRegisterPage(page);
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // Controls: the original registration succeeds
    const email = uniqueEmail('dupcase');
    await fillRegistration(page, email);
    await expect(page).toHaveURL(/#\/login/);
    const successSnackbar = page.getByText(SUCCESS_TEXT);
    await expect(successSnackbar).toBeVisible();

    // Submit the same email in upper case
    await openRegisterPage(page);
    await expect(successSnackbar).toBeHidden({ timeout: 15000 });
    await fillRegistration(page, email.toUpperCase());

    // Intended behaviour: rejected as a duplicate
    await expect(page).toHaveURL(/#\/register/);
    await expect(page.getByText('Email must be unique')).toBeVisible();
    await expect(successSnackbar).toBeHidden();
  });
});
