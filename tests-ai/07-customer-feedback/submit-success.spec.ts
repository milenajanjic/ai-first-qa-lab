// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { feedbackForm, readCaptcha, submitAndWait, unique } from './feedback-helpers';

test.describe('Submission', () => {
  test('Submit feedback successfully (happy path)', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Open feedback form via menu, type a comment, set rating to 4 via ArrowRight x3,
    //    compute and enter CAPTCHA result, click Submit
    await page.getByRole('button', { name: 'Open Sidenav' }).click();
    await page.getByRole('link', { name: 'Go to contact us page' }).click();
    await expect(page).toHaveURL(/#\/contact/);

    const { comment, result, slider, submit, captcha, snackbar } = feedbackForm(page);

    await comment.fill(unique('Great shop'));
    await slider.focus();
    for (let i = 0; i < 3; i++) await slider.press('ArrowRight');
    await expect(slider).toHaveValue('4');

    const before = await readCaptcha(page);
    await result.fill(String(before.answer));
    await expect(submit).toBeEnabled();

    // A new CAPTCHA is requested after the submit (equal random draws are possible, so watch the request)
    const newCaptcha = page.waitForResponse(
      (r) => r.url().includes('/rest/captcha') && r.request().method() === 'GET',
    );
    const response = await submitAndWait(page, submit);
    expect(response.ok()).toBe(true);

    // expect: Snackbar 'Thank you for your feedback.' is shown
    await expect(snackbar.filter({ hasText: 'Thank you for your feedback.' })).toBeVisible();

    // expect: Form resets: Comment empty, counter 0/160, rating 1, Result empty
    await expect(comment).toHaveValue('');
    await expect(page.locator('mat-form-field').filter({ has: comment }).getByText('0/160')).toBeVisible();
    await expect(slider).toHaveValue('1');
    await expect(result).toHaveValue('');

    // expect: A new CAPTCHA is loaded and shown
    expect((await newCaptcha).ok()).toBe(true);
    await expect(captcha).toHaveText(/^[\d+\-*/()\s]+$/);

    // expect: Submit disabled again
    await expect(submit).toBeDisabled();
  });
});
