// spec: specs/04-login.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test.describe('Log in', () => {
  test('Successful login with valid credentials', async ({ page, request }) => {
    // Seed setup: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Register a unique user, go to #/login, enter email and password, click Log in
    const email = `login-success-${randomUUID()}@example.com`;
    const password = 'Passw0rd!123';
    const response = await request.post('/api/Users', {
      data: { email, password, passwordRepeat: password },
    });
    expect(response.status()).toBe(201);

    await page.goto('/#/login');
    await page.locator('#email').fill(email);
    await page.locator('#password').fill(password);
    const [loginResponse] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/rest/user/login') && r.request().method() === 'POST'),
      page.locator('#loginButton').click(),
    ]);

    // expect: the server accepted the credentials
    expect(loginResponse.status()).toBe(200);

    // expect: URL becomes #/search
    await expect(page).toHaveURL(/#\/search/);

    // expect: the session belongs to this user (the search page is also visible to anonymous users)
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await expect(page.getByRole('menuitem', { name: 'Go to user profile' })).toContainText(email);

    // expect: a session token is stored. This is the positive control for the "no token stored"
    // assertions in wrong-password and the other rejection tests.
    expect(await page.evaluate(() => localStorage.getItem('token'))).toBeTruthy();
  });
});
