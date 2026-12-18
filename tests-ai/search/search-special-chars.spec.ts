// spec: Product Search plan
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

    // Dismiss the cookie banner if visible (tolerant)
    const dismiss = page.getByRole('button', { name: 'dismiss cookie message' });
    if (await dismiss.isVisible().catch(() => false)) {
      await dismiss.click();
    }
    // Dismiss welcome popup if visible (tolerant)
    const welcome = page.getByRole('button', { name: 'Close Welcome Banner' });
    if (await welcome.isVisible().catch(() => false)) {
      await welcome.click();
    }

    // Stub alert to also detect script execution that bypasses dialogs
    await page.evaluate(() => {
      (window as any).__alerts = 0;
      window.alert = () => { (window as any).__alerts++; };
    });

    const search = async (term: string) => {
      const box = page.getByRole('textbox');
      if (!(await box.isVisible().catch(() => false))) {
        await page.getByRole('button', { name: 'Open search' }).click();
      }
      await box.fill(term);
      await box.press('Enter');
      await expect(page).toHaveURL(/#\/search\?q=/);
    };

    // 1. Search for '   ' (spaces)
    await search('   ');
    await expect(page.getByText('Search Results -')).toBeVisible();
    // Observed: whitespace-only query is not filtered out, full product list is shown
    await expect(page.getByText('1 – 15 of 46')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Click for more information about the product' }).first()).toBeVisible();

    // ... then for "<script>alert(1)</script>"
    await search('<script>alert(1)</script>');
    await expect(page.getByText('No results found')).toBeVisible();
    // Observed: the term is injected as HTML (script element, no visible text); it is not executed
    await expect(page.locator('#searchValue')).toHaveText('');
    expect(await page.evaluate(() => (window as any).__alerts)).toBe(0);

    // ... then for "' OR 1=1 --"
    await search("' OR 1=1 --");
    await expect(page.getByText('No results found')).toBeVisible();
    // Term displayed as plain text; no SQL injection (no products returned)
    await expect(page.locator('#searchValue')).toHaveText("' OR 1=1 --");

    // No dialog appeared and the page did not crash
    expect(dialogs).toEqual([]);
    expect(await page.evaluate(() => (window as any).__alerts)).toBe(0);
    await expect(page.getByRole('button', { name: 'Back to homepage' })).toBeVisible();
  });
});
