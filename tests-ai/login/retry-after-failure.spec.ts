// spec: specs/04-login.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

const password = 'Passw0rd!123';

test.describe('Log in', () => {
  let email: string;

  test.beforeEach(async ({ page, request }) => {
    // Seed setup: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // Register a unique user via API
    email = `retry-${randomUUID()}@example.com`;
    const response = await request.post('/api/Users', {
      data: { email, password, passwordRepeat: password },
    });
    expect(response.status()).toBe(201);
    await page.goto('/#/login');
  });

  test('Failed login then correct login succeeds', async ({ page }) => {
    // 1. Attempt login with the correct email and a wrong password, then correct the password and click Log in
    await page.locator('#email').fill(email);
    await page.locator('#password').fill('WrongPassw0rd!');
    await page.locator('#loginButton').click();

    // expect: Error 'Invalid email or password.' appears first
    await expect(page.getByText('Invalid email or password.')).toBeVisible();
    await expect(page).toHaveURL(/#\/login/);

    // Correct the password and log in again
    await page.locator('#password').fill(password);
    await page.locator('#loginButton').click();

    // expect: login succeeds and URL becomes #/search
    await expect(page).toHaveURL(/#\/search/);
  });
});
