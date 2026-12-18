// spec: specs/01-search.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Product Search', () => {
  test('Search by full product name shows matching product', async ({ page }) => {
    await page.goto('/');

    // Dismiss welcome dialog and cookie banner (as in seed)
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Open search, type 'Apple Pomace' and press Enter.
    await page.getByRole('button', { name: 'Open search' }).click();
    const searchBox = page.getByRole('textbox');
    await searchBox.fill('Apple Pomace');
    await searchBox.press('Enter');

    // expect: URL contains #/search?q=Apple%20Pomace
    await expect(page).toHaveURL(/#\/search\?q=Apple%20Pomace/);

    // expect: Heading reads 'Search Results - Apple Pomace'
    await expect(page.getByText('Search Results - Apple Pomace')).toBeVisible();

    // expect: exactly one product is listed, and it is Apple Pomace with an Add to Basket button
    // (also covers "unrelated products are not listed")
    const cards = page.locator('main article');
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText('Apple Pomace');
    await expect(cards.first().getByRole('button', { name: 'Add to Basket' })).toBeVisible();
  });
});
