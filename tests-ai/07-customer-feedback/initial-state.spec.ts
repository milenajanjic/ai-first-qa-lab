// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { feedbackForm, openFeedbackForm } from './feedback-helpers';

test.describe('Open feedback form', () => {
  test('Initial form state', async ({ page }) => {
    // Seed steps + 1. Navigate to /#/contact and inspect the form
    await openFeedbackForm(page);
    const { author, comment, result, slider, submit, captcha } = feedbackForm(page);

    await expect(author).toBeDisabled();
    await expect(author).toHaveValue('anonymous');

    await expect(comment).toBeEmpty();
    await expect(comment).toHaveAttribute('placeholder', 'What did you like or dislike?');
    // Counter, scoped to the comment's form field
    await expect(page.locator('mat-form-field').filter({ has: comment }).getByText('0/160')).toBeVisible();

    await expect(slider).toHaveValue('1');
    // The value indicator is only painted while the slider is focused, so check it is in the DOM
    await expect(page.getByText('1★')).toBeAttached();

    await expect(captcha).toHaveText(/\d/);
    await expect(page.getByText(/CAPTCHA:\s+What is\s+\S+\s+\?/)).toBeVisible();
    await expect(result).toBeEmpty();

    await expect(submit).toBeDisabled();
  });
});
