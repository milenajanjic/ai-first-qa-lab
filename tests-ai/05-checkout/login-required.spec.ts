// spec: specs/05-checkout.md
// seed: tests-ai/seed.spec.ts

import { test, expect, type Page } from '@playwright/test';
import { APPLE, addToBasket, createUser, dismissBanners, loginViaUi, openBasket, registerViaUi } from './helper';

async function guestCheckout(page: Page) {
  await dismissBanners(page);
  await addToBasket(page, APPLE);
  await openBasket(page);
  await page.getByRole('button', { name: 'Checkout' }).click();
  await expect(page).toHaveURL(/#\/login\?redirectUrl=%2Fbasket/);
}

test.describe('Checkout', () => {
  test('Unauthenticated user is asked to log in at checkout and keeps basket after login', async ({ page, request }) => {
    // 1. As a guest, add Apple Juice, open the basket, click Checkout.
    await guestCheckout(page);
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Show the shopping cart' })).toContainText(/Basket\s*1$/);
    await expect(page.getByRole('link', { name: 'Not yet a customer?' })).toBeVisible();

    // 2. The registration link leads to the registration page (the account itself is created via the API;
    //    registration through the form is covered by the register-from-checkout test below).
    await page.getByRole('link', { name: 'Not yet a customer?' }).click();
    await expect(page).toHaveURL(/#\/register/);
    const { email, password } = await createUser(request);

    // 3. Log in with the new account. Where login lands is covered by the test below; here we go to the basket.
    await loginViaUi(page, email, password);
    await page.goto('/#/basket');
    const row = page.getByRole('row').filter({ hasText: APPLE });
    await expect(row).toHaveCount(1);
    await expect(row.getByRole('cell', { name: '1', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Checkout' }).click();
    await expect(page).toHaveURL(/#\/address\/select/);
  });

  // The login URL carries redirectUrl=/basket, and a successful login returns to the basket.
  // (This was previously recorded as a known failing finding; it no longer reproduces.)
  test('After login from checkout the user returns to the basket', async ({ page, request }) => {
    await guestCheckout(page);
    const { email, password } = await createUser(request);
    // Log in from the page the redirect opened (keep the redirectUrl in the URL)
    await page.locator('#email').fill(email);
    await page.locator('#password').fill(password);
    const [loginResponse] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/rest/user/login') && r.request().method() === 'POST'),
      page.locator('#loginButton').click(),
    ]);
    expect(loginResponse.status()).toBe(200);
    await expect(page).toHaveURL(/#\/basket$/);
    // Logged in as this user, and it is the basket with the item (an anonymous basket would not pass).
    await expect(page.getByRole('heading', { name: new RegExp(email) })).toBeVisible();
    const row = page.getByRole('row').filter({ hasText: APPLE });
    await expect(row).toHaveCount(1);
    await expect(row.getByRole('cell', { name: '1', exact: true })).toBeVisible();
  });

  // Finding: after registering from the checkout login redirect, redirectUrl is lost and the user lands on
  // #/search instead of the basket. Checked by hand. Expected to fail until the app is fixed.
  test('After registering from checkout the user returns to the basket', async ({ page }) => {
    test.fail(true, 'Finding: registering from checkout loses redirectUrl; after login the user lands on #/search');
    // Control: the guest is sent to login with redirectUrl=/basket (asserted in guestCheckout), badge shows 1.
    await guestCheckout(page);
    await expect(page.getByRole('button', { name: 'Show the shopping cart' })).toContainText(/Basket\s*1$/);
    await page.getByRole('link', { name: 'Not yet a customer?' }).click();
    await expect(page).toHaveURL(/#\/register/);
    // Controls: registration through the form succeeds (201, left #/register) and the login page opens.
    const { email, password } = await registerViaUi(page);
    await expect(page).toHaveURL(/#\/login/);
    // Log in from the page the app shows, without navigating to #/login ourselves.
    await page.locator('#email').fill(email);
    await page.locator('#password').fill(password);
    const [loginResponse] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/rest/user/login') && r.request().method() === 'POST'),
      page.locator('#loginButton').click(),
    ]);
    expect(loginResponse.status()).toBe(200);
    // Intended assertion, the only one expected to fail:
    await expect(page).toHaveURL(/#\/basket$/);
  });
});
