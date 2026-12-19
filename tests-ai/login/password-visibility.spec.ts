// spec: specs/04-login.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Log in', () => {
  test.beforeEach(async ({ page }) => {
    // Seed setup: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();
  });

  test('Password field is masked and can be revealed', async ({ page }) => {
    const secret = 'Passw0rd!123';

    // 1. Go to #/login, type a password into the Password field, then click 'Show password'
    await page.goto('/#/login');
    const password = page.locator('#password');
    await password.fill(secret);

    // expect: Input type is 'password' initially
    await expect(password).toHaveAttribute('type', 'password');

    await page.getByRole('button', { name: 'Show password' }).click();

    // expect: After toggle, type becomes 'text' and value is visible
    await expect(password).toHaveAttribute('type', 'text');
    await expect(password).toHaveValue(secret);
  });
});
