// spec: specs/10-change-password.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { NEW_PASSWORD, changePasswordForm, expectLoggedIn, logout, openChangePassword, passwordChangedMessage, setupUser, submitLogin } from './helper';

test.describe('Change Password', () => {
  test('Change password successfully and log in with new password', async ({ page, request }) => {
    const user = await setupUser(page, request, 'happy');

    // 1. Open Change Password. Enter current, new, repeat.
    const form = await openChangePassword(page);
    await form.current.fill(user.password);
    await form.next.fill(NEW_PASSWORD);
    await form.repeat.fill(NEW_PASSWORD);

    // expect: Change button becomes enabled
    await expect(form.change).toBeEnabled();

    // 2. Click Change.
    await form.change.click();

    // expect: A success confirmation is shown
    await expect(passwordChangedMessage(page)).toBeVisible();

    // expect: the user stays logged in after a successful change
    await expectLoggedIn(page, user.email);

    // 3. Log out, then log in with the email and the new password.
    await logout(page);
    await submitLogin(page, user.email, NEW_PASSWORD);

    // expect: Login succeeds and the user's email appears in the account menu
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await expect(page.getByRole('menuitem', { name: 'Go to user profile' })).toContainText(user.email);
  });
});
