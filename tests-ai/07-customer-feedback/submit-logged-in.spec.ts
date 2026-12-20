// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Submission', () => {
  test('Submit while logged in shows user as author', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Register and log in a new user, open the feedback form
    const email = `feedback.user.${Date.now()}@example.com`;
    const password = 'Passw0rd!123';

    await page.goto('/#/register');
    await page.getByRole('textbox', { name: 'Email address field' }).fill(email);
    await page.getByRole('textbox', { name: 'Field for the password' }).fill(password);
    await page.getByRole('textbox', { name: 'Field to confirm the password' }).fill(password);
    const securityQuestion = page.getByRole('combobox', { name: 'Selection list for the security question' });
    await expect(async () => {
      await securityQuestion.click();
      await expect(page.getByRole('option').first()).toBeVisible({ timeout: 2000 });
    }).toPass();
    await page.getByRole('option').first().click();
    await page.getByRole('textbox', { name: 'Field for the answer to the security question' }).fill('answer');
    await page.getByRole('button', { name: 'Button to complete the registration' }).click();

    await expect(page).toHaveURL(/#\/login/);
    await page.getByRole('textbox', { name: 'Text field for the login email' }).fill(email);
    await page.getByRole('textbox', { name: 'Text field for the login password' }).fill(password);
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page).toHaveURL(/#\/search/);

    await page.goto('/#/contact');

    // expect: Author shows a masked version of the user's email, still disabled
    const author = page.getByRole('textbox', { name: 'Field with the name of the author' });
    await expect(author).toBeDisabled();
    const masked = '***' + email.slice(3);
    await expect(author).toHaveValue(masked);

    // 2. Submit valid feedback
    const slider = page.getByRole('slider');
    const submit = page.getByRole('button', { name: 'Button to send the review' });
    await page.getByRole('textbox', { name: 'Field for entering the comment or the feedback' }).fill('Logged in feedback');
    await slider.press('ArrowRight');
    await expect(page.locator('code').first()).toHaveText(/\d/);
    const expression = (await page.locator('code').first().innerText()).trim();
    expect(expression).toMatch(/^[\d+\-*\s]+$/);
    const answer = Function(`"use strict"; return (${expression});`)();
    await page.getByRole('textbox', { name: 'Field for the result of the CAPTCHA code' }).fill(String(answer));
    await expect(submit).toBeEnabled();
    await submit.click();

    // expect: Thank-you snackbar shown
    await expect(page.getByText('Thank you for your feedback.')).toBeVisible();
  });
});
