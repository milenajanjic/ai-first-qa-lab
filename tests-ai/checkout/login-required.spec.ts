// spec: specs/05-checkout.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import { APPLE, addToBasket, createUser, dismissBanners, loginViaUi, openBasket } from './helper';

async function guestCheckout(page: import('@playwright/test').Page) {
  await dismissBanners(page);
  await addToBasket(page, APPLE);
  await openBasket(page);
  await page.getByRole('button', { name: 'Checkout' }).click();
  await expect(page).toHaveURL(/#\/login\?redirectUrl=%2Fbasket/);
}

test.describe('Checkout', () => {
  test('Unauthenticated user is asked to log in at checkout and keeps basket', async ({ page, request }) => {
    // 1. As a guest, add Apple Juice, open the basket, click Checkout.
    await guestCheckout(page);
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Show the shopping cart' })).toContainText(/\b1\b/);
    await expect(page.getByRole('link', { name: 'Not yet a customer?' })).toBeVisible();

    // 2. The registration link leads to the registration page (the account itself is created via the API).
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

  // Intended behaviour: the login URL carries redirectUrl=/basket, so a successful login should return to the basket.
  // The app ignores it and lands on #/search. Known finding, expected to fail until the app is fixed.
  test('After login from checkout the user returns to the basket', async ({ page, request }) => {
    test.fail(true, 'Finding: the app ignores redirectUrl=%2Fbasket and lands on #/search after login');
    await guestCheckout(page);
    const { email, password } = await createUser(request);
    // Log in from the page the redirect opened (keep the redirectUrl in the URL)
    await page.locator('#email').fill(email);
    await page.locator('#password').fill(password);
    await page.locator('#loginButton').click();
    await expect(page).toHaveURL(/#\/basket/);
  });
});
