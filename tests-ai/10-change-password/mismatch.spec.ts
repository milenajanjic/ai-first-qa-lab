// spec: specs/10-change-password.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { NEW_PASSWORD, openChangePassword, setupUser } from './helper';

test.describe('Change Password', () => {
  test('New password and repeat mismatch', async ({ page, request }) => {
    const user = await setupUser(page, request, 'mismatch');

    const { current: currentField, next: newField, repeat: repeatField, change: changeButton } = await openChangePassword(page);

    // 1. Enter correct current password, new password, a different repeat, then blur the field.
    await currentField.fill(user.password);
    await newField.fill(NEW_PASSWORD);
    await repeatField.fill('Mismatch1!');
    await repeatField.blur();

    // expect: 'Passwords do not match' is shown
    await expect(page.getByText('Passwords do not match')).toBeVisible();
    // expect: Change button stays disabled
    await expect(changeButton).toBeDisabled();

    // 2. Correct the repeat field.
    await repeatField.fill(NEW_PASSWORD);

    // expect: Error disappears and Change button is enabled
    await expect(page.getByText('Passwords do not match')).toBeHidden();
    await expect(changeButton).toBeEnabled();
  });
});
