// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Open feedback form', () => {
  test('Open the feedback form from the menu', async ({ page }) => {
    // Seed steps
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. From the home page click 'Open Sidenav'
    await page.getByRole('button', { name: 'Open Sidenav' }).click();

    // 2. Click the 'Customer Feedback' link (Go to contact us page)
    await page.getByRole('link', { name: 'Go to contact us page' }).click();

    await expect(page).toHaveURL(/#\/contact$/);
    await expect(page.getByRole('heading', { name: 'Customer Feedback' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Field with the name of the' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Field for entering the' })).toBeVisible();
    await expect(page.getByRole('slider')).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Field for the result of the' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Button to send the review' })).toBeVisible();
  });
});
