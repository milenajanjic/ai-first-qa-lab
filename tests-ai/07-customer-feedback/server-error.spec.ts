// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { feedbackForm, fillValidForm, openFeedbackForm, submitAndWait, unique } from './feedback-helpers';

test.describe('Submission', () => {
  // Decision: a failed submit must show an error to the user.
  // KNOWN BUG (to be confirmed by this run): no error is shown when POST /api/Feedbacks fails.
  // test.fail also passes when anything else throws, so everything before the final error assertion
  // is a control: an unmocked submit shows the success message, the mocked one returns 500,
  // shows no false success and keeps the user's comment.
  test.fail(
    true,
    'Finding: a failed (500) submit shows no error message to the user. Failing step: the final error-visible assertion; everything before it is a control.',
  );

  test('Server error handling', async ({ page }) => {
    await openFeedbackForm(page);
    const { comment, submit, snackbar } = feedbackForm(page);
    const thanks = snackbar.filter({ hasText: 'Thank you for your feedback' });

    // Control A: without the mock the same flow shows the success snackbar,
    // so a missing success message later really comes from the 500.
    await fillValidForm(page, unique('Control before server error'));
    await expect(submit).toBeEnabled();
    expect((await submitAndWait(page, submit)).ok()).toBe(true);
    await expect(thanks).toBeVisible();
    await expect(thanks).toBeHidden();
    await expect(comment).toHaveValue('');

    // 1. Mock POST /api/Feedbacks to return 500 and submit a valid form
    await page.route(/\/api\/Feedbacks\/?$/, async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'boom' }) });
      } else {
        await route.continue();
      }
    });
    const text = unique('Comment during server error');
    await fillValidForm(page, text);
    await expect(submit).toBeEnabled();
    const response = await submitAndWait(page, submit);
    expect(response.ok()).toBe(false);

    // Control B: no false success. Give the UI time to render anything it is going to render,
    // then assert absence (the control above proves the success snackbar does render when it should).
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    await expect(thanks).toHaveCount(0);

    // Control C: the user's data is not cleared silently
    await expect(comment).toHaveValue(text);

    // Finding step: an error message is shown to the user
    await expect(snackbar).toBeVisible();
    await expect(snackbar).not.toContainText('Thank you for your feedback');
  });
});
