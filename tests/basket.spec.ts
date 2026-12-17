import { test, expect } from './fixtures';

test('visitor can add a product to the basket', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open search' }).click();
  await page.getByRole('textbox').fill('banana');
  await page.getByRole('textbox').press('Enter');
  await page.getByRole('button', { name: 'Add to Basket' }).click();

  await page.getByRole('button', { name: 'Show the shopping cart' }).click();
  await expect(page).toHaveURL(/#\/basket/);
  await expect(page.getByRole('row', { name: /Banana Juice/ })).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Checkout' })).toBeEnabled();
});