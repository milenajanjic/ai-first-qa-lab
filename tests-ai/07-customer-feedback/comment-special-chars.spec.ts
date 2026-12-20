// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Submission', () => {
  test('Special characters and markup in comment', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();
    await page.goto('/#/contact');

    const comment = '<b>bold</b> & "quotes" 😀';
    const slider = page.getByRole('slider');
    const submit = page.getByRole('button', { name: 'Button to send the review' });

    // 1. Submit a comment containing '<b>bold</b> & "quotes" 😀'
    await page.getByRole('textbox', { name: 'Field for entering the comment or the feedback' }).fill(comment);
    await slider.press('ArrowRight');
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

    // expect: Submission succeeds; no page breakage
    expect(response.status()).toBe(201);
    await expect(page.getByText('Thank you for your feedback.').first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Button to send the review' })).toBeVisible();

    // Document how it is stored: record the request and response comment values
    const sent = response.request().postDataJSON();
    const stored = (await response.json()).data;
    test.info().annotations.push({ type: 'sent comment', description: sent.comment });
    test.info().annotations.push({ type: 'stored comment', description: String(stored.comment) });
    expect(sent.comment).toContain('&');
  });
});
