// spec: specs/04-login.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test.describe('Log in', () => {
  test('Logged-in account is shown in account menu', async ({ page, request }) => {
    // Seed setup: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // Control: when logged out, the menu offers 'Go to login page'. This proves the locator used for
    // the "Login option is not available" check below can match. Using the item also takes us to #/login.
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Go to login page' }).click();
    await expect(page).toHaveURL(/#\/login/);

    // 1. Log in as a freshly registered user, then click 'Show/hide account menu'
    const email = `account-shown-${randomUUID()}@example.com`;
    const password = 'Passw0rd!123';
    const response = await request.post('/api/Users', {
      data: { email, password, passwordRepeat: password },
    });
    expect(response.status()).toBe(201);

    await page.locator('#email').fill(email);
    await page.locator('#password').fill(password);
    await page.locator('#loginButton').click();
    await expect(page).toHaveURL(/#\/search/);

    await page.getByRole('button', { name: 'Show/hide account menu' }).click();

    // expect: The menu shows the user's email
    await expect(page.getByRole('menuitem', { name: 'Go to user profile' })).toContainText(email);

    // expect: 'Logout' option is available and 'Login' option is not
    await expect(page.getByRole('menuitem', { name: 'Logout' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Go to login page' })).toHaveCount(0);
  });
});
