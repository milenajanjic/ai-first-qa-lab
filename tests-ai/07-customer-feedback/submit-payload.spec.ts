// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Submission', () => {
  test('Submitted feedback is stored with comment and rating', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();
    await page.goto('/#/contact');

    const slider = page.getByRole('slider');
    const submit = page.getByRole('button', { name: 'Button to send the review' });

    // 1. Intercept POST /api/Feedbacks while submitting comment 'Unique comment', rating 3
    await page.getByRole('textbox', { name: 'Field for entering the comment or the feedback' }).fill('Unique comment');
    await slider.press('ArrowRight');
    await slider.press('ArrowRight');
    await expect(slider).toHaveValue('3');

    await expect(page.locator('code').first()).toHaveText(/\d/);
    const expression = (await page.locator('code').first().innerText()).trim();
    expect(expression).toMatch(/^[\d+\-*\s]+$/);
    const answer = Function(`"use strict"; return (${expression});`)();
    await page.getByRole('textbox', { name: 'Field for the result of the CAPTCHA code' }).fill(String(answer));
    await expect(submit).toBeEnabled();

    const responsePromise = page.waitForResponse(
      (r) => r.url().includes('/api/Feedbacks') && r.request().method() === 'POST',
    );
    await submit.click();
    const response = await responsePromise;

    // expect: Request body contains comment (with 'anonymous' appended by app), rating 3, and captcha data
    const body = response.request().postDataJSON();
    expect(body.comment).toBe('Unique comment (anonymous)');
    expect(body.rating).toBe(3);
    expect(body).toHaveProperty('captchaId');
    expect(body.captcha).toBe(String(answer));

    // expect: Response is 201
    expect(response.status()).toBe(201);
  });
});
