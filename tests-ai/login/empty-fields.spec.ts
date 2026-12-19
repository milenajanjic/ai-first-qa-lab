// spec: specs/04-login.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Log in', () => {
  test('Empty fields cannot be submitted', async ({ page }) => {
    // Seed setup: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    await page.goto('/#/login');

    // 1. Focus then blur the Email field leaving it empty
    await page.locator('#email').click();
    await page.locator('#password').click();

    // expect: Message 'Please provide an email address.' is shown
    await expect(page.getByText('Please provide an email address.')).toBeVisible();

    // expect: Log in button stays disabled
    await expect(page.locator('#loginButton')).toBeDisabled();

    // 2. Fill email only, leave password empty
    await page.locator('#email').fill('someone@example.com');

    // expect: Log in button stays disabled
    await expect(page.locator('#loginButton')).toBeDisabled();

    // Control: with both fields filled the button becomes enabled, so the disabled assertions
    // above and below are not true just because the button is always disabled.
    await page.locator('#password').fill('Passw0rd!123');
    await expect(page.locator('#loginButton')).toBeEnabled();

    // 3. Empty the password again, then leave the field (the message only appears after blur)
    await page.locator('#password').fill('');
    await page.locator('#email').click();

    // expect: Message 'Please provide a password.' is shown
    await expect(page.getByText('Please provide a password.')).toBeVisible();

    // expect: Log in button is disabled again
    await expect(page.locator('#loginButton')).toBeDisabled();
  });
});
