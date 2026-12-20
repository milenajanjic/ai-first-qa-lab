import { expect, type APIRequestContext, type Locator, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';

/** Test data from specs/05-checkout.md. Delivery fees are in cents. */
export const ADDRESS = {
  name: 'Jane Doe',
  country: 'Serbia',
  mobile: '123456789',
  zip: '11000',
  street: '1 Main St',
  city: 'Belgrade',
  /** How the address is rendered in the address table and summary. */
  line: '1 Main St, Belgrade, , 11000',
};
export const CARD = { name: 'Jane Doe', number: '4111111111111111', month: '12', year: '2090', masked: '************1111' };
export const DELIVERY = {
  'One Day Delivery': { fee: 99, days: 1 },
  'Fast Delivery': { fee: 50, days: 3 },
  'Standard Delivery': { fee: 0, days: 5 },
} as const;
export type DeliverySpeed = keyof typeof DELIVERY;

export const APPLE = 'Apple Juice (1000ml)';
export const BANANA = 'Banana Juice (1000ml)';
/** Priced differently from Apple Juice, so a swapped price would be caught. */
export const CARROT = 'Carrot Juice (1000ml)';

/** 199 -> '1.99¤' */
export function money(cents: number): string {
  return `${(cents / 100).toFixed(2)}¤`;
}

/** Matches an amount as a whole figure, so '0.99¤' does not match inside '10.99¤'. */
export function moneyText(cents: number): RegExp {
  return new RegExp(`(^|[^\\d.])${money(cents).replace('.', '\\.')}`);
}

export async function dismissBanners(page: Page): Promise<void> {
  await page.goto('/');
  await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
  await page.getByRole('button', { name: 'dismiss cookie message' }).click();
}

/** Registers a unique user through the API (no registration form, no security-question dropdown). */
export async function createUser(request: APIRequestContext, prefix = 'checkout') {
  const email = `${prefix}-${randomUUID()}@example.com`;
  const password = 'Passw0rd!123';
  const response = await request.post('/api/Users', { data: { email, password, passwordRepeat: password } });
  expect(response.status()).toBe(201);
  return { email, password };
}

/** Logs in through the login form. Does not assume where the app lands afterwards. */
export async function loginViaUi(page: Page, email: string, password: string): Promise<void> {
  await page.goto('/#/login');
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  const [loginResponse] = await Promise.all([
    page.waitForResponse((r) => r.url().includes('/rest/user/login') && r.request().method() === 'POST'),
    page.locator('#loginButton').click(),
  ]);
  expect(loginResponse.status()).toBe(200);
  await expect(page).not.toHaveURL(/#\/login/);
}

/**
 * Registers a unique user through the registration form (for the one test where the form is the thing under
 * test; all other tests use createUser). Must be called on #/register. Waits for the security-question options
 * (they load after the page opens) and for the registration response.
 */
export async function registerViaUi(page: Page, prefix = 'checkout') {
  const email = `${prefix}-${randomUUID()}@example.com`;
  const password = 'Passw0rd!123';
  await page.getByRole('textbox', { name: 'Email address field' }).fill(email);
  await page.getByRole('textbox', { name: 'Field for the password' }).fill(password);
  await page.getByRole('textbox', { name: 'Field to confirm the password' }).fill(password);
  await expect(async () => {
    await page.getByRole('combobox', { name: 'Selection list for the security question' }).click();
    await expect(page.getByRole('option').first()).toBeVisible({ timeout: 2000 });
  }).toPass();
  await page.getByRole('option').first().click();
  await page.getByRole('textbox', { name: 'Field for the answer to the security question' }).fill('Anna');
  const [registerResponse] = await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/Users') && r.request().method() === 'POST'),
    page.getByRole('button', { name: 'Button to complete the registration' }).click(),
  ]);
  expect(registerResponse.status()).toBe(201);
  await expect(page).not.toHaveURL(/#\/register/);
  return { email, password };
}

/** Dismisses banners, creates a user via the API and logs in. */
export async function setupLoggedInUser(page: Page, request: APIRequestContext) {
  await dismissBanners(page);
  const user = await createUser(request);
  await loginViaUi(page, user.email, user.password);
  return user;
}

/**
 * Opens a search for the product and returns its card. Search, because the shop page shows 12 products per
 * page, so most products are not on page 1. Exact name, because the search also returns products whose name
 * contains it ('Apple Juice (1000ml)' also finds 'Pineapple Juice (1000ml)').
 */
async function productCard(page: Page, product: string): Promise<Locator> {
  await page.goto(`/#/search?q=${encodeURIComponent(product)}`);
  return page.getByRole('article').filter({ has: page.getByText(product, { exact: true }) });
}

/** Price shown on the product card, in cents. Read from the page so the tests do not hard-code prices. */
export async function productPriceCents(page: Page, product: string): Promise<number> {
  const card = await productCard(page, product);
  const text = (await card.textContent()) ?? '';
  const match = text.match(/(\d+\.\d{2})¤/);
  expect(match, `price of ${product} on its product card`).not.toBeNull();
  return Math.round(parseFloat(match![1]) * 100);
}

/** Number shown on the basket badge. */
async function basketCount(page: Page): Promise<number> {
  const text = (await page.getByRole('button', { name: 'Show the shopping cart' }).textContent()) ?? '';
  return parseInt(text.match(/\d+/)?.[0] ?? '0', 10);
}

/**
 * Clicks 'Add to Basket' and waits until the basket badge has gone up by one (not on the toast, which is
 * timing-based). The badge is used instead of the API response because a guest's add does not produce a
 * BasketItems response that can be waited for.
 */
export async function addToBasket(page: Page, product: string): Promise<void> {
  const card = await productCard(page, product);
  await expect(card.getByRole('button', { name: 'Add to Basket' })).toBeVisible();
  // The badge must have rendered a number before it is read, otherwise 'before' can be stale.
  await expect(page.getByRole('button', { name: 'Show the shopping cart' })).toContainText(/\d/);
  const before = await basketCount(page);
  await card.getByRole('button', { name: 'Add to Basket' }).click();
  await expect.poll(() => basketCount(page)).toBe(before + 1);
}

export async function openBasket(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Show the shopping cart' }).click();
  await expect(page).toHaveURL(/#\/basket/);
}

/**
 * The Pay button on the payment page shows exactly this amount. Exact match, so 'Pay NaN¤' and
 * 'Pay 1.99¤' vs 'Pay 11.99¤' cannot both pass.
 */
export async function expectPayButton(page: Page, cents: number): Promise<void> {
  const amount = money(cents).replace(/[.¤]/g, (c) => `\\${c}`);
  await expect(page.getByRole('button', { name: /^Pay / })).toHaveAccessibleName(new RegExp(`^Pay ${amount}$`));
}

/** Basket -> Checkout -> address selection page. */
export async function startCheckout(page: Page): Promise<void> {
  await openBasket(page);
  await page.getByRole('button', { name: 'Checkout' }).click();
  await expect(page).toHaveURL(/#\/address\/select/);
}

export async function fillAddressForm(page: Page): Promise<void> {
  await page.getByRole('textbox', { name: 'Name' }).fill(ADDRESS.name);
  await page.getByRole('textbox', { name: 'Country' }).fill(ADDRESS.country);
  await page.getByRole('spinbutton', { name: 'Mobile Number' }).fill(ADDRESS.mobile);
  await page.getByRole('textbox', { name: 'ZIP Code' }).fill(ADDRESS.zip);
  await page.getByRole('textbox', { name: 'Address' }).fill(ADDRESS.street);
  await page.getByRole('textbox', { name: 'City' }).fill(ADDRESS.city);
}

/** On #/address/select: add a new address, select it and continue to delivery. */
export async function addAddressAndContinue(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Add New Address' }).click();
  await fillAddressForm(page);
  await page.getByRole('button', { name: 'Submit' }).click();
  await selectAddressAndContinue(page);
}

/** On #/address/select: select the saved address and continue. Works for a fresh or an already saved address. */
export async function selectAddressAndContinue(page: Page): Promise<void> {
  await page.getByRole('row').filter({ hasText: ADDRESS.name }).getByRole('radio').click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).toHaveURL(/#\/delivery-method/);
}

/** On #/delivery-method: pick a speed (clicking an already selected radio keeps it selected) and continue. */
export async function chooseDeliveryAndContinue(page: Page, speed: DeliverySpeed): Promise<void> {
  await page.getByRole('row', { name: new RegExp(speed) }).getByRole('radio').click();
  await page.getByRole('button', { name: 'Proceed to delivery method selection' }).click();
  await expect(page).toHaveURL(/#\/payment\/shop/);
}

export async function fillCardForm(page: Page): Promise<void> {
  await page.getByRole('textbox', { name: 'Name' }).fill(CARD.name);
  await page.getByRole('spinbutton', { name: 'Card Number' }).fill(CARD.number);
  await page.getByLabel('Expiry Month').selectOption(CARD.month);
  await page.getByLabel('Expiry Year').selectOption(CARD.year);
}

/** On #/payment/shop: add a new card, select it and continue to the order summary. */
export async function addCardAndContinue(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Add new card Add a credit or' }).click();
  await fillCardForm(page);
  await page.getByRole('button', { name: 'Submit' }).click();
  await selectCardAndContinue(page);
}

/** On #/payment/shop: select the saved card and continue. */
export async function selectCardAndContinue(page: Page): Promise<void> {
  await page.getByRole('row').filter({ hasText: CARD.masked }).getByRole('radio').click();
  await page.getByRole('button', { name: 'Proceed to review' }).click();
  await expect(page).toHaveURL(/#\/order-summary/);
}

/** On #/order-summary: place the order. Returns the order id from the completion URL. */
export async function placeOrder(page: Page): Promise<string> {
  await page.getByRole('button', { name: 'Complete your purchase' }).click();
  await expect(page).toHaveURL(/#\/order-completion\/[\w-]+/);
  return page.url().split('/order-completion/')[1];
}

/** Whole wizard for tests that are about something else: basket -> ... -> order summary. */
export async function goToOrderSummary(page: Page, speed: DeliverySpeed = 'Fast Delivery'): Promise<void> {
  await startCheckout(page);
  await addAddressAndContinue(page);
  await chooseDeliveryAndContinue(page, speed);
  await addCardAndContinue(page);
}

export interface ApiOrder {
  orderId: string;
  totalPrice: number;
  products: { name: string; quantity: number }[];
}

/** Server-side view of the user's orders. */
export async function fetchOrders(page: Page, request: APIRequestContext): Promise<ApiOrder[]> {
  const token = await page.evaluate(() => localStorage.getItem('token'));
  expect(token, 'session token in localStorage').toBeTruthy();
  const response = await request.get('/rest/order-history', { headers: { Authorization: `Bearer ${token}` } });
  expect(response.status()).toBe(200);
  return (await response.json()).data as ApiOrder[];
}