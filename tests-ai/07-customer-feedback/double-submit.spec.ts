// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { countStored, feedbackForm, fillValidForm, openFeedbackForm, unique } from './feedback-helpers';

test.describe('Submission', () => {
  // Decision: two entries from one double-click is a defect.
  // KNOWN BUG: the app sends two POST /api/Feedbacks requests on a double-click (no duplicate-submit
  // protection). Remove test.fail when fixed.
  // test.fail also passes when anything else throws, so the steps before the finding are positive
  // controls (form valid, Submit enabled, at least one POST sent and the success message shown).
  test.fail(
    true,
    'Finding: double-click sends two POST /api/Feedbacks (expected one). Failing steps: the POST count and stored-entry count at the end; everything before them is a control.',
  );

  test('Double-click on Submit sends a single feedback', async ({ page }) => {
    await openFeedbackForm(page);
    const { submit, snackbar } = feedbackForm(page);
    const text = unique('Double click comment');

    let postCount = 0;
    page.on('request', (r) => {
      if (r.url().includes('/api/Feedbacks') && r.method() === 'POST') postCount++;
    });

    // 1. Fill the form validly and double-click Submit; count POST /api/Feedbacks requests
    await fillValidForm(page, text);
    await expect(submit).toBeEnabled();
    await submit.dblclick();

    // Controls: the submission went through at least once
    await expect(snackbar.filter({ hasText: 'Thank you for your feedback' })).toBeVisible();
    await expect.poll(() => postCount).toBeGreaterThanOrEqual(1);
    await expect.poll(() => countStored(page, text)).toBeGreaterThanOrEqual(1);

    // Let a late second request arrive before counting
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);

    // Finding steps: only one request and one stored entry
    expect(postCount).toBe(1);
    expect(await countStored(page, text)).toBe(1);
  });
});
