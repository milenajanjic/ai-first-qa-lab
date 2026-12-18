// spec: specs/01-search.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Product Search', () => {
  test('Partial term returns all products whose name contains it', async ({ page }) => {
    await page.goto('/');

    // Dismiss welcome / cookie popups if they get in the way
    const dismiss = page.getByRole('button', { name: /dismiss|close welcome banner/i });
    if (await dismiss.first().isVisible().catch(() => false)) {
      await dismiss.first().click();
    }
    const cookie = page.getByRole('button', { name: /me want it|got it|accept/i });
    if (await cookie.first().isVisible().catch(() => false)) {
      await cookie.first().click();
    }

    // 1. Open search, type 'apple' and press Enter.
    await page.getByRole('button', { name: 'Open search' }).click();
    const searchBox = page.getByRole('textbox', { name: /search/i });
    await searchBox.fill('apple');
    await searchBox.press('Enter');

    await expect(page).toHaveURL(/#\/search\?q=apple/);
    await expect(page.getByText('Search Results - apple')).toBeVisible();

    await expect(page.getByText('Apple Juice (1000ml)', { exact: true })).toBeVisible();
    await expect(page.getByText('Apple Pomace', { exact: true })).toBeVisible();
    await expect(page.getByText('Pineapple Juice (1000ml)', { exact: true })).toBeVisible();
    await expect(page.locator('mat-card.mat-mdc-card')).toHaveCount(3);

    await expect(page.getByText(/1\s*–\s*3 of 3/)).toBeVisible();
    await expect(page.getByText('No results found')).toHaveCount(0);
  });
});
