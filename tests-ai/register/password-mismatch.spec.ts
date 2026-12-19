// spec: Register - Passwords must match
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Register', () => {
  test('Passwords must match', async ({ page }) => {
    // Seed: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();
    await page.goto('/#/register');

    // 1. Fill all fields validly but enter 'Passw0rd!' as password and 'Passw0rd?' as repeat; blur the repeat field
    await page.getByRole('textbox', { name: 'Email address field' }).fill(`mismatch${Date.now()}@example.com`);
    await page.getByRole('textbox', { name: 'Field for the password' }).fill('Passw0rd!');
    const repeat = page.getByRole('textbox', { name: 'Field to confirm the password' });
    await repeat.fill('Passw0rd?');
    // The dropdown may not open if clicked before the form/questions are ready, so retry the open
    await expect(async () => {
      await page.getByRole('combobox', { name: 'Selection list for the security question' }).click();
      await expect(page.getByRole('option').first()).toBeVisible({ timeout: 2000 });
    }).toPass();
    await page.getByRole('option').first().click();
    await page.getByRole('textbox', { name: 'Field for the answer to the security question' }).fill('Smith');
    await repeat.blur();

    // expect: error shown and Register disabled
    await expect(page.getByText('Passwords do not match')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Button to complete the registration' })).toBeDisabled();

    // 2. Correct the repeat password to match
    await repeat.fill('Passw0rd!');
    await repeat.blur();

    // expect: error disappears and Register enabled
    await expect(page.getByText('Passwords do not match')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Button to complete the registration' })).toBeEnabled();
  });
});
