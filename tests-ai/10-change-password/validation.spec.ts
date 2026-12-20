// spec: specs/10-change-password.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { openChangePassword, setupUser } from './helper';

test.describe('Change Password', () => {
  test('Required fields and length validation', async ({ page, request }) => {
    const user = await setupUser(page, request, 'validation');

    // 1. Open the page with all fields empty.
    const { current: currentField, next: newField, repeat: repeatField, change: changeButton } = await openChangePassword(page);
    const lengthError = page.getByText('Password must be 5-40 characters long.');

    // expect: Change button is disabled
    await expect(changeButton).toBeDisabled();

    // 2. Fill current and leave new/repeat empty; then enter new password 'abc' (3 chars) and blur.
    await currentField.fill(user.password);
    await expect(changeButton).toBeDisabled();
    await newField.fill('abc');
    await newField.blur();

    // expect: 'Password must be 5-40 characters long.' error shown
    await expect(lengthError).toBeVisible();
    // expect: Change button disabled
    await expect(changeButton).toBeDisabled();

    // 3. Enter a 4-char then exactly 5-char new password with matching repeat (boundary), and a 41-char password.
    await newField.fill('abcd');
    await repeatField.fill('abcd');
    // expect: 4 chars rejected
    await expect(lengthError.first()).toBeVisible();
    await expect(changeButton).toBeDisabled();

    // expect: 5 chars accepted and enabled
    await newField.fill('abcde');
    await repeatField.fill('abcde');
    await expect(changeButton).toBeEnabled();

    // expect: max length of 40 enforced (input limited)
    const tooLong = 'abcdefghij'.repeat(4) + 'A';
    await newField.fill(tooLong);
    await expect(newField).toHaveValue(tooLong.slice(0, 40));

    // 4. Leave current password empty with valid new+repeat.
    await newField.fill('abcde');
    await repeatField.fill('abcde');
    await currentField.fill('');

    // expect: Change button disabled
    await expect(changeButton).toBeDisabled();
  });
});
