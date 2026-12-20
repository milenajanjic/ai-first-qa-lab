// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Submission', () => {
  // FINDING: the app sends two POST /api/Feedbacks requests on a double-click (no duplicate-submit
  // protection). The ideal behaviour asserted below (a single request) is not met, so the test is
  // expected to fail.
  test.fail('Double-click on Submit sends a single feedback', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();
    await page.goto('/#/contact');

    let postCount = 0;
    page.on('request', (r) => {
      if (r.url().includes('/api/Feedbacks') && r.method() === 'POST') postCount++;
    });

    const slider = page.getByRole('slider');
    const submit = page.getByRole('button', { name: 'Button to send the review' });

    // 1. Fill the form validly and double-click Submit; count POST /api/Feedbacks requests
    await page.getByRole('textbox', { name: 'Field for entering the comment or the feedback' }).fill('Double click comment');
    await slider.press('ArrowRight');
    await expect(page.locator('code').first()).toHaveText(/\d/);
    const expression = (await page.locator('code').first().innerText()).trim();
    expect(expression).toMatch(/^[\d+\-*\s]+$/);
    const answer = Function(`"use strict"; return (${expression});`)();
    await page.getByRole('textbox', { name: 'Field for the result of the CAPTCHA code' }).fill(String(answer));
    await expect(submit).toBeEnabled();

    await submit.dblclick();

    // expect: Only one entry is created / only one success message is shown
    await expect(page.getByText('Thank you for your feedback.').first()).toBeVisible();
    await expect(page.getByText('Thank you for your feedback.')).toHaveCount(1);
    expect(postCount).toBe(1);
  });
});
