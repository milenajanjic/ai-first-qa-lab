// spec: specs/10-change-password.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { NEW_PASSWORD, changePasswordForm, openChangePassword, setupUser } from './helper';

test.describe('Change Password', () => {
  // Verified manually: the change is sent as GET with all three passwords in the URL query.
  test('FINDING: change-password request URL contains no passwords', async ({ page, request }) => {
    test.fail();
    const user = await setupUser(page, request, 'requrl');

    const form = await openChangePassword(page);
    await form.current.fill(user.password);
    await form.next.fill(NEW_PASSWORD);
    await form.repeat.fill(NEW_PASSWORD);

    const [changeRequest] = await Promise.all([
      page.waitForRequest((r) => r.url().includes('/rest/user/change-password')),
      changePasswordForm(page).change.click(),
    ]);

    const url = changeRequest.url();
    const decoded = decodeURIComponent(url);
    for (const password of [user.password, NEW_PASSWORD, NEW_PASSWORD]) {
      expect(url).not.toContain(password);
      expect(url).not.toContain(encodeURIComponent(password));
      expect(decoded).not.toContain(password);
    }
  });
});
