// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { feedbackForm, openFeedbackForm, readCaptcha } from './feedback-helpers';

test.describe('CAPTCHA', () => {
  test('CAPTCHA is regenerated on each form load', async ({ page }) => {
    await openFeedbackForm(page);
    const { comment, heading } = feedbackForm(page);

    // 1. Open /#/contact, note expression; navigate away and back several times
    const first = await readCaptcha(page);
    const expressions = [first.expression];

    // Rounds 1..MAX: type a comment, navigate away and back, the form must be fresh.
    // Random expressions can repeat by chance, so stop as soon as a different one has been seen
    // (a generator that never changes still fails after MAX loads).
    const MAX_LOADS = 12;
    for (let i = 0; i < MAX_LOADS; i++) {
      await comment.fill(`dirty ${i}`);
      await page.goto('/#/about');
      // The About page has its own "Customer Feedback" heading, so check the form is gone instead
      await expect(page).toHaveURL(/#\/about/);
      await expect(comment).toBeHidden();
      await page.goto('/#/contact');
      await expect(heading).toBeVisible();

      // expect: the form is new (previous input gone)
      await expect(comment).toHaveValue('');
      const { expression, answer } = await readCaptcha(page);
      // expect: answer is always computable from the displayed text
      expect(Number.isFinite(answer)).toBe(true);
      expressions.push(expression);
      if (new Set(expressions).size > 1) break;
    }

    // One full reload as well
    await comment.fill('dirty reload');
    await page.reload();
    await expect(heading).toBeVisible();
    await expect(comment).toHaveValue('');
    const reloaded = await readCaptcha(page);
    expressions.push(reloaded.expression);

    // expect: expression changes across loads (not always identical)
    expect(new Set(expressions).size).toBeGreaterThan(1);
  });
});
