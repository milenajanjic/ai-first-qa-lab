import { expect, type Page } from '@playwright/test';

/** Unique per test and per worker, safe for parallel runs (Date.now() can collide). */
export function uniqueEmail(prefix = 'user'): string {
  return `${prefix}-${crypto.randomUUID()}@example.com`;
}

/**
 * Opens the registration page and waits until the security questions have loaded.
 * The dropdown options come from /api/SecurityQuestions after the page opens;
 * clicking the dropdown before that response arrives opens an empty list.
 */
export async function openRegisterPage(page: Page): Promise<void> {
  const questionsLoaded = page.waitForResponse(
    (response) => response.url().includes('/api/SecurityQuestions') && response.ok()
  );
  await page.goto('/#/register');
  await questionsLoaded;
}

/** Opens the security-question dropdown once and picks the first question. */
export async function selectFirstSecurityQuestion(page: Page): Promise<void> {
  await page.getByRole('combobox', { name: 'Selection list for the security question' }).click();
  await expect(page.getByRole('listbox')).toBeVisible();
  await page.getByRole('option').first().click();
}