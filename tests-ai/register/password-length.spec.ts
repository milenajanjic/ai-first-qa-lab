// spec: Register - Password length boundaries
// seed: tests-ai/seed.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Register', () => {
  test('Password length boundaries', async ({ page }) => {
    // Seed: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();
    await page.goto('/#/register');

    const password = page.getByRole('textbox', { name: 'Field for the password' });
    const repeat = page.getByRole('textbox', { name: 'Field to confirm the password' });
    const register = page.getByRole('button', { name: 'Button to complete the registration' });
    const lengthError = page.locator('mat-error').filter({ hasText: 'Password must be 5-40 characters long.' });

    // Fill the other fields with valid data (nothing is submitted)
    await page.getByRole('textbox', { name: 'Email address field' }).fill(`pwlen-${Date.now()}@example.com`);
    // The dropdown may not open if clicked before the form/questions are ready, so retry the open
    await expect(async () => {
      await page.getByRole('combobox', { name: 'Selection list for the security question' }).click();
      await expect(page.getByRole('option').first()).toBeVisible({ timeout: 2000 });
    }).toPass();
    await page.getByRole('option').first().click();
    await page.getByRole('textbox', { name: 'Field for the answer to the security question' }).fill('Anna');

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

    // 3. Try 20 characters then 21+ characters in Password
    // Observed live: the counter says x/20 but the input is NOT capped at 20.
    // The input element has maxlength=40 (matching the hint), so typing stops at 40
    // and the counter reads "40/20". Possible hint/counter inconsistency (finding).
    await password.fill('');
    await password.pressSequentially('a'.repeat(20));
    await expect(password).toHaveValue('a'.repeat(20));
    await expect(page.getByText('20/20', { exact: true })).toBeVisible();

    await password.pressSequentially('b'.repeat(25));
    await expect(password).toHaveAttribute('maxlength', '40');
    await expect(password).toHaveValue('a'.repeat(20) + 'b'.repeat(20));
    await expect(page.getByText('40/20', { exact: true })).toBeVisible();
  });
});
