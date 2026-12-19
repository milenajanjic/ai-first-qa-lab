// spec: specs/plan.md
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
    await page.locator('#loginButton').click();

    await expect(page).toHaveURL(/#\/search/);
    await expect(
      page.getByRole('button', { name: 'Click for more information about the product' }).first()
    ).toBeVisible();
  });
});
