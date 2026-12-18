// spec: specs/01-search.md
// seed: tests-ai/seed.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Product Search', () => {
  test('Edge: empty search submission', async ({ page }) => {
    await page.goto('/');

    // Dismiss welcome dialog and cookie banner (as in seed)
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Open search and press Enter with an empty textbox
    await page.getByRole('button', { name: 'Open search' }).click();
    await page.keyboard.press('Enter');

    // Observed live: the app does not error; it navigates to #/search with an empty query
    // and shows the full product list: heading "All Products", first page of 15 cards
    // (paginator "1 – 15 of 46").
    await expect(page).toHaveURL(/#\/search$/);
    await expect(page.getByText('All Products')).toBeVisible();
    await expect(page.locator('mat-card.mat-mdc-card')).toHaveCount(15);
    await expect(page.locator('.mat-mdc-paginator-range-label')).toHaveText(/1 – 15 of \d+/);
  });
});
