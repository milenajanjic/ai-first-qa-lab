// spec: specs/plan.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Register', () => {
  test('Successful registration with valid data', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 0. Go to http://localhost:3001/#/register
    await page.goto('http://localhost:3001/#/register');
    await expect(page.getByRole('heading', { name: 'User Registration' })).toBeVisible();

    // 1. Fill a unique email, password, repeat password, first security question, answer
    const email = `user${Date.now()}@example.com`;
    await page.getByRole('textbox', { name: 'Email address field' }).fill(email);
    await page.getByRole('textbox', { name: 'Field for the password' }).fill('Passw0rd!');
    await page.getByRole('textbox', { name: 'Field to confirm the password' }).fill('Passw0rd!');
    // The dropdown may not open if clicked before the form/questions are ready, so retry the open
    await expect(async () => {
      await page.getByRole('combobox', { name: 'Selection list for the security question' }).click();
      await expect(page.getByRole('option').first()).toBeVisible({ timeout: 2000 });
    }).toPass();
    await page.getByRole('option').first().click();
    await page.getByRole('textbox', { name: 'Field for the answer to the security question' }).fill('Anna');
    const registerButton = page.getByRole('button', { name: 'Button to complete the registration' });
    await expect(registerButton).toBeEnabled();

    // 2. Click Register
    await registerButton.click();
    await expect(page).toHaveURL(/#\/login/);
    await expect(page.getByText('Registration completed successfully. You can now log in.')).toBeVisible();
  });
});
