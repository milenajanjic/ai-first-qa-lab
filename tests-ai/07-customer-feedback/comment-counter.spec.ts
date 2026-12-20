// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Comment and rating', () => {
  test('Write a comment and see the character counter update', async ({ page }) => {
    // Seed steps
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    await page.goto('/#/contact');

    // 1. Type 'Great shop' into Comment
    await page.getByRole('textbox', { name: 'Field for entering the comment or the feedback' }).fill('Great shop');
    await expect(page.getByText('10/160')).toBeVisible();
  });
});
