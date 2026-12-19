// spec: specs/plan.md
// seed: tests-ai/seed.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Add to basket', () => {
  test('Every product card has an Add to Basket button', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    const articles = page.getByRole('article');
    const addButtons = page.getByRole('button', { name: 'Add to Basket' });

    // 1. On the home page, count product articles and the 'Add to Basket' buttons on page 1
    await expect(page.getByText('1 – 15 of 46')).toBeVisible();
    await expect(articles).toHaveCount(15);
    await expect(addButtons).toHaveCount(15);
    for (const article of await articles.all()) {
      await expect(article.getByRole('button', { name: 'Add to Basket' })).toHaveCount(1);
    }

    // 2. Go to the next page and repeat
    await page.getByRole('button', { name: 'Next page' }).click();
    await expect(page.getByText('16 – 30 of 46')).toBeVisible();
    await expect(articles).toHaveCount(15);
    await expect(addButtons).toHaveCount(15);
    for (const article of await articles.all()) {
      await expect(article.getByRole('button', { name: 'Add to Basket' })).toHaveCount(1);
    }
  });
});
