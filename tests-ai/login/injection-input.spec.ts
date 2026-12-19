// spec: specs/04-login.md
// seed: tests-ai/seed.spec.ts

import { test, expect, type Page } from '@playwright/test';

const injection = "' OR 1=1--";

async function submitInjection(page: Page) {
  await page.locator('#email').fill(injection);
  await page.locator('#password').fill('anything');
  // Submission control: wait for the login request to complete, whatever the outcome
  const [response] = await Promise.all([
    page.waitForResponse((r) => r.url().includes('/rest/user/login') && r.request().method() === 'POST'),
    page.locator('#loginButton').click(),
  ]);
  return response;
}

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
    // to fail until fixed. The same finding is also documented by the separate test below.
    // NOTE: test.fail passes on ANY failure, so the submission control (waiting for the login
    // response) and the menu-open control below are required to keep the failure meaningful.
    test.fail(true, "FINDING: login is vulnerable to SQL injection; email \"' OR 1=1--\" logs in as admin");

    // 1. Enter email "' OR 1=1--" and any password, click Log in
    await submitInjection(page);

    // expect: user is not logged in and an error is shown
    await expect(page.getByText('Invalid email or password.')).toBeVisible();
    await expect(page).toHaveURL(/#\/login/);
    expect(await page.evaluate(() => localStorage.getItem('token'))).toBeNull();

    // Control: the menu is open and shows the logged-out item, so the absence check below can match
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await expect(page.getByRole('menuitem', { name: 'Go to login page' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Go to user profile' })).toHaveCount(0);
  });

  test('FINDING: SQL injection logs in as admin', async ({ page }) => {
    // Documents the exploit: passes while the vulnerability exists and fails once it is fixed.
    // When fixed: delete this test and remove test.fail from the intended-behaviour test above.
    const response = await submitInjection(page);
    expect(response.status()).toBe(200);

    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await expect(page.getByRole('menuitem', { name: 'Go to user profile' })).toContainText('admin@juice-sh.op');
    expect(await page.evaluate(() => localStorage.getItem('token'))).toBeTruthy();
  });
});
