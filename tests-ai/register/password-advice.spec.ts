// spec: specs/03-register.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { openRegisterPage, uniqueEmail } from './helper';

test.describe('Register', () => {
  test('Show password advice toggle', async ({ page }) => {
    await openRegisterPage(page);
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 0. (setup) Go to register and fill email and password
    const email = uniqueEmail('advice');
    const emailField = page.getByRole('textbox', { name: 'Email address field' });
    const passwordField = page.getByRole('textbox', { name: 'Field for the password' });
    await emailField.fill(email);
    await passwordField.fill('Passw0rd!');

    // 1. Turn on the 'Show password advice' switch
    const toggle = page.getByRole('switch', { name: 'Show password advice' });
    const advice = page.getByText('contains at least one lower character');
    await expect(advice).toBeHidden();
    await toggle.click();
    await expect(toggle).toBeChecked();
    await expect(advice).toBeVisible();
    await expect(page.getByText('contains at least one upper character')).toBeVisible();
    await expect(page.getByText('contains at least one digit')).toBeVisible();
    await expect(page.getByText('contains at least one special character')).toBeVisible();
    await expect(page.getByText('contains at least 8 characters')).toBeVisible();

    // toggling off hides it
    await toggle.click();
    await expect(toggle).not.toBeChecked();
    await expect(advice).toBeHidden();

    // form values are preserved
    await expect(emailField).toHaveValue(email);
    await expect(passwordField).toHaveValue('Passw0rd!');
  });
});
