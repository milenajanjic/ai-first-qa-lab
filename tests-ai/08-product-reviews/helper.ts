import { expect, type APIRequestContext, type Locator, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';

// Test data strategy (shared app instance, parallel workers):
// - READING tests only read APPLE_JUICE (seeded admin + basil reviews, checked by author/text, never by count)
//   and APPLE_POMACE (no reviews, never written to).
// - WRITING tests only write to WRITE_PRODUCT, which no reading test opens. Counts there are relative.
// - like-review is the one exception: it likes the seeded admin review on APPLE_JUICE, so reading tests
//   must not assert like counts.
export const APPLE_JUICE = 'Apple Juice (1000ml)';
export const APPLE_POMACE = 'Apple Pomace';
export const WRITE_PRODUCT = 'Banana Juice (1000ml)';

/** Review field limit (maxlength of the text field; the counter reads n/160). */
export const MAX_REVIEW_LENGTH = 160;
export const REVIEW_FIELD_NAME = 'Text field to review a product';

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
  await page.getByRole('textbox', { name: 'Text field for the login email' }).fill(email);
  await page.getByRole('textbox', { name: 'Text field for the login password' }).fill(password);  await page.getByRole('button', { name: 'Login', exact: true }).click();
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

export function reviewField(dialog: Locator): Locator {
  return dialog.getByRole('textbox', { name: REVIEW_FIELD_NAME });
}

/** The 'Send the review' button. */
export function sendButton(dialog: Locator): Locator {
  return dialog.getByRole('button', { name: 'Send the review' });
}

/** The like button inside one review item. */
export function likeButton(item: Locator): Locator {
  return item.getByRole('button', { name: 'Rate a helpful review' });
}

/** Looks up a product id by name through the API. */
export async function getProductId(request: APIRequestContext, name: string): Promise<number> {
  const response = await request.get(`/rest/products/search?q=${encodeURIComponent(name.split(' (')[0])}`);
  expect(response.status()).toBe(200);
  const body = await response.json();
  const product = body.data.find((p: { name: string }) => p.name === name);
  expect(product, `product ${name} exists`).toBeTruthy();
  return product.id;
}

/** The stored reviews of a product, straight from the API. */
export async function getStoredReviews(
  request: APIRequestContext,
  productId: number,
): Promise<{ message: string; author: string; product: number; likesCount: number }[]> {
  const response = await request.get(`/rest/products/${productId}/reviews`);
  expect(response.status()).toBe(200);
  return (await response.json()).data;
}

/** Types the text, clicks Submit and waits for the server to accept it. */
export async function submitReview(page: Page, dialog: Locator, text: string): Promise<void> {
  await reviewField(dialog).fill(text);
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
