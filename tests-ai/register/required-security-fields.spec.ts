// spec: Register - Required fields: security question and answer
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Register', () => {
  test('Required fields: security question and answer', async ({ page }) => {
    // Seed: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();
    await page.goto('/#/register');

    const registerButton = page.getByRole('button', { name: 'Button to complete the registration' });
    const question = page.getByRole('combobox', { name: 'Selection list for the security question' });
    const answer = page.getByRole('textbox', { name: 'Field for the answer to the security question' });
    const email = page.getByRole('textbox', { name: 'Email address field' });

    // 1. Fill email and matching passwords only; touch the Security Question and Answer fields and leave
    await email.fill(`secfields${Date.now()}@example.com`);
    await page.getByRole('textbox', { name: 'Field for the password' }).fill('Passw0rd!');
    await page.getByRole('textbox', { name: 'Field to confirm the password' }).fill('Passw0rd!');
    await question.click();
    await page.keyboard.press('Escape');
    await answer.click();
    await email.click();

    // expect: both errors shown and Register disabled
    await expect(page.getByText('Please select a security question.')).toBeVisible();
    await expect(page.getByText('Please provide an answer to your security question.')).toBeVisible();
    await expect(registerButton).toBeDisabled();

    // 2. Select a question but leave the answer empty
    await question.click();
    await page.getByRole('option').first().click();

    // expect: Register stays disabled
    await expect(registerButton).toBeDisabled();

    // 3. Enter only whitespace as the answer
    await answer.fill('   ');
    await email.click();

    // RECORDED BEHAVIOR (observed live, not a spec requirement): whitespace-only
    // answer is accepted - no error shown and Register becomes enabled.
    await expect(page.getByText('Please provide an answer to your security question.')).toBeHidden();
    await expect(registerButton).toBeEnabled();
  });
});
