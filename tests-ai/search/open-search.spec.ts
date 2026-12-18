// spec: specs/01-search.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Product Search', () => {
  test('Open search from the top bar', async ({ page }) => {
    // 1. Navigate to the home page and observe the top bar.
    await page.goto('/');

    const closeWelcome = page.getByRole('button', { name: 'Close Welcome Banner' });
    if (await closeWelcome.isVisible().catch(() => false)) {
      await closeWelcome.click();
    }
    const dismissCookie = page.getByRole('button', { name: /dismiss cookie message/i });
    if (await dismissCookie.isVisible().catch(() => false)) {
      await dismissCookie.click();
    }

    const openSearch = page.getByRole('button', { name: 'Open search' });
    await expect(openSearch).toBeVisible();
    await expect(page.getByRole('textbox', { name: /search/i })).toBeHidden();

    // 2. Click the 'Open search' button.
    await openSearch.click();

    const searchBox = page.getByRole('textbox', { name: /search/i });
    await expect(searchBox).toBeVisible();
    await searchBox.fill('apple');
    await expect(searchBox).toHaveValue('apple');
    await expect(page.getByRole('button', { name: 'Close search' })).toBeVisible();
  });
});
