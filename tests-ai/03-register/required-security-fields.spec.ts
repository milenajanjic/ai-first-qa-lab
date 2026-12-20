// spec: specs/03-register.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { openRegisterPage, selectFirstSecurityQuestion, uniqueEmail } from './helper';

test.describe('Register', () => {
  test('Required fields: security question and answer', async ({ page }) => {
    // Seed: dismiss welcome banner and cookie message
    await openRegisterPage(page);
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    const registerButton = page.getByRole('button', { name: 'Button to complete the registration' });
    const question = page.getByRole('combobox', { name: 'Selection list for the security question' });
    const answer = page.getByRole('textbox', { name: 'Field for the answer to the security question' });
    const email = page.getByRole('textbox', { name: 'Email address field' });

    // 1. Fill email and matching passwords only; touch the Security Question and Answer fields and leave
    await email.fill(uniqueEmail('secfields'));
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
    await selectFirstSecurityQuestion(page);

    // expect: Register stays disabled
    await expect(registerButton).toBeDisabled();

    // Control: with a real answer the same form is valid, so the answer was the only blocker
    await answer.fill('Anna');
    await expect(registerButton).toBeEnabled();
  });

  test('Whitespace-only security answer is rejected', async ({ page }) => {
    // FINDING: a whitespace-only security answer is accepted (no error, Register enabled).
    // A blank answer makes password reset trivial to abuse. The assertions below state the
    // INTENDED behaviour (rejected), so this test is expected to fail until fixed.
    test.fail(true, 'FINDING: whitespace-only security answer is accepted; a blank answer makes password reset trivial to abuse');

    await openRegisterPage(page);
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    const registerButton = page.getByRole('button', { name: 'Button to complete the registration' });
    const answer = page.getByRole('textbox', { name: 'Field for the answer to the security question' });
    const email = page.getByRole('textbox', { name: 'Email address field' });

    await email.fill(uniqueEmail('whitespace'));
    await page.getByRole('textbox', { name: 'Field for the password' }).fill('Passw0rd!');
    await page.getByRole('textbox', { name: 'Field to confirm the password' }).fill('Passw0rd!');
    await selectFirstSecurityQuestion(page);

    // Control: with a real answer the form is valid
    await answer.fill('Anna');
    await expect(registerButton).toBeEnabled();

    // Replace it with whitespace only and leave the field
    await answer.fill('   ');
    await email.click();

    // Intended behaviour: rejected
    await expect(page.getByText('Please provide an answer to your security question.')).toBeVisible();
    await expect(registerButton).toBeDisabled();
  });
});
