// spec: specs/03-register.md
// seed: tests-ai/seed.spec.ts
import { test, expect, Page } from '@playwright/test';
import { openRegisterPage, selectFirstSecurityQuestion, uniqueEmail } from './helper';

// Opens the register page, dismisses the popups and fills every field except the
// passwords with valid data (nothing is submitted).
async function prepare(page: Page) {
  await openRegisterPage(page);
  await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
  await page.getByRole('button', { name: 'dismiss cookie message' }).click();

  await page.getByRole('textbox', { name: 'Email address field' }).fill(uniqueEmail('pwlen'));
  await selectFirstSecurityQuestion(page);
  await page.getByRole('textbox', { name: 'Field for the answer to the security question' }).fill('Anna');

  return {
    password: page.getByRole('textbox', { name: 'Field for the password' }),
    repeat: page.getByRole('textbox', { name: 'Field to confirm the password' }),
    register: page.getByRole('button', { name: 'Button to complete the registration' }),
    // mat-error only: the same sentence is also the always-visible field hint
    lengthError: page.locator('mat-error').filter({ hasText: 'Password must be 5-40 characters long.' }),
  };
}

test.describe('Register', () => {
  test('Password length lower boundary', async ({ page }) => {
    const { password, repeat, register, lengthError } = await prepare(page);

    // 1. Enter a 4 character password and matching repeat
    await password.fill('abcd');
    await repeat.fill('abcd');
    await expect(lengthError).toBeVisible();
    await expect(register).toBeDisabled();

    // 2. Enter a 5 character password and matching repeat
    await password.fill('abcde');
    await repeat.fill('abcde');
    await expect(lengthError).toHaveCount(0);
    await expect(register).toBeEnabled();
  });

  test('Password length upper boundary', async ({ page }) => {
    const { password, repeat, register, lengthError } = await prepare(page);

    // Control: the error locator can match in this test
    await password.fill('abcd');
    await repeat.fill('abcd');
    await expect(lengthError).toBeVisible();

    // 40 characters are valid
    await password.fill('a'.repeat(40));
    await repeat.fill('a'.repeat(40));
    await expect(password).toHaveValue('a'.repeat(40));
    await expect(lengthError).toHaveCount(0);
    await expect(register).toBeEnabled();

    // The 41st character is blocked: the value stays at 40 and the form stays valid
    await password.pressSequentially('b');
    await expect(password).toHaveValue('a'.repeat(40));
    await expect(lengthError).toHaveCount(0);
    await expect(register).toBeEnabled();
  });

  test('Password counter matches the limit', async ({ page }) => {
    // FINDING: the counter reads x/20 while the hint says 5-40 and the input accepts 40
    // characters, so 40 characters show "40/20". The assertion below states the INTENDED
    // behaviour (counter limit equals the real limit), so this test is expected to fail until fixed.
    test.fail(true, 'FINDING: password counter shows x/20 while the hint says 5-40 and the input accepts 40');

    const { password } = await prepare(page);

    // Control: 40 characters were accepted, so only the counter can make this fail
    await password.fill('a'.repeat(40));
    await expect(password).toHaveValue('a'.repeat(40));

    await expect(page.getByText('40/40', { exact: true })).toBeVisible();
  });
});
