// spec: specs/03-register.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { openRegisterPage } from './helper';

test.describe('Register', () => {
  test('Navigate to login via Already a customer link', async ({ page }) => {
    // Seed: dismiss welcome banner and cookie message
    await openRegisterPage(page);
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 0. (setup) Go to /#/register

    // 1. Click 'Already a customer?'
    await page.getByText('Already a customer?').click();

    // expect: URL becomes #/login and login form is displayed
    await expect(page).toHaveURL(/#\/login$/);
    await expect(page.getByRole('textbox', { name: 'Text field for the login email' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Text field for the login password' })).toBeVisible();
  });
});
