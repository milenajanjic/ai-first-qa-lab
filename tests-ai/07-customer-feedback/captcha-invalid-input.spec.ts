// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('CAPTCHA', () => {
  test('Empty or non-numeric CAPTCHA answer', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();
    await page.goto('/#/contact');

    const submit = page.getByRole('button', { name: 'Button to send the review' });
    const result = page.getByRole('textbox', { name: 'Field for the result of the CAPTCHA code' });

    // 1. With valid comment and rating, leave Result empty, then type 'abc', then a negative number or decimal
    await page
      .getByRole('textbox', { name: 'Field for entering the comment or the feedback' })
      .fill('Invalid captcha input');
    await page.getByRole('slider').press('ArrowRight');

    await expect(page.locator('code').first()).toHaveText(/\d/);

    // Empty result: Submit disabled
    await expect(result).toHaveValue('');
    await expect(submit).toBeDisabled();

    // Non-numeric: Submit disabled
    await result.fill('abc');
    await expect(submit).toBeDisabled();

    // Decimal: Submit disabled
    await result.fill('2.5');
    await expect(submit).toBeDisabled();

    // Negative number (observed: accepted as a number, so Submit is enabled, but the server rejects the wrong answer)
    await result.fill('-5000');
    await expect(submit).toBeEnabled();
    const [response] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/Feedbacks') && r.request().method() === 'POST'),
      submit.click(),
    ]);
    expect(response.ok()).toBe(false);

    // expect: no success message in any case
    await expect(page.getByText('Thank you for your feedback')).toHaveCount(0);
  });
});
