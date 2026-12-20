// spec: specs/10-change-password.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { setupUser } from './helper';

test.describe('Change Password', () => {
  test('Navigate to Change Password from account menu', async ({ page, request }) => {
    // 1. Register and log in a new user
    await setupUser(page, request, 'nav');

    // Click Account, then Privacy & Security, then Change Password
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await page.getByRole('menuitem', { name: 'Show Privacy and Security Menu' }).click();
    await page.getByRole('menuitem', { name: 'Go to change password page' }).click();

    // expect: URL is #/privacy-security/change-password
    await expect(page).toHaveURL(/#\/privacy-security\/change-password/);

    // expect: Heading and the three fields are visible
    await expect(page.getByRole('heading', { name: 'Change Password' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Field to enter the current' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Field for the new password' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Field to repeat the new' })).toBeVisible();

    // expect: Change button is disabled
    await expect(page.getByRole('button', { name: 'Button to confirm the change' })).toBeDisabled();
  });
});
