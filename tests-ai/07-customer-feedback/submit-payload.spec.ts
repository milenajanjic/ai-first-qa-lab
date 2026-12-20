// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { countStored, feedbackForm, fillValidForm, openFeedbackForm, submitAndWait, unique } from './feedback-helpers';

test.describe('Submission', () => {
  test('Submitted feedback is stored with comment and rating', async ({ page }) => {
    await openFeedbackForm(page);
    const { slider, submit } = feedbackForm(page);
    const text = unique('Unique comment');

    // 1. Intercept POST /api/Feedbacks while submitting a unique comment, rating 3
    const answer = await fillValidForm(page, text, 2);
    await expect(slider).toHaveValue('3');
    await expect(submit).toBeEnabled();
    const response = await submitAndWait(page, submit);

    // expect: Request body contains the comment, rating 3, and captcha data
    const body = response.request().postDataJSON();
    expect(body.comment).toContain(text);
    expect(body.rating).toBe(3);
    expect(body).toHaveProperty('captchaId');
    expect(body.captcha).toBe(String(answer));

    // The app appends the author to the comment: check that separately and on purpose
    expect(body.comment).toContain('anonymous');

    // expect: the response confirms creation and the entry is really stored
    expect(response.ok()).toBe(true);
    const stored = (await response.json()).data;
    expect(stored.comment).toContain(text);
    expect(stored.rating).toBe(3);
    expect(await countStored(page, text)).toBe(1);
  });
});
