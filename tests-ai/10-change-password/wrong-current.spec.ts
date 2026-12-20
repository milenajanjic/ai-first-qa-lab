// spec: specs/10-change-password.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { NEW_PASSWORD, changePassword, logout, setupUser, submitLogin } from './helper';

test.describe('Change Password', () => {
  test('Wrong current password is rejected', async ({ page, request }) => {
    const user = await setupUser(page, request, 'wrong');

    // 1. Enter current Wrong123!, new, repeat, click Change.
    await changePassword(page, { current: 'Wrong123!', next: NEW_PASSWORD });

    // expect: Error 'Current password is not correct.' is displayed
    await expect(page.getByText('Current password is not correct.')).toBeVisible();

    // expect: Password is not changed: after logout, the old password still logs in and the new one does not
    await logout(page);

    await submitLogin(page, user.email, NEW_PASSWORD);
    await expect(page.getByText('Invalid email or password.')).toBeVisible();
    await expect(page).toHaveURL(/#\/login/);

    await submitLogin(page, user.email, user.password);
    await expect(page).toHaveURL(/#\/search/);
  });
});
