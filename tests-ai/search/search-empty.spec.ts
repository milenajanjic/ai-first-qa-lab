// spec: specs/01-search.md
// seed: tests-ai/seed.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Product Search', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');

    // Dismiss welcome dialog and cookie banner (as in seed)
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Open search and press Enter with an empty textbox
    await page.getByRole('button', { name: 'Open search' }).click();
    await page.keyboard.press('Enter');
  });

  // Contract from the plan: the app does not error; either the full product list is shown
  // or the page stays unchanged. The story leaves empty search undefined.
  test('Edge: empty search submission does not break the page', async ({ page }) => {
    await expect(page.locator('main article').first()).toBeVisible();
    await expect(page.getByText('No results found')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Close search' })).toBeVisible();
  });

  // CHARACTERIZATION ONLY: records today's behaviour, not a requirement.
  // OPEN QUESTION for the product owner: what should an empty search do?
  // Promote to a real check once answered.
  test('Edge: empty search submission (characterization of current behaviour)', async ({ page }) => {
    await expect(page).toHaveURL(/#\/search$/);
    await expect(page.getByText('All Products')).toBeVisible();
  });
});
