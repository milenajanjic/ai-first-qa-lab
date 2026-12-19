// spec: specs/plan.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test.describe('Log in', () => {
  test('Unknown email is rejected with a reason', async ({ page }) => {
    // Seed setup: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Log in with a unique never-registered email and any password
    await page.goto('/#/login');
    await page.locator('#email').fill(`unknown-email-${randomUUID()}@example.com`);
    await page.locator('#password').fill('Passw0rd!123');
    await page.locator('#loginButton').click();

    // expect: URL stays #/login
    await expect(page).toHaveURL(/#\/login/);

    // expect: Error 'Invalid email or password.' is shown
    await expect(page.getByText('Invalid email or password.')).toBeVisible();
  });
});
