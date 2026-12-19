// spec: specs/plan.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Log in', () => {
  test('Login form shows all fields', async ({ page }) => {
    // Seed setup: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Go to http://localhost:3001/#/login
    await page.goto('/#/login');

    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Text field for the login email' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Text field for the login password' })).toBeVisible();
    await expect(page.getByRole('checkbox', { name: 'Checkbox to stay logged in or not logged in' })).toBeVisible();
    await expect(page.getByText('Remember me')).toBeVisible();
    await expect(page.locator('#loginButton')).toBeVisible();
    await expect(page.locator('#loginButton')).toBeDisabled();
    await expect(page.getByRole('link', { name: 'Not yet a customer?' })).toBeVisible();
  });
});
