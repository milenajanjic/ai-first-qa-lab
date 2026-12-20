// spec: specs/10-change-password.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { NEW_PASSWORD, changePassword, logout, passwordChangedMessage, setupUser, submitLogin } from './helper';

test.describe('Change Password', () => {
  test('Old password no longer works after change', async ({ page, request }) => {
    const user = await setupUser(page, request, 'oldrej');

    // 1. Change password from the old to the new one and log out.
    await changePassword(page, { current: user.password, next: NEW_PASSWORD });
    await expect(passwordChangedMessage(page)).toBeVisible();

    // expect: Logged out (asserted inside logout)
    await logout(page);

    // 2. Attempt login with the email and the old password.
    await submitLogin(page, user.email, user.password);

    // expect: Login fails with 'Invalid email or password.' and stays on login page
    await expect(page.getByText('Invalid email or password.')).toBeVisible();
    await expect(page).toHaveURL(/#\/login/);

    // 3. Login with the new password.
    await submitLogin(page, user.email, NEW_PASSWORD);

    // expect: Login succeeds
    await expect(page).toHaveURL(/#\/search/);
  });
});
