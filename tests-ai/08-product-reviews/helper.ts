import { expect, type APIRequestContext, type Locator, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';

export const APPLE_JUICE = 'Apple Juice (1000ml)';

/** Dismisses the welcome banner and cookie message (same steps as tests-ai/seed.spec.ts). */
export async function dismissBanners(page: Page): Promise<void> {
  await page.goto('/');
  await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
  await page.getByRole('button', { name: 'dismiss cookie message' }).click();
}

/** Registers a unique user through the API (parallel-safe: the email is a UUID). */
export async function createUser(request: APIRequestContext) {
  const email = `review-${randomUUID()}@example.com`;
  const password = 'Passw0rd!123';
  const response = await request.post('/api/Users', { data: { email, password, passwordRepeat: password } });
  expect(response.status()).toBe(201);
  return { email, password };
}

export async function loginViaUi(page: Page, email: string, password: string): Promise<void> {
  await page.goto('/#/login');
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.locator('#loginButton').click();
  await expect(page).not.toHaveURL(/#\/login/);
}

/** Banners dismissed, new unique user created and logged in. */
export async function setupLoggedInUser(page: Page, request: APIRequestContext) {
  await dismissBanners(page);
  const user = await createUser(request);
  await loginViaUi(page, user.email, user.password);
  return user;
}

/** A review text that can be found unambiguously, even though all tests share the same products. */
export function uniqueReview(label = 'review'): string {
  return `Tasty ${label} ${randomUUID()}`;
}

/** Opens the details dialog of a product on the current product list and returns the dialog. */
export async function openProduct(page: Page, name: string): Promise<Locator> {
  await page
    .getByRole('button', { name: 'Click for more information about the product' })
    .filter({ hasText: name })
    .click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name })).toBeVisible();
  return dialog;
}

/** Expands the Reviews section if it is not expanded yet. */
export async function expandReviews(dialog: Locator): Promise<void> {
  const expander = dialog.getByRole('button', { name: /^Reviews/ });
  if ((await expander.getAttribute('aria-expanded')) !== 'true') {
    await expander.click();
  }
  await expect(expander).toHaveAttribute('aria-expanded', 'true');
}

/** The number in 'Reviews (N)'. */
export async function reviewCount(dialog: Locator): Promise<number> {
  const text = (await dialog.getByRole('button', { name: /^Reviews/ }).textContent()) ?? '';
  return parseInt(text.match(/\((\d+)\)/)?.[1] ?? 'NaN', 10);
}

/** Types the text, clicks Submit and waits for the server to accept it. */
export async function submitReview(page: Page, dialog: Locator, text: string): Promise<void> {
  await dialog.getByRole('textbox', { name: 'Text field to review a product' }).fill(text);
  const [response] = await Promise.all([
    page.waitForResponse((r) => r.url().includes('/rest/products/') && r.url().endsWith('/reviews') && r.request().method() === 'PUT'),
    dialog.getByRole('button', { name: 'Send the review' }).click(),
  ]);
  expect(response.status()).toBe(201);
  await expect(dialog.getByRole('listitem').filter({ hasText: text })).toBeVisible();
}

/** The list item of one review, found by its text. */
export function reviewItem(dialog: Locator, text: string): Locator {
  return dialog.getByRole('listitem').filter({ hasText: text });
}
