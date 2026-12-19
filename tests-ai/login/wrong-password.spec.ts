// spec: specs/04-login.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test.describe('Log in', () => {
  test('Wrong password is rejected with a reason', async ({ page, request, context }) => {
    // Seed setup: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Register a unique user, log in with the correct email and an incorrect password
    const email = `wrong-password-${randomUUID()}@example.com`;
    const password = 'Passw0rd!123';
    const response = await request.post('/api/Users', {
      data: { email, password, passwordRepeat: password },
    });
    expect(response.status()).toBe(201);

    await page.goto('/#/login');
    await page.locator('#email').fill(email);
    await page.locator('#password').fill('WrongPass!999');
    const [loginResponse] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/rest/user/login') && r.request().method() === 'POST'),
      page.locator('#loginButton').click(),
    ]);

    // The form was submitted and the server rejected the credentials
    expect(loginResponse.status()).toBe(401);

    // expect: Error 'Invalid email or password.' is shown (same text as for an unknown email: intended,
    // it prevents user enumeration)
    await expect(page.getByText('Invalid email or password.')).toBeVisible();

    // expect: URL stays #/login
    await expect(page).toHaveURL(/#\/login/);

    // expect: Account menu does not show the email
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    const menu = page.getByRole('menu');
    await expect(menu.getByRole('menuitem', { name: 'Go to login page' })).toBeVisible();
    await expect(menu.getByRole('menuitem', { name: 'Go to user profile' })).toHaveCount(0);
    await expect(menu.getByText(email)).toHaveCount(0);

    // expect: no session token is stored (login-success has the positive control that 'token' is the real key)
    const storage = await context.storageState();
    const localToken = storage.origins.flatMap((o) => o.localStorage).find((i) => i.name === 'token');
    expect(localToken).toBeUndefined();
    const cookies = await context.cookies();
    expect(cookies.find((c) => c.name === 'token')).toBeUndefined();
  });
});
