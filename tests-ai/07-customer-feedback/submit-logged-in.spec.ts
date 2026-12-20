// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { randomUUID } from 'crypto';
import { test, expect } from '@playwright/test';
import { feedbackForm, fillValidForm, submitAndWait, unique } from './feedback-helpers';

test.describe('Submission', () => {
  test('Submit while logged in shows user as author', async ({ page, request }) => {
    // 1. Register a new user through the API (registration itself is covered by story 03/04),
    //    then log in through the UI. A fixed 'abc' prefix makes the masked address a literal value.
    const id = randomUUID().replace(/-/g, '').slice(0, 12);
    const email = `abc${id}@example.com`;
    const maskedEmail = `***${id}@example.com`;
    const password = 'Passw0rd!123';

    const created = await request.post('/api/Users', {
      data: { email, password, passwordRepeat: password },
    });
    expect(created.ok()).toBe(true);
    const userId = (await created.json()).data.id;
    const answered = await request.post('/api/SecurityAnswers', {
      data: { UserId: userId, SecurityQuestionId: 1, answer: 'answer' },
    });
    expect(answered.ok()).toBe(true);

    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();
    await page.goto('/#/login');
    await page.getByRole('textbox', { name: 'Text field for the login email' }).fill(email);
    await page.getByRole('textbox', { name: 'Text field for the login password' }).fill(password);
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page).toHaveURL(/#\/search/);

    await page.goto('/#/contact');
    const { author, submit, snackbar } = feedbackForm(page);

    // expect: Author shows a masked version of the user's email, still disabled
    await expect(author).toBeDisabled();
    await expect(author).toHaveValue(maskedEmail);

    // 2. Submit valid feedback
    await fillValidForm(page, unique('Logged in feedback'));
    await expect(submit).toBeEnabled();
    const response = await submitAndWait(page, submit);
    expect(response.ok()).toBe(true);

    // expect: the masked address (not the raw email) is the author in the request
    const sent = response.request().postDataJSON().comment as string;
    expect(sent).toContain(maskedEmail);
    expect(sent).not.toContain(email);

    // expect: Thank-you snackbar shown
    await expect(snackbar.filter({ hasText: 'Thank you for your feedback.' })).toBeVisible();
  });
});
