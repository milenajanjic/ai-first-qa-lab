// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Comment and rating', () => {
  // FINDING: the app enables Submit and accepts ("Thank you for your feedback.")
  // a comment consisting only of spaces. The ideal behaviour asserted below
  // (Submit stays disabled) is not met, so the test is expected to fail.
  test.fail('Whitespace-only comment (edge)', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    await page.getByRole('button', { name: 'Open Sidenav' }).click();
    await page.getByRole('link', { name: 'Go to contact us page' }).click();
    await expect(page).toHaveURL(/#\/contact/);

    const comment = page.getByRole('textbox', { name: 'Field for entering the comment or the feedback' });
    const result = page.getByRole('textbox', { name: 'Field for the result of the CAPTCHA code' });
    const slider = page.getByRole('slider');
    const submit = page.getByRole('button', { name: 'Button to send the review' });

    // 1. Enter only spaces in Comment, set rating, solve CAPTCHA
    await comment.fill('     ');
    await expect(page.getByText('5/160')).toBeVisible();
    await slider.focus();
    await page.keyboard.press('ArrowRight');
    await expect(slider).toHaveValue('2');

    await expect(page.locator('code')).toHaveText(/\d/);
    const expression = (await page.locator('code').innerText()).trim();
    expect(expression).toMatch(/^[\d+\-*/() ]+$/);
    const answer = Function(`"use strict"; return (${expression});`)();
    await result.fill(String(answer));

    // Ideal: whitespace-only comment is not a valid comment
    await expect(submit).toBeDisabled();
  });
});
