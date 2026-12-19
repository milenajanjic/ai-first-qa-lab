// spec: specs/plan.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Register', () => {
  test('Newly registered user can log in', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Register a unique user at #/register, then log in with the same credentials
    const email = `user${Date.now()}@example.com`;
    const password = 'Passw0rd!';
    await page.goto('http://localhost:3001/#/register');
    await page.getByRole('textbox', { name: 'Email address field' }).fill(email);
    await page.getByRole('textbox', { name: 'Field for the password' }).fill(password);
    await page.getByRole('textbox', { name: 'Field to confirm the password' }).fill(password);
    // The dropdown may not open if clicked before the form/questions are ready, so retry the open
    await expect(async () => {
      await page.getByRole('combobox', { name: 'Selection list for the security question' }).click();
      await expect(page.getByRole('option').first()).toBeVisible({ timeout: 2000 });
    }).toPass();
    await page.getByRole('option').first().click();
    await page.getByRole('textbox', { name: 'Field for the answer to the security question' }).fill('Anna');
    await page.getByRole('button', { name: 'Button to complete the registration' }).click();
    await expect(page).toHaveURL(/#\/login/);

    await page.getByRole('textbox', { name: 'Text field for the login email' }).fill(email);
    await page.getByRole('textbox', { name: 'Text field for the login password' }).fill(password);
    await page.getByRole('button', { name: 'Login', exact: true }).click();

    // expect: login succeeds and URL becomes #/search
    await expect(page).toHaveURL(/#\/search/);

    // expect: account menu shows the user's email
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await expect(page.getByRole('menuitem', { name: 'Go to user profile' })).toContainText(email);
  });
});
