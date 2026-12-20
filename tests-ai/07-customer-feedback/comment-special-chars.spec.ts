// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { feedbackForm, fillValidForm, openFeedbackForm, submitAndWait } from './feedback-helpers';

test.describe('Submission', () => {
  test('Special characters and markup in comment', async ({ page }) => {
    // Decision: markup is stored and shown as plain text. Here we only check that no script runs
    // and the page keeps working. Stored XSS belongs to Stage 5.
    const dialogs: string[] = [];
    const pageErrors: string[] = [];
    page.on('dialog', async (d) => {
      dialogs.push(d.message());
      await d.dismiss();
    });
    page.on('pageerror', (e) => pageErrors.push(e.message));

    await openFeedbackForm(page);
    const { comment, submit, snackbar } = feedbackForm(page);

    // 1. Submit a comment containing '<b>bold</b> & "quotes" 😀'
    await fillValidForm(page, '<b>bold</b> & "quotes" 😀');
    await expect(submit).toBeEnabled();
    const response = await submitAndWait(page, submit);

    // expect: the submission goes through and the page still works
    expect(response.ok()).toBe(true);
    await expect(snackbar.filter({ hasText: 'Thank you for your feedback.' })).toBeVisible();
    await expect(comment).toHaveValue('');
    await expect(submit).toBeVisible();

    // expect: no script ran and the page did not break
    expect(dialogs).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
