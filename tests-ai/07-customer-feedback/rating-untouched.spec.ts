// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { feedbackForm, openFeedbackForm, solveCaptcha } from './feedback-helpers';

test.describe('Submission', () => {
  test('Submit requires interacting with rating (observed behaviour)', async ({ page }) => {
    await openFeedbackForm(page);

    const { comment, submit, slider } = feedbackForm(page);

    // 1. Fill Comment and correct CAPTCHA but do not touch the slider (value 1)
    await comment.fill('Great shop');
    await solveCaptcha(page);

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
