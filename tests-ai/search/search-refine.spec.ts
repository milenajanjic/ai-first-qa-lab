// spec: specs/01-search.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Product Search', () => {
  test('Search again from the results page and close search', async ({ page }) => {
    await page.goto('/');

    // Dismiss welcome dialog and cookie banner (as in seed)
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    const textbox = page.getByRole('textbox');

    // 1. Search 'apple', then open search again, replace the term with 'zzzzqqq' and press Enter.
    await page.getByRole('button', { name: 'Open search' }).click();
    await textbox.fill('apple');
    await textbox.press('Enter');
    await expect(page.getByText('Search Results - apple')).toBeVisible();

    await textbox.fill('zzzzqqq');
    await textbox.press('Enter');
    await expect(page.getByText('No results found')).toBeVisible();
    await expect(page.getByText('Search Results - zzzzqqq')).toBeVisible();

    // 2. Search for 'juice', then click 'Close search'.
    await textbox.fill('juice');
    await textbox.press('Enter');
    await expect(page.getByText('Search Results - juice')).toBeVisible();
    await page.getByRole('button', { name: 'Close search' }).click();
    await expect(page.getByRole('button', { name: 'Open search' })).toBeVisible();
    // Observed: after closing, the textbox and 'Close search' button stay in the DOM and Playwright
    // still reports them visible (CSS collapse), so toBeHidden is not usable. What changes is that
    // they become unreachable by keyboard (tabindex=-1).
    await expect(textbox).toHaveAttribute('tabindex', '-1');
  });
});
