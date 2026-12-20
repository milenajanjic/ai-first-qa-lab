// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Submission', () => {
  test('Submit requires interacting with rating (observed behaviour)', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();
    await page.goto('/#/contact');

    const comment = page.getByRole('textbox', { name: 'Field for entering the comment or the feedback' });
    const result = page.getByRole('textbox', { name: 'Field for the result of the CAPTCHA code' });
    const submit = page.getByRole('button', { name: 'Button to send the review' });
    const slider = page.getByRole('slider');

    // 1. Fill Comment and correct CAPTCHA but do not touch the slider (value 1)
    await comment.fill('Great shop');
    await expect(page.locator('code').first()).toHaveText(/\d/);
    const expression = (await page.locator('code').first().innerText()).trim();
    expect(expression).toMatch(/^[\d+\-*\s]+$/);
    const answer = Function(`"use strict"; return (${expression});`)();
    await result.fill(String(answer));

    // expect (observed, finding): Submit stays disabled while rating is untouched; user is not told why
    await expect(slider).toHaveValue('1');
    await expect(submit).toBeDisabled();

    // 2. Press ArrowRight then ArrowLeft to return to 1
    await slider.focus();
    await slider.press('ArrowRight');
    await slider.press('ArrowLeft');

    // expect: Submit becomes enabled with rating 1
    await expect(slider).toHaveValue('1');
    await expect(submit).toBeEnabled();
  });
});
