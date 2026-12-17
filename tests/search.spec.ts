import { test, expect } from './fixtures';

test('search shows matching products and hides others', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open search' }).click();
  await page.getByRole('textbox').fill('banana');
  await page.getByRole('textbox').press('Enter');

  await expect(page).toHaveURL(/q=banana/);
  await expect(page.getByText('Banana Juice (1000ml)')).toBeVisible();
  await expect(page.getByText('Apple Juice (1000ml)')).not.toBeVisible();
});