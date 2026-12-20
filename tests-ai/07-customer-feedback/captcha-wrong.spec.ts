// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import {
  countStored,
  feedbackForm,
  fillValidForm,
  openFeedbackForm,
  readCaptcha,
  submitAndWait,
  unique,
} from './feedback-helpers';

test.describe('CAPTCHA', () => {
  test('Wrong CAPTCHA prevents sending', async ({ page }) => {
    await openFeedbackForm(page);
    const { comment, result, slider, submit, snackbar } = feedbackForm(page);
    const thanks = snackbar.filter({ hasText: 'Thank you for your feedback' });
    // Other tests submit feedback in parallel, so look for this test's unique comments, not a global count
    const goodComment = unique('Control captcha comment');
    const badComment = unique('Wrong captcha comment');

    // Positive control: a valid submission is accepted and is visible through GET /api/Feedbacks,
    // so a count of 0 below can only mean "not stored".
    await fillValidForm(page, goodComment);
    await expect(submit).toBeEnabled();
    const ok = await submitAndWait(page, submit);
    expect(ok.ok()).toBe(true);
    await expect(thanks).toBeVisible();
    await expect.poll(() => countStored(page, goodComment)).toBe(1);
    // Wait for the success snackbar to go away and the form to reset before the next attempt
    await expect(thanks).toBeHidden();
    await expect(comment).toHaveValue('');

    // 1. Fill Comment, set rating, enter an incorrect Result (computed answer + 1) and click Submit if enabled
    await comment.fill(badComment);
    await slider.focus();
    await slider.press('ArrowRight');
    const { answer } = await readCaptcha(page);
    await result.fill(String(answer + 1));

    // Submit is enabled; the server check is the real protection. We assert what the user sees,
    // not the status code (it is 401 today).
    await expect(submit).toBeEnabled();
    const response = await submitAndWait(page, submit);
    expect(response.ok()).toBe(false);

    // expect: the user sees an error message and no success message
    await expect(snackbar).toBeVisible();
    await expect(snackbar).not.toContainText('Thank you for your feedback');
    await expect(thanks).toHaveCount(0);

    // expect: feedback is not accepted (nothing stored for this comment)
    expect(await countStored(page, badComment)).toBe(0);
  });
});
