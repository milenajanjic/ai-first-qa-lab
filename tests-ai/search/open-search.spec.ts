// spec: specs/plan.md
// seed: tests-ai/seed.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Product Search', () => {
  test('Open search from the top bar', async ({ page }) => {
    // 1. Navigate to the home page and observe the top bar.
    await page.goto('/');
    const dismiss = page.getByRole('button', { name: 'dismiss cookie message' });
    if (await dismiss.isVisible().catch(() => false)) {
      await dismiss.click();
    }
    await expect(page.getByRole('button', { name: 'Open search' })).toBeVisible();

    // 2. Click the 'Open search' button.
    await page.getByRole('button', { name: 'Open search' }).click();
    await page.getByRole('textbox').fill('apple');
    await expect(page.getByRole('textbox')).toHaveValue('apple');
    await expect(page.getByRole('button', { name: 'Close search' })).toBeVisible();
  });
});
