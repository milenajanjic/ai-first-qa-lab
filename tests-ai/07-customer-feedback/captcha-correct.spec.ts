// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { feedbackForm, openFeedbackForm, solveCaptcha } from './feedback-helpers';

test.describe('CAPTCHA', () => {
  test('Correct CAPTCHA enables submission', async ({ page }) => {
    await openFeedbackForm(page);

    // 1. Fill Comment, move rating slider once, read the CAPTCHA expression and enter its computed result
    const { comment } = feedbackForm(page);
    await comment.fill('Great shop');
    await page.getByRole('slider').press('ArrowRight');

    const submit = page.getByRole('button', { name: 'Button to send the review' });
    await expect(submit).toBeDisabled();

    await solveCaptcha(page);

    // expect: Submit becomes enabled
    await expect(submit).toBeEnabled();
  });
});
