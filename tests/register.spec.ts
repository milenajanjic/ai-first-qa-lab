import { test, expect } from './fixtures';
import type { Page } from '@playwright/test';

async function openRegisterPage(page: Page) {
  const questionsLoaded = page.waitForResponse(
    (response) => response.url().includes('/api/SecurityQuestions') && response.ok()
  );
  await page.goto('/#/register');
  await questionsLoaded;
}

test('new user can register', async ({ page }) => {
  const email = `test-${crypto.randomUUID()}@example.com`;
  const password = 'Apptest01!';

  await openRegisterPage(page);
  await page.getByRole('textbox', { name: 'Email address field' }).fill(email);
  await page.getByRole('textbox', { name: 'Field for the password' }).fill(password);
  await page.getByRole('textbox', { name: 'Field to confirm the password' }).fill(password);
  await page.getByRole('combobox', { name: 'Selection list for the' }).click();
  await expect(page.getByRole('listbox')).toBeVisible();
  await page.getByRole('option').first().click();
  await page.getByRole('textbox', { name: 'Field for the answer to the' }).fill('milena');
  await page.getByRole('button', { name: 'Button to complete the' }).click();

  await expect(page).toHaveURL(/#\/login/);
  await expect(page.getByText('Registration completed successfully')).toBeVisible();
});

test('registration is blocked when passwords do not match', async ({ page }) => {
  await openRegisterPage(page);
  await page.getByRole('textbox', { name: 'Email address field' }).fill(`test-${crypto.randomUUID()}@example.com`);
  await page.getByRole('textbox', { name: 'Field for the password' }).fill('Apptest01!');
  await page.getByRole('textbox', { name: 'Field to confirm the password' }).fill('Different01!');
  await page.getByRole('textbox', { name: 'Field to confirm the password' }).blur();   // leave the field

  // Fill everything else validly, so the mismatch is the ONLY problem
  await page.getByRole('combobox', { name: 'Selection list for the' }).click();
  await expect(page.getByRole('listbox')).toBeVisible();
  await page.getByRole('option').first().click();
  await page.getByRole('textbox', { name: 'Field for the answer to the' }).fill('milena');

  await expect(page.getByText('Passwords do not match')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Button to complete the' })).toBeDisabled();
});