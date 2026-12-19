// spec: specs/04-login.md
// seed: tests-ai/seed.spec.ts

import { test, expect, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';

const password = 'Passw0rd!123';

function clickLogin(page: Page) {
  return Promise.all([
    page.waitForResponse((r) => r.url().includes('/rest/user/login') && r.request().method() === 'POST'),
    page.locator('#loginButton').click(),
  ]).then(([response]) => response);
}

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
    const failed = await clickLogin(page);
    expect(failed.status()).toBe(401);

    // expect: Error 'Invalid email or password.' appears first
    await expect(page.getByText('Invalid email or password.')).toBeVisible();
    await expect(page).toHaveURL(/#\/login/);

    // Correct the password and log in again
    await page.locator('#password').fill(password);
    const succeeded = await clickLogin(page);
    expect(succeeded.status()).toBe(200);

    // expect: login succeeds and URL becomes #/search
    await expect(page).toHaveURL(/#\/search/);

    // expect: the session belongs to this user (#/search alone does not prove authentication)
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await expect(page.getByRole('menuitem', { name: 'Go to user profile' })).toContainText(email);
  });
});
