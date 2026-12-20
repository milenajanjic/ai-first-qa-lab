// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('CAPTCHA', () => {
  test('Wrong CAPTCHA prevents sending', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();
    await page.goto('/#/contact');

    // Other tests submit feedback in parallel, so check for this test's unique comment rather than a global count
    const comment = `Wrong captcha comment ${Date.now()}`;
    const countMatching = async () => {
      const res = await page.request.get('/api/Feedbacks');
      const data = (await res.json()).data as { comment: string }[];
      return data.filter((f) => f.comment?.includes(comment)).length;
    };

    // 1. Fill Comment, set rating, enter an incorrect Result (computed answer + 1) and click Submit if enabled
    await page
      .getByRole('textbox', { name: 'Field for entering the comment or the feedback' })
      .fill(comment);
    await page.getByRole('slider').press('ArrowRight');

    await expect(page.locator('code').first()).toHaveText(/\d/);
    const expression = (await page.locator('code').first().innerText()).trim();
    expect(expression).toMatch(/^[\d+\-*\s]+$/);
    const answer = Function(`"use strict"; return (${expression});`)();
    await page
      .getByRole('textbox', { name: 'Field for the result of the CAPTCHA code' })
      .fill(String(answer + 1));

    const submit = page.getByRole('button', { name: 'Button to send the review' });
    // Observed: Submit is enabled; the server rejects the wrong CAPTCHA (401)
    await expect(submit).toBeEnabled();
    const [response] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/Feedbacks') && r.request().method() === 'POST'),
      submit.click(),
    ]);

    // expect: feedback is not accepted
    expect(response.ok()).toBe(false);
    expect(response.status()).toBe(401);
    await expect(page.getByText('Thank you for your feedback')).toHaveCount(0);
    expect(await countMatching()).toBe(0);
  });
});
