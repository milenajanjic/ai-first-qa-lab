// spec: specs/01-search.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Product Search', () => {
  test('Edge: whitespace and special characters', async ({ page }) => {
    const dialogs: string[] = [];
    page.on('dialog', async (dialog) => {
      dialogs.push(dialog.message());
      await dialog.dismiss();
    });

    await page.goto('/');

    // Dismiss welcome / cookie popups if they get in the way
    const welcome = page.getByRole('button', { name: 'Close Welcome Banner' });
    if (await welcome.isVisible({ timeout: 3000 }).catch(() => false)) {
      await welcome.click();
    }
    const cookie = page.getByRole('button', { name: /dismiss cookie message/i });
    if (await cookie.isVisible({ timeout: 1000 }).catch(() => false)) {
      await cookie.click();
    }

    const search = async (term: string) => {
      const textbox = page.getByRole('textbox');
      if (!(await textbox.first().isVisible().catch(() => false))) {
        await page.getByRole('button', { name: 'Open search' }).click();
      }
      await textbox.first().fill(term);
      await textbox.first().press('Enter');
    };

    const terms = ['   ', '<script>alert(1)</script>', "' OR 1=1 --"];

    // 1. Search for '   ' (spaces), then for "<script>alert(1)</script>", then for "' OR 1=1 --".
    for (const term of terms) {
      await search(term);
      await expect(page).toHaveURL(/#\/search/);
      await page.waitForTimeout(1000);

      // Page does not crash: either product list or the 'No results found' message
      const noResults = page.getByText('No results found');
      const products = page.getByRole('button', { name: /add to basket/i });
      await expect
        .poll(async () => (await noResults.count()) + (await products.count()))
        .toBeGreaterThan(0);

      // Search term is not interpreted as HTML (no injected script element in results area)
      await expect(page.locator('app-search-result script')).toHaveCount(0);
    }

    // No script executes or dialog appears
    expect(dialogs).toEqual([]);
  });
});
