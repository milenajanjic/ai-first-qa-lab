// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Submission', () => {
  test('Submit feedback successfully (happy path)', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Open feedback form via menu, type 'Great shop', set rating to 4 via ArrowRight x3,
    //    compute and enter CAPTCHA result, click Submit
    await page.getByRole('button', { name: 'Open Sidenav' }).click();
    await page.getByRole('link', { name: 'Go to contact us page' }).click();
    await expect(page).toHaveURL(/#\/contact/);

    const comment = page.getByRole('textbox', { name: 'Field for entering the comment or the feedback' });
    const result = page.getByRole('textbox', { name: 'Field for the result of the CAPTCHA code' });
    const submit = page.getByRole('button', { name: 'Button to send the review' });
    const slider = page.getByRole('slider');
    const captcha = page.locator('code').first();

    await comment.fill('Great shop');
    await slider.press('ArrowRight');
    await slider.press('ArrowRight');
    await slider.press('ArrowRight');
    await expect(slider).toHaveValue('4');

    await expect(captcha).toHaveText(/\d/);
    const expression = (await captcha.innerText()).trim();
    expect(expression).toMatch(/^[\d+\-*\s]+$/);
    const answer = Function(`"use strict"; return (${expression});`)();
    await result.fill(String(answer));
    await expect(submit).toBeEnabled();
    await submit.click();

    // expect: Snackbar 'Thank you for your feedback.' is shown
    await expect(page.getByText('Thank you for your feedback.')).toBeVisible();

    // expect: Form resets: Comment empty, counter 0/160, Result empty
    await expect(comment).toHaveValue('');
    await expect(page.getByText('0/160')).toBeVisible();
    await expect(result).toHaveValue('');

    // expect: A new CAPTCHA expression is shown
    await expect(captcha).toHaveText(/^[\d+\-*\s]+$/);

    // expect: Submit disabled again
    await expect(submit).toBeDisabled();
  });
});
