// spec: specs/01-search.md
// seed: tests-ai/seed.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Product Search', () => {
  test('Search with no matching product shows not-found message', async ({ page }) => {
    await page.goto('/');

    // Dismiss welcome dialog and cookie banner (as in seed)
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Open search, type 'zzzzqqq' and press Enter.
    await page.getByRole('button', { name: 'Open search' }).click();
    const input = page.getByRole('textbox');
    await input.fill('zzzzqqq');
    await input.press('Enter');

    await expect(page.getByText('Search Results - zzzzqqq')).toBeVisible();
    await expect(page.getByText('No results found', { exact: true })).toBeVisible();
    await expect(page.getByText("Try adjusting your search to find what you're looking for.")).toBeVisible();
    // The not-found message itself is rendered in a mat-card, so count product articles instead.
    await expect(page.locator('main article')).toHaveCount(0);
    await expect(page.getByRole('status').filter({ hasText: '0 of 0' })).toBeVisible();
  });
});
