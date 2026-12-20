// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('CAPTCHA', () => {
  test('Correct CAPTCHA enables submission', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();
    await page.goto('/#/contact');

    // 1. Fill Comment, move rating slider once, read the CAPTCHA expression and enter its computed result
    const comment = page.getByRole('textbox', { name: 'Field for entering the comment or the feedback' });
    await comment.fill('Great shop');
    await page.getByRole('slider').press('ArrowRight');

    const submit = page.getByRole('button', { name: 'Button to send the review' });
    await expect(submit).toBeDisabled();

    await expect(page.locator('code').first()).toHaveText(/\d/);
    const expression = (await page.locator('code').first().innerText()).trim();
    expect(expression).toMatch(/^[\d+\-*\s]+$/);
    const answer = Function(`"use strict"; return (${expression});`)();
    await page.getByRole('textbox', { name: 'Field for the result of the CAPTCHA code' }).fill(String(answer));

    // expect: Submit becomes enabled
    await expect(submit).toBeEnabled();
  });
});
