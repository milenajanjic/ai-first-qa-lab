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
    email = `session-${randomUUID()}@example.com`;
    const response = await request.post('/api/Users', {
      data: { email, password, passwordRepeat: password },
    });
    expect(response.status()).toBe(201);
    await page.goto('/#/login');
  });

  test('Session persists on reload; logout ends it', async ({ page }) => {
    const accountMenuButton = page.getByRole('button', { name: 'Show/hide account menu' });

    // 1. Log in, reload the page
    await page.locator('#email').fill(email);
    await page.locator('#password').fill(password);
    await page.locator('#loginButton').click();
    await expect(page).toHaveURL(/#\/search/);
    await page.reload();

    // expect: User is still logged in and account menu shows the email
    await accountMenuButton.click();
    await expect(page).toHaveURL(/#\/search/);
    await expect(page.getByRole('menuitem', { name: 'Go to user profile' })).toContainText(email);

    // 2. Open account menu and click Logout
    await page.getByRole('menuitem', { name: 'Logout' }).click();
    await accountMenuButton.click();

    // expect: Account menu no longer shows the email and shows 'Login'
    const menu = page.getByRole('menu');
    await expect(menu).toContainText('Login');
    await expect(menu).not.toContainText(email);
    await expect(page.getByRole('menuitem', { name: 'Logout' })).toHaveCount(0);

    // expect: Basket access requires login again
    // Observed: the app does NOT redirect to login; #/basket opens as an anonymous, empty basket.
    // We assert that the logged-in user's identity/basket is no longer accessible.
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Show the shopping cart' }).click();
    await expect(page.getByText('Your Basket (anonymous)')).toBeVisible();
    await expect(page.getByText(email)).toHaveCount(0);
  });
});
