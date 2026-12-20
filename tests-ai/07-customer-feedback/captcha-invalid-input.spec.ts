// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { feedbackForm, openFeedbackForm, readCaptcha, submitAndWait } from './feedback-helpers';

test.describe('CAPTCHA', () => {
  test('Empty or non-numeric CAPTCHA answer', async ({ page }) => {
    await openFeedbackForm(page);
    const { comment, result, slider, submit, snackbar } = feedbackForm(page);

    // 1. With valid comment and rating, leave Result empty, then type 'abc', then a negative number or decimal
    await comment.fill('Invalid captcha input');
    await slider.focus();
    await slider.press('ArrowRight');

    // Positive control: a valid integer answer enables Submit, so the disabled states below
    // are caused by the Result input and not by something else in the form.
    const { answer } = await readCaptcha(page);
    await result.fill(String(answer));
    await expect(submit).toBeEnabled();
    await result.clear();

    await test.step('empty result', async () => {
      await expect(result).toHaveValue('');
      await expect(submit).toBeDisabled();
    });

    await test.step('non-numeric result', async () => {
      await result.fill('abc');
      await expect(submit).toBeDisabled();
    });

    await test.step('decimal result', async () => {
      await result.fill('2.5');
      await expect(submit).toBeDisabled();
    });

    await test.step('negative result is submittable but rejected', async () => {
      // Observed: a negative number is accepted as a number, so Submit is enabled. No CAPTCHA
      // can have this answer (a real expression here never evaluates to -5000), so it is always wrong.
      await result.fill('-5000');
      await expect(submit).toBeEnabled();
      const response = await submitAndWait(page, submit);
      expect(response.ok()).toBe(false);

      // The user sees an error and never a success message
      // (filter: a stale "Language has been changed" snackbar may still be fading out)
      const error = snackbar.filter({ hasText: 'Wrong answer to CAPTCHA' });
      await expect(error).toBeVisible();
      await expect(snackbar.filter({ hasText: 'Thank you for your feedback' })).toHaveCount(0);
    });
  });
});
