// spec: specs/plan.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Product Search', () => {
  test('Search again from the results page and close search', async ({ page }) => {
    await page.goto('/');

    // Dismiss popups tolerantly
    const cookieDismiss = page.getByRole('button', { name: 'dismiss cookie message' });
    if (await cookieDismiss.isVisible()) {
      await cookieDismiss.click();
    }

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
    await expect(textbox).toBeHidden();
  });
});
