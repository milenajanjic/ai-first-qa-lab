// spec: Product Search plan
// seed: tests-ai/seed.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Product Search', () => {
  test('Partial term returns all products whose name contains it', async ({ page }) => {
    await page.goto('/');

    // Dismiss popups if visible
    const welcome = page.getByRole('button', { name: 'Close Welcome Banner' });
    if (await welcome.isVisible().catch(() => false)) {
      await welcome.click();
    }
    const cookie = page.getByRole('button', { name: 'dismiss cookie message' });
    if (await cookie.isVisible().catch(() => false)) {
      await cookie.click();
    }

    // 1. Open search, type 'apple' and press Enter.
    await page.getByRole('button', { name: 'Open search' }).click();
    const input = page.getByRole('textbox').first();
    await input.fill('apple');
    await input.press('Enter');

    await expect(page.getByText('Search Results - apple')).toBeVisible();
    await expect(page.locator('main article')).toHaveCount(3);
    await expect(page.getByRole('img', { name: 'Apple Juice (1000ml)' })).toBeVisible();
    await expect(page.getByRole('img', { name: 'Apple Pomace' })).toBeVisible();
    await expect(page.getByRole('img', { name: 'Pineapple Juice (1000ml)' })).toBeVisible();
    await expect(page.getByText('1 – 3 of 3')).toBeVisible();
    await expect(page.getByText('No results found')).toHaveCount(0);
  });
});
