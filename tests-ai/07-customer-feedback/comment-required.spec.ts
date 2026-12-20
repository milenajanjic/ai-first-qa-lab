// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Comment and rating', () => {
  test('Comment is required', async ({ page }) => {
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

    // 1. Leave Comment empty, move the rating, solve CAPTCHA correctly
    await slider.focus();
    await page.keyboard.press('ArrowRight');
    await expect(slider).toHaveValue('2');

    await expect(page.locator('code')).toHaveText(/\d/);
    const expression = (await page.locator('code').innerText()).trim();
    expect(expression).toMatch(/^[\d+\-*/() ]+$/);
    const answer = Function(`"use strict"; return (${expression});`)();
    await result.fill(String(answer));

    await expect(comment).toHaveValue('');
    await expect(submit).toBeDisabled();

    // 2. Click into Comment and blur without typing
    await comment.click();
    await result.click();
    await expect(page.getByText('Please provide a comment.')).toBeVisible();
    await expect(submit).toBeDisabled();
  });
});
