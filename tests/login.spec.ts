import { test, expect } from './fixtures';

test.describe('login', () => {
  const password = 'Apptest01!';
  let email: string;

  test.beforeEach(async ({ request }) => {
    email = `test-${crypto.randomUUID()}@example.com`;
    const response = await request.post('/api/Users', {
      data: { email, password, passwordRepeat: password },
    });
    expect(response.ok()).toBeTruthy();
  });

  test('registered user can log in', async ({ page }) => {
    await page.goto('/#/login');
    await page.getByRole('textbox', { name: 'Text field for the login email' }).fill(email);
    await page.getByRole('textbox', { name: 'Text field for the login password' }).fill(password);
    await page.getByRole('button', { name: 'Login', exact: true }).click();

    await expect(page).toHaveURL(/#\/search/);
    await page.getByRole('button', { name: 'Show/hide account menu' }).click();
    await expect(page.getByRole('menuitem', { name: 'Go to user profile' })).toContainText(email);
  });

  test('login with wrong password is rejected', async ({ page }) => {
    await page.goto('/#/login');
    await page.getByRole('textbox', { name: 'Text field for the login email' }).fill(email);
    await page.getByRole('textbox', { name: 'Text field for the login password' }).fill('WrongPassword1!');
    await page.getByRole('button', { name: 'Login', exact: true }).click();

    await expect(page.getByText('Invalid email or password.')).toBeVisible();
    await expect(page).toHaveURL(/#\/login/);
  });
});