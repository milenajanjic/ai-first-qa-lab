// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { feedbackForm, solveCaptcha } from './feedback-helpers';

test.describe('Comment and rating', () => {
  test('Comment is required', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();
    await page.getByRole('button', { name: 'Open Sidenav' }).click();
    await page.getByRole('link', { name: 'Go to contact us page' }).click();
    await expect(page).toHaveURL(/#\/contact/);

    const { comment, result, slider, submit } = feedbackForm(page);

    // 1. Leave Comment empty, move the rating, solve CAPTCHA correctly
    await slider.focus();
    await page.keyboard.press('ArrowRight');
    await expect(slider).toHaveValue('2');
    await solveCaptcha(page);
    await expect(comment).toHaveValue('');
    await expect(submit).toBeDisabled();

    // 2. Click into Comment and blur without typing
    await comment.click();
    await result.click();
    // A required-field validation indication is shown. The exact wording is not a requirement,
    // so match the invalid state of the field instead of the message text.
    // (the app does not set aria-invalid, so use the Angular invalid state and the visible mat-error)
    await expect(comment).toHaveClass(/ng-invalid/);
    await expect(comment).toHaveClass(/ng-touched/);
    await expect(page.locator('mat-error')).toBeVisible();
    await expect(submit).toBeDisabled();

    // Positive control: with the same rating and CAPTCHA, a typed comment enables Submit,
    // so the disabled state above was caused by the empty comment.
    await comment.fill('Now with a comment');
    await expect(submit).toBeEnabled();
  });
});
