// spec: specs/01-search.md
// seed: tests-ai/seed.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Product Search', () => {
  test('Direct URL search and reload persistence', async ({ page }) => {
    const expectAppleResults = async () => {
      await expect(page.locator('mat-card.mat-mdc-card')).toHaveCount(3);
      await expect(page.getByText('Apple Juice (1000ml)', { exact: true })).toBeVisible();
      await expect(page.getByText('Apple Pomace', { exact: true })).toBeVisible();
      await expect(page.getByText('Pineapple Juice (1000ml)', { exact: true })).toBeVisible();
    };

    const dismissPopups = async () => {
      const welcome = page.getByRole('button', { name: /close welcome banner/i });
      if (await welcome.isVisible({ timeout: 3000 }).catch(() => false)) {
        await welcome.click();
      }
      const cookie = page.getByRole('button', { name: /dismiss cookie message/i });
      if (await cookie.isVisible({ timeout: 1000 }).catch(() => false)) {
        await cookie.click();
      }
    };

    // 1. Navigate directly to http://localhost:3001/#/search?q=apple, then reload.
    await page.goto('http://localhost:3001/#/search?q=apple');
    await dismissPopups();
    await expectAppleResults();

    await page.reload();
    await dismissPopups();
    await expect(page).toHaveURL(/#\/search\?q=apple/);
    await expectAppleResults();
  });
});
