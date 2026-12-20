// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { feedbackForm, fillValidForm, openFeedbackForm, submitAndWait, unique } from './feedback-helpers';

test.describe('Comment and rating', () => {
  test.beforeEach(async ({ page }) => {
    await openFeedbackForm(page);
  });

  test('Comment over 160 characters is truncated to 160', async ({ page }) => {
    const { comment } = feedbackForm(page);

    // 1. Fill Comment with 161 characters. Decision: truncation is intended.
    await comment.fill('a'.repeat(161));
    await expect(comment).toHaveValue('a'.repeat(160));
    await expect(page.getByText('160/160')).toBeVisible();
  });

  test('Comment of exactly 160 characters is submitted in full', async ({ page }) => {
    const { comment, submit, slider } = feedbackForm(page);
    // Unique 160-character comment: unique prefix, padded with 'b'
    const prefix = unique('max');
    const text = prefix + 'b'.repeat(160 - prefix.length);

    // 2. Fill Comment with exactly 160 characters, set rating and solve CAPTCHA
    await fillValidForm(page, text);
    await expect(comment).toHaveValue(text);
    await expect(page.getByText('160/160')).toBeVisible();
    await expect(slider).toHaveValue('2');
    await expect(submit).toBeEnabled();

    const response = await submitAndWait(page, submit);
    expect(response.ok()).toBe(true);
    // The full 160 characters were sent (the app appends the author after them) and stored
    expect(response.request().postDataJSON().comment).toContain(text);
    expect((await response.json()).data.comment).toContain(text);
    await expect(feedbackForm(page).snackbar.filter({ hasText: 'Thank you for your feedback' })).toBeVisible();
  });
});
