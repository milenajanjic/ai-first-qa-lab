// spec: specs/09-order-history.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { setupLoggedInUser } from '../05-checkout/helper';

test.describe('Opening order history', () => {
  test('Open order history via Account menu', async ({ page, request }) => {
    // 1. Seed, create and log in a unique user
    const user = await setupLoggedInUser(page, request);

    // 2. Click 'Show/hide account menu'
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await expect(page.getByRole('menuitem', { name: 'Go to user profile' })).toContainText(user.email);
    await expect(page.getByRole('menuitem', { name: 'Show Orders and Payment Menu' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Show Privacy and Security Menu' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Logout' })).toBeVisible();

    // 3. Click 'Orders & Payment'
    await page.getByRole('menuitem', { name: 'Show Orders and Payment Menu' }).click();
    await expect(page.getByRole('menuitem', { name: 'Go to order history page' })).toContainText('Order History');
    await expect(page.getByRole('menuitem', { name: 'Go to recycling page' })).toContainText('Recycle');
    await expect(page.getByRole('menuitem', { name: 'Go to saved address page' })).toContainText('My saved addresses');
    await expect(page.getByRole('menuitem', { name: 'Go to saved payment methods page' })).toContainText('My Payment Options');
    await expect(page.getByRole('menuitem', { name: 'Go to wallet page' })).toContainText('Digital Wallet');

    // 4. Click 'Order History'
    await page.getByRole('menuitem', { name: 'Go to order history page' }).click();
    await expect(page).toHaveURL(/#\/order-history/);
    // The title is a mat-card-title, not a role=heading element
    await expect(page.locator('mat-card-title').filter({ hasText: 'Order History' })).toBeVisible();
  });
});
