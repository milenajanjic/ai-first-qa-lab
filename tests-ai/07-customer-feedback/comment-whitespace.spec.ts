// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { feedbackForm, openFeedbackForm, solveCaptcha } from './feedback-helpers';

test.describe('Comment and rating', () => {
  // Decision: a whitespace-only comment must be rejected (same as story 03).
  // KNOWN BUG: the app enables Submit for a comment made only of spaces. Remove test.fail when fixed.
  // test.fail also passes when anything else throws, so the earlier steps are positive controls:
  // if the form, slider or CAPTCHA is broken, the failure happens before the finding step and the
  // controls are the first place to look. Finding step: the last assertion only.
  test.fail(
    true,
    'Finding: whitespace-only comment keeps Submit enabled (expected disabled). Failing step: the final toBeDisabled; everything before it is a control.',
  );

  test('Whitespace-only comment (edge)', async ({ page }) => {
    await openFeedbackForm(page);
    const { comment, slider, submit } = feedbackForm(page);

    // Control 1: the page works and the form is valid with a real comment (rating moved, CAPTCHA solved)
    await comment.fill('A real comment');
    await slider.focus();
    await page.keyboard.press('ArrowRight');
    await expect(slider).toHaveValue('2');
    await solveCaptcha(page);
    await expect(submit).toBeEnabled();

    // 1. Replace the comment with only spaces; rating and CAPTCHA stay valid
    await comment.fill('     ');
    await expect(comment).toHaveValue('     ');
    await expect(page.getByText('5/160')).toBeVisible();

    // Ideal (finding step): whitespace-only comment is not a valid comment
    await expect(submit).toBeDisabled();
  });
});
