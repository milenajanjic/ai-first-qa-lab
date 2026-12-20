import { expect, type APIRequestContext, type Page } from '@playwright/test';
import { createUser, dismissBanners, loginViaUi } from '../05-checkout/helper';

export const NEW_PASSWORD = 'New12345!';
export const NEWER_PASSWORD = 'Newer12345!';

/** Dismisses banners, creates a unique user through the API and logs in through the login form. */
export async function setupUser(page: Page, request: APIRequestContext, prefix: string) {
  await dismissBanners(page);
  const user = await createUser(request, prefix);
  await loginViaUi(page, user.email, user.password);
  return user;
}

export function changePasswordForm(page: Page) {
  return {
    current: page.getByRole('textbox', { name: 'Field to enter the current password' }),
    next: page.getByRole('textbox', { name: 'Field for the new password' }),
    repeat: page.getByRole('textbox', { name: 'Field to repeat the new password' }),
    change: page.getByRole('button', { name: 'Button to confirm the change' }),
  };
}

/** Opens the Change Password page and returns its fields. */
export async function openChangePassword(page: Page) {
  await page.goto('/#/privacy-security/change-password');
  return changePasswordForm(page);
}

/** Opens the Change Password page, fills the three fields and clicks Change. Does not assert the outcome. */
export async function changePassword(page: Page, passwords: { current: string; next: string; repeat?: string }) {
  const form = await openChangePassword(page);
  await form.current.fill(passwords.current);
  await form.next.fill(passwords.next);
  await form.repeat.fill(passwords.repeat ?? passwords.next);
  await form.change.click();
  return form;
}

export function passwordChangedMessage(page: Page) {
  return page.getByText('Your password was successfully changed.');
}

/** Opens the account menu and asserts the entries that only exist for a logged-in user. Closes the menu again. */
export async function expectLoggedIn(page: Page, email: string): Promise<void> {
  await page.getByRole('button', { name: 'Show/hide account menu' }).click();
  await expect(page.getByRole('menuitem', { name: 'Go to user profile' })).toContainText(email);
  await expect(page.getByRole('menuitem', { name: 'Logout' })).toBeVisible();
  await page.keyboard.press('Escape');
}

/**
 * Logs out through the account menu and asserts the session is gone: the menu then offers
 * "Go to login page" and no longer offers "Logout" (the Logout entry was clicked just before, so it exists
 * for a logged-in user and the locator can match).
 */
export async function logout(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Show/hide account menu' }).click();
  await page.getByRole('menuitem', { name: 'Logout' }).click();
  await page.getByRole('button', { name: 'Show/hide account menu' }).click();
  await expect(page.getByRole('menuitem', { name: 'Go to login page' })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'Logout' })).toHaveCount(0);
  await page.keyboard.press('Escape');
}

/** Submits the login form and returns without asserting the outcome (for logins that are expected to fail). */
export async function submitLogin(page: Page, email: string, password: string): Promise<void> {
  await page.goto('/#/login');
  await page.getByRole('textbox', { name: 'Text field for the login email' }).fill(email);
  await page.getByRole('textbox', { name: 'Text field for the login password' }).fill(password);
  await page.getByRole('button', { name: 'Login', exact: true }).click();
}
