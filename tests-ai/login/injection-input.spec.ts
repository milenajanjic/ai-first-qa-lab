// spec: specs/04-login.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Log in', () => {
  test.beforeEach(async ({ page }) => {
    // Seed setup: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();
    await page.goto('/#/login');
  });

  test('SQL-injection style input does not log in', async ({ page }) => {
    // FINDING: SQL injection in the login form. Checked by hand: email "' OR 1=1--" with any
    // password logs in as admin@juice-sh.op (token stored, redirected to #/search). The assertions
    // below state the INTENDED behaviour (not logged in, error shown), so this test is expected
    // to fail until fixed.
    test.fail(true, "FINDING: login is vulnerable to SQL injection; email \"' OR 1=1--\" logs in as admin");

    // 1. Enter email "' OR 1=1--" and any password, click Log in
    await page.locator('#email').fill("' OR 1=1--");
    await page.locator('#password').fill('anything');
    await page.locator('#loginButton').click();

    // expect: user is not logged in and an error is shown
    await expect(page.getByText('Invalid email or password.')).toBeVisible();
    await expect(page).toHaveURL(/#\/login/);
    expect(await page.evaluate(() => localStorage.getItem('token'))).toBeNull();

    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await expect(page.getByRole('menuitem', { name: 'Go to user profile' })).toHaveCount(0);
  });
});
