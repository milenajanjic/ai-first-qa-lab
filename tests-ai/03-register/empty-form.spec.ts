// spec: specs/03-register.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { openRegisterPage } from './helper';

test.describe('Register', () => {
  test('Empty form and required field validation', async ({ page }) => {
    await openRegisterPage(page);
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    const posts: string[] = [];
    page.on('request', (req) => {
      if (req.method() === 'POST' && req.url().includes('/api/Users')) posts.push(req.url());
    });

    // 1. Open #/register and touch then leave each field without typing
    const email = page.getByRole('textbox', { name: 'Email address field' });
    const password = page.getByRole('textbox', { name: 'Field for the password' });
    const repeat = page.getByRole('textbox', { name: 'Field to confirm the password' });
    const question = page.getByRole('combobox', { name: 'Selection list for the security question' });
    const answer = page.getByRole('textbox', { name: 'Field for the answer to the security question' });

    await email.click();
    await password.click();
    await repeat.click();
    await question.click();
    await page.keyboard.press('Escape');
    await answer.click();
    await email.click();

    // expect: each required field shows its error
    await expect(page.getByText('Please provide an email address.')).toBeVisible();
    await expect(page.getByText('Please provide a password.')).toBeVisible();
    await expect(page.getByText('Please repeat your password.')).toBeVisible();
    await expect(page.getByText('Please select a security question.')).toBeVisible();
    await expect(page.getByText('Please provide an answer to your security question.')).toBeVisible();

    // expect: Register stays disabled and no POST to the users API was sent
    await expect(page.getByRole('button', { name: 'Button to complete the registration' })).toBeDisabled();
    expect(posts).toHaveLength(0);
  });
});
