// spec: specs/01-search.md
// seed: tests-ai/seed.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Product Search', () => {
  test('Open search from the top bar', async ({ page }) => {
    // 1. Navigate to the home page and observe the top bar.
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();
    await expect(page.getByRole('button', { name: 'Open search' })).toBeVisible();

    // Closed state: the textbox is in the DOM but not reachable (tabindex=-1)
    const textbox = page.getByRole('textbox');
    await expect(textbox).toHaveAttribute('tabindex', '-1');

    // 2. Click the 'Open search' button.
    await page.getByRole('button', { name: 'Open search' }).click();
    await expect(textbox).not.toHaveAttribute('tabindex', '-1');
    await textbox.focus();
    await expect(textbox).toBeFocused();
    await textbox.fill('apple');
    await expect(textbox).toHaveValue('apple');
    await expect(page.getByRole('button', { name: 'Close search' })).toBeVisible();
  });
});
