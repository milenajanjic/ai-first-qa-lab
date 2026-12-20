// spec: specs/10-change-password.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Change Password', () => {
  test('Change password page requires login', async ({ page }) => {
    // Seed: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. In a fresh session without logging in, navigate directly to #/privacy-security/change-password.
    await page.goto('/#/privacy-security/change-password');

    // expect: no password change is possible.
    // Observed: the form is rendered (no redirect to login), so submitting must not succeed.
    const current = page.getByRole('textbox', { name: 'Field to enter the current password' });
    await current.fill('Old12345!');
    await page.getByRole('textbox', { name: 'Field for the new password' }).fill('New12345!');
    await page.getByRole('textbox', { name: 'Field to repeat the new password' }).fill('New12345!');
    await page.getByRole('button', { name: 'Button to confirm the change' }).click();
    await expect(page.getByText('Your password was successfully changed.')).toBeHidden();
    // Observed: the server rejects the request and the page shows an alert with the unhelpful text "[object Object]".
    await expect(page.getByRole('alert')).toBeVisible();

    // 2. Check the Account menu when logged out.
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();

    // expect: Privacy & Security / Change Password entries are not available
    await expect(page.getByRole('menuitem', { name: 'Go to login page' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: /Privacy & Security/ })).toHaveCount(0);
    await expect(page.getByRole('menuitem', { name: /Change Password/ })).toHaveCount(0);
  });
});
