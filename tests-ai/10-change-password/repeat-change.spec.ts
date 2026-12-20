// spec: specs/10-change-password.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { NEWER_PASSWORD, NEW_PASSWORD, changePassword, passwordChangedMessage, setupUser } from './helper';

test.describe('Change Password', () => {
  // Verified manually: in the same session after a change, the new password is rejected as the current
  // password (401) and the replaced password is accepted (200) and the change is saved.

  test('FINDING: new password works as current password in the same session', async ({ page, request }) => {
    test.fail();
    const user = await setupUser(page, request, 'repeat-a');

    await changePassword(page, { current: user.password, next: NEW_PASSWORD });
    await expect(passwordChangedMessage(page)).toBeVisible();

    // Second change in the same session, using the password set by the first change as the current one.
    await changePassword(page, { current: NEW_PASSWORD, next: NEWER_PASSWORD });
    await expect(passwordChangedMessage(page)).toBeVisible();
  });

  test('FINDING: replaced password is rejected as current password in the same session', async ({ page, request }) => {
    test.fail();
    const user = await setupUser(page, request, 'repeat-b');

    await changePassword(page, { current: user.password, next: NEW_PASSWORD });
    await expect(passwordChangedMessage(page)).toBeVisible();

    // Second change in the same session, using the already replaced password as the current one.
    await changePassword(page, { current: user.password, next: NEWER_PASSWORD });
    await expect(page.getByText('Current password is not correct.')).toBeVisible();
  });
});
