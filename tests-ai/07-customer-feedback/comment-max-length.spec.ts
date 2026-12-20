// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Comment and rating', () => {
  test('Comment limited to 160 characters', async ({ page }) => {
    // Seed steps
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    await page.goto('/#/contact');

    const comment = page.getByRole('textbox', { name: 'Field for entering the comment or the feedback' });
    const result = page.getByRole('textbox', { name: 'Field for the result of the CAPTCHA code' });
    const submit = page.getByRole('button', { name: 'Button to send the review' });

    // 1. Fill Comment with 161 characters
    await comment.fill('a'.repeat(161));
    // Observed: input is truncated to 160 characters
    await expect(page.getByText('160/160')).toBeVisible();
    await expect(comment).toHaveValue('a'.repeat(160));

    // 2. Fill Comment with exactly 160 characters, set rating and solve CAPTCHA
    await comment.fill('b'.repeat(160));
    await expect(page.getByText('160/160')).toBeVisible();
    await page.keyboard.press('Tab');
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('slider')).toHaveValue('2');

    // CAPTCHA is random: compute the answer from the displayed expression
    await expect(page.locator('code')).toHaveText(/\d/);
    const expression = (await page.locator('code').innerText()).trim();
    expect(expression).toMatch(/^[\d+\-*\s]+$/);
    const answer = new Function(`return (${expression});`)() as number;
    await result.fill(String(answer));

    await expect(submit).toBeEnabled();
    await submit.click();
    await expect(page.getByText('Thank you for your feedback.')).toBeVisible();
  });
});
