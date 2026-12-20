// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Submission', () => {
  test('Server error handling', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();
    await page.goto('/#/contact');

    await page.route(/\/api\/Feedbacks\/?$/, async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'boom' }) });
      } else {
        await route.continue();
      }
    });

    const commentBox = page.getByRole('textbox', { name: 'Field for entering the comment or the feedback' });
    const slider = page.getByRole('slider');
    const submit = page.getByRole('button', { name: 'Button to send the review' });

    // 1. Mock POST /api/Feedbacks to return 500 and submit a valid form
    await commentBox.fill('Comment during server error');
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
    expect((await responsePromise).status()).toBe(500);

    // expect: No success message shown
    await expect(page.getByText('Thank you for your feedback.')).toHaveCount(0);

    // Document behaviour: whether the form was cleared and whether an error is shown
    const value = await commentBox.inputValue();
    test.info().annotations.push({ type: 'comment after error', description: JSON.stringify(value) });
    expect(value).toBe('Comment during server error');
  });
});
