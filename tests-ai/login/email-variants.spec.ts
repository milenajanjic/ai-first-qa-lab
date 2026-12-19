// spec: specs/plan.md
// seed: tests-ai/seed.spec.ts

import { test, expect, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';

const password = 'Passw0rd!123';

async function expectRejected(page: Page, context: import('@playwright/test').BrowserContext) {
  // expect: URL stays #/login
  await expect(page).toHaveURL(/#\/login/);
  // expect: Error 'Invalid email or password.' is shown (no crash or blank page)
  await expect(page.getByText('Invalid email or password.')).toBeVisible();
  await expect(page.locator('#loginButton')).toBeVisible();
  // expect: no session token stored
  const storage = await context.storageState();
  const token = storage.origins.flatMap((o) => o.localStorage).find((i) => i.name === 'token');
  expect(token).toBeUndefined();
}

test.describe('Log in', () => {
  let email: string;

  test.beforeEach(async ({ page, request }) => {
    // Seed setup: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Register a user with a mixed-case email
    email = `MixedCase-${randomUUID()}@Example.com`.replace(/[a-f]/g, (c, i) => (i % 2 ? c.toUpperCase() : c));
    const response = await request.post('/api/Users', {
      data: { email, password, passwordRepeat: password },
    });
    expect(response.status()).toBe(201);
    await page.goto('/#/login');
  });

  async function tryLogin(page: Page, value: string) {
    await page.locator('#email').fill(value);
    await page.locator('#password').fill(password);
    await page.locator('#loginButton').click();
  }

  test('Email case sensitivity and whitespace handling: upper-case email', async ({ page, context }) => {
    // Observed: upper-case variant is rejected with 'Invalid email or password.'
    await tryLogin(page, email.toUpperCase());
    await expectRejected(page, context);
  });

  test('Email case sensitivity and whitespace handling: lower-case email', async ({ page, context }) => {
    // Observed: lower-case variant is rejected with 'Invalid email or password.'
    await tryLogin(page, email.toLowerCase());
    await expectRejected(page, context);
  });

  test('Email case sensitivity and whitespace handling: leading/trailing spaces', async ({ page, context }) => {
    // Observed: email padded with spaces is rejected with 'Invalid email or password.'
    await tryLogin(page, `  ${email}  `);
    await expectRejected(page, context);
  });
});
