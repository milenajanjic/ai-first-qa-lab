// spec: specs/04-login.md
// seed: tests-ai/seed.spec.ts

import { test, expect, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';

const password = 'Passw0rd!123';

// FINDING (story 03): email identity is case-sensitive app-wide (case-different emails register as
// separate accounts), and login does not trim spaces. Intended behaviour: case-insensitive and trimmed.
// The variant tests below expect success and are marked test.fail until that is fixed.
// NOTE: test.fail passes on ANY failure, so the control test (exact email logs in) is kept separate
// and is NOT marked test.fail: a broken setup shows up there, not as an "expected" failure.
const FINDING =
  'FINDING (story 03): email is case-sensitive and not trimmed; login with a case/whitespace variant of a registered email is rejected';

test.describe('Log in', () => {
  let email: string;

  test.beforeEach(async ({ page, request }) => {
    // Seed setup: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Register a user with a mixed-case email
    email = `MixedCase-${randomUUID()}@Example.com`;
    const response = await request.post('/api/Users', {
      data: { email, password, passwordRepeat: password },
    });
    expect(response.status()).toBe(201);
    await page.goto('/#/login');
  });

  async function loginWith(page: Page, value: string) {
    await page.locator('#email').fill(value);
    await page.locator('#password').fill(password);
    // Short click timeout: if the form treats the value as invalid the button stays disabled
    const [loginResponse] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/rest/user/login') && r.request().method() === 'POST'),
      page.locator('#loginButton').click({ timeout: 5000 }),
    ]);
    return loginResponse;
  }

  async function expectLoggedInAs(page: Page, expectedEmail: string) {
    await expect(page).toHaveURL(/#\/search/);
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await expect(page.getByRole('menuitem', { name: 'Go to user profile' })).toContainText(expectedEmail);
  }

  test('Email case sensitivity and whitespace handling: control, exact email logs in', async ({ page }) => {
    const loginResponse = await loginWith(page, email);
    expect(loginResponse.status()).toBe(200);
    await expectLoggedInAs(page, email);
  });

  test('Email case sensitivity and whitespace handling: upper-case email', async ({ page }) => {
    test.fail(true, FINDING);
    const loginResponse = await loginWith(page, email.toUpperCase());
    expect(loginResponse.status()).toBe(200);
    await expectLoggedInAs(page, email);
  });

  test('Email case sensitivity and whitespace handling: lower-case email', async ({ page }) => {
    test.fail(true, FINDING);
    const loginResponse = await loginWith(page, email.toLowerCase());
    expect(loginResponse.status()).toBe(200);
    await expectLoggedInAs(page, email);
  });

  test('Email case sensitivity and whitespace handling: leading/trailing spaces', async ({ page }) => {
    test.fail(true, FINDING);
    const loginResponse = await loginWith(page, `  ${email}  `);
    expect(loginResponse.status()).toBe(200);
    await expectLoggedInAs(page, email);
  });
});
