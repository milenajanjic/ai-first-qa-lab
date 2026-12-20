// spec: specs/10-change-password.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { changePassword, logout, passwordChangedMessage, setupUser, submitLogin } from './helper';

test.describe('Change Password', () => {
  test.fail("FINDING: '&' in new password is saved truncated", async ({ page, request }) => {
    const password = 'abc&def123';
    const user = await setupUser(page, request, 'ampersand');

    await changePassword(page, { current: user.password, next: password });

    // expect: Change succeeds
    await expect(passwordChangedMessage(page)).toBeVisible();

    // expect: Login with the full password works after logout
    await logout(page);
    await submitLogin(page, user.email, password);
    await expect(page).toHaveURL(/#\/search/);
  });

  test.fail("FINDING: '#' in new password is rejected as mismatch", async ({ page, request }) => {
    const password = 'abc#def123';
    const user = await setupUser(page, request, 'hash');

    await changePassword(page, { current: user.password, next: password, repeat: password });

    // expect: Change succeeds
    await expect(passwordChangedMessage(page)).toBeVisible();
  });

  // Evidence: 'P@ss w0rd!<>"' logs in after change (5/5); the same password with '%' does not (5/5).
  // Exact rule unclear: 'abc%def123' worked in the test run (5/5) and '12345%' manually; '12345%123' failed manually.
  test.fail("FINDING: '%' in new password can alter the saved password", async ({ page, request }) => {
    const password = 'P@ss w0rd!%<>"';
    const user = await setupUser(page, request, 'percent');

    await changePassword(page, { current: user.password, next: password });

    // expect: Change succeeds
    await expect(passwordChangedMessage(page)).toBeVisible();

    // expect: Login with the full password works after logout
    await logout(page);
    await submitLogin(page, user.email, password);
    await expect(page).toHaveURL(/#\/search/);
  });

  test(
    'Spaces and < > " are accepted',
    { annotation: { type: 'partly verified', description: 'space verified manually; < > " only by test run' } },
    async ({ page, request }) => {
      const password = 'P@ss w0rd!<>"';
      const user = await setupUser(page, request, 'special');

      await changePassword(page, { current: user.password, next: password });

      // expect: Change succeeds
      await expect(passwordChangedMessage(page)).toBeVisible();

      // expect: Login with that exact password works after logout
      await logout(page);
      await submitLogin(page, user.email, password);
      await expect(page).toHaveURL(/#\/search/);
    },
  );
});