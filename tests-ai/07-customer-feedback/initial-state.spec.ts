// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Open feedback form', () => {
  test('Initial form state', async ({ page }) => {
    // Seed steps
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Navigate to /#/contact and inspect the form
    await page.goto('/#/contact');

    const author = page.getByRole('textbox', { name: 'Field with the name of the author' });
    const comment = page.getByRole('textbox', { name: 'Field for entering the comment or the feedback' });
    const result = page.getByRole('textbox', { name: 'Field for the result of the CAPTCHA code' });

    await expect(author).toBeDisabled();
    await expect(author).toHaveValue('anonymous');
    await expect(comment).toBeEmpty();
    await expect(comment).toHaveAttribute('placeholder', 'What did you like or dislike?');
    await expect(page.getByText('0/160')).toBeVisible();
    await expect(page.getByRole('slider')).toHaveValue('1');
    const captchaCode = page.locator('code').first();
    await expect(captchaCode).toHaveText(/\d/);
    await expect(captchaCode.locator('..')).toContainText(/CAPTCHA:\s+What is\s+\S+\s+\?/);
    await expect(result).toBeEmpty();
    await expect(page.getByRole('button', { name: 'Button to send the review' })).toBeDisabled();
  });
});
