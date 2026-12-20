// spec: specs/03-register.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { openRegisterPage } from './helper';

test.describe('Register', () => {
  test('Registration form shows all required fields', async ({ page }) => {
    await openRegisterPage(page);
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Go to /#/register
    await expect(page.getByRole('heading', { name: 'User Registration' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Email address field' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Email address field' })).toHaveJSProperty('required', true);
    await expect(page.getByRole('textbox', { name: 'Field for the password' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Field for the password' })).toHaveJSProperty('required', true);
    await expect(page.getByRole('textbox', { name: 'Field to confirm the password' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Field to confirm the password' })).toHaveJSProperty('required', true);
    await expect(page.getByRole('combobox', { name: 'Selection list for the security question' })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Selection list for the security question' })).toHaveAttribute('aria-required', 'true');
    await expect(page.getByRole('textbox', { name: 'Field for the answer to the security question' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Field for the answer to the security question' })).toHaveJSProperty('required', true);
    await expect(page.getByRole('button', { name: 'Button to complete the registration' })).toBeDisabled();
    await expect(page.getByRole('link', { name: 'Already a customer?' })).toHaveAttribute('href', '#/login');

    // 2. Open the Security Question list
    await expect(async () => {
      await page.getByRole('combobox', { name: 'Selection list for the security question' }).click();
      await expect(page.getByRole('option').first()).toBeVisible({ timeout: 2000 });
    }).toPass();
    await expect(page.getByRole('option')).toHaveCount(14);
    await expect(page.getByRole('option').first()).toHaveText('Your eldest siblings middle name?');
  });
});
