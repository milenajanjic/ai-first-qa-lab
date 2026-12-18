// spec: specs/01-search.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Product Search', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');

    // Dismiss welcome dialog and cookie banner (as in seed)
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();
  });

  test('Search again from the results page', async ({ page }) => {
    const textbox = page.getByRole('textbox');

    // 1. Search 'apple', then open search again, replace the term with 'zzzzqqq' and press Enter.
    await page.getByRole('button', { name: 'Open search' }).click();
    await textbox.fill('apple');
    await textbox.press('Enter');
    await expect(page.getByText('Search Results - apple')).toBeVisible();

    // Search must still be open on the results page before we reuse it
    await expect(page.getByRole('button', { name: 'Close search' })).toBeVisible();
    await textbox.fill('zzzzqqq');
    await textbox.press('Enter');
    await expect(page.getByText('No results found')).toBeVisible();
    await expect(page.getByText('Search Results - zzzzqqq')).toBeVisible();
  });

  test('Close search after searching', async ({ page }) => {
    const textbox = page.getByRole('textbox');

    // 2. Search for 'juice', then click 'Close search'.
    await page.getByRole('button', { name: 'Open search' }).click();
    await textbox.fill('juice');
    await textbox.press('Enter');
    await expect(page.getByText('Search Results - juice')).toBeVisible();

    // While search is open, the textbox is in view.
    await expect(textbox).toBeInViewport();

    await page.getByRole('button', { name: 'Close search' }).click();

    // Intended behaviour (plan): the textbox collapses and only the magnifier remains.
    // If this fails, treat it as a possible product bug, not a test problem.
    await expect(page.getByRole('button', { name: 'Open search' })).toBeVisible();
    // The textbox stays in the DOM but is clipped out of view (Playwright counts it as visible).
    await expect(textbox).not.toBeInViewport();
  });
});
