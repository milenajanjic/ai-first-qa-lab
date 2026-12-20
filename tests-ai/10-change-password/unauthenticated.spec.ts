// spec: specs/10-change-password.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { dismissBanners } from '../05-checkout/helper';

test.describe('Change Password', () => {
  test('Change password page requires login', async ({ page }) => {
    await dismissBanners(page);

    // 1. In a fresh session without logging in, navigate directly to #/privacy-security/change-password.
    await page.goto('/#/privacy-security/change-password');

    // 2. Check the Account menu when logged out.
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();

    // expect: Privacy & Security / Change Password entries are not available
    await expect(page.getByRole('menuitem', { name: 'Go to login page' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Show Privacy and Security Menu' })).not.toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Go to change password page' })).not.toBeVisible();
  });
});
