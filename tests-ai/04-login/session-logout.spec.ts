// spec: specs/04-login.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

const password = 'Passw0rd!123';
const product = 'Apple Juice (1000ml)';

test.describe('Log in', () => {
  let email: string;

  test.beforeEach(async ({ page, request }) => {
    // Seed setup: dismiss welcome banner and cookie message
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // Register a unique user via API
    email = `session-${crypto.randomUUID()}@example.com`;
    const response = await request.post('/api/Users', {
      data: { email, password, passwordRepeat: password },
    });
    expect(response.status()).toBe(201);
    await page.goto('/#/login');
  });

  test('Session persists on reload', async ({ page }) => {
    // 1. Log in, reload the page
    await page.locator('#email').fill(email);
    await page.locator('#password').fill(password);
    await page.locator('#loginButton').click();
    await expect(page).toHaveURL(/#\/search/);
    await page.reload();

    // expect: User is still logged in and account menu shows the email
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await expect(page.getByRole('menuitem', { name: 'Go to user profile' })).toContainText(email);
  });

  test('Logout ends the session and the basket is anonymous again', async ({ page, context }) => {
    const accountMenuButton = page.getByRole('button', { name: 'Show/hide account menu' });
    const basketButton = page.getByRole('button', { name: 'Show the shopping cart' });
    const productRows = page.getByRole('row').filter({ hasText: product });

    await page.locator('#email').fill(email);
    await page.locator('#password').fill(password);
    await page.locator('#loginButton').click();
    await expect(page).toHaveURL(/#\/search/);

    // Add a named product while logged in and prove it is in this user's basket.
    // This is the positive control: without it, "no product row after logout" is trivially true.
    await page.getByRole('article').filter({ hasText: product }).getByLabel('Add to Basket').click();
    await expect(page.getByText(`Placed ${product} into basket.`)).toBeVisible();
    await basketButton.click();
    await expect(page.getByRole('heading', { name: `Your Basket (${email})` })).toBeVisible();
    await expect(productRows).toHaveCount(1);

    // Control for the token check below: the token is present while logged in
    const before = await context.storageState();
    expect(before.origins.flatMap((o) => o.localStorage).find((i) => i.name === 'token')).toBeDefined();

    // 2. Open account menu and click Logout
    await accountMenuButton.click();
    await page.getByRole('menuitem', { name: 'Logout' }).click();
    await accountMenuButton.click();

    // expect: Account menu no longer shows the email and shows 'Login'
    const menu = page.getByRole('menu');
    await expect(menu).toContainText('Login');
    await expect(menu).not.toContainText(email);
    await expect(page.getByRole('menuitem', { name: 'Logout' })).toHaveCount(0);

    // expect: session token is gone
    const after = await context.storageState();
    expect(after.origins.flatMap((o) => o.localStorage).find((i) => i.name === 'token')).toBeUndefined();
    // Close the account menu opened for the checks above; its backdrop blocks other clicks
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu')).toBeHidden();

    // expect: the basket is anonymous again and does not contain the product added while logged in.
    // Anonymous baskets are by design (story 02); the item is removed on logout (checked by hand).
    await basketButton.click();
    await expect(page).toHaveURL(/#\/basket/);
    await expect(page.getByRole('heading', { name: 'Your Basket (anonymous)' })).toBeVisible();
    // Let the basket contents load so the zero-row check below cannot pass before they render
    await page.waitForLoadState('networkidle');
    await expect(productRows).toHaveCount(0);
    await expect(page.getByText(email)).toHaveCount(0);
  });
});
