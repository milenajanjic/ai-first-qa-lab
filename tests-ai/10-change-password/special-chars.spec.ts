// spec: specs/10-change-password.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { changePassword, logout, passwordChangedMessage, setupUser, submitLogin } from './helper';

test.describe('Change Password', () => {
  test(
    'Special characters and whitespace in new password',
    { annotation: { type: 'unverified', description: 'login with the full special-character password not yet checked manually' } },
    async ({ page, request }) => {
      const specialPassword = 'P@ss w0rd!#%&<>"';
      const user = await setupUser(page, request, 'special');

      // 1. Change password to 'P@ss w0rd!#%&<>"' with matching repeat.
      await changePassword(page, { current: user.password, next: specialPassword });

      // expect: Change succeeds
      await expect(passwordChangedMessage(page)).toBeVisible();

      // expect: Login with that exact password works after logout
      await logout(page);
      await submitLogin(page, user.email, specialPassword);
      await expect(page).toHaveURL(/#\/search/);
    },
  );
});
