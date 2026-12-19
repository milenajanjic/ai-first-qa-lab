// spec: specs/04-login.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test.describe('Log in', () => {
  test('Logged-in user can access basket', async ({ page, request }) => {
    // Seed setup: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Log in, click 'Show the shopping cart'
    const email = `basket-access-${randomUUID()}@example.com`;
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

    await page.getByRole('button', { name: 'Show the shopping cart' }).click();

    // expect: Basket page opens (#/basket) rather than redirecting to login
    await expect(page).toHaveURL(/#\/basket/);

    // expect: it is this user's own basket. #/basket also opens for anonymous visitors
    // ("Your Basket (anonymous)"), so the URL alone proves nothing.
    await expect(page.getByRole('heading', { name: `Your Basket (${email})` })).toBeVisible();
  });
});
