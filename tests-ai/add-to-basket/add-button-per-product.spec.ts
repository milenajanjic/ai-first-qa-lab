// spec: specs/02-add-to-basket.md
// seed: tests-ai/seed.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Add to basket', () => {
  test('Every product card has an Add to Basket button', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    const articles = page.getByRole('article');

    // 1. On the home page, count product articles and the 'Add to Basket' buttons on page 1
    // The counts 15 and 46 depend on the seed data (stated in the plan).
    await expect(page.getByText('1 – 15 of 46')).toBeVisible();
    await expect(articles).toHaveCount(15);
    const firstCardOnPage1 = (await articles.first().innerText()).trim();
    expect(firstCardOnPage1.length).toBeGreaterThan(0); // positive control: we really captured a card
    for (const article of await articles.all()) {
      await expect(article.getByRole('button', { name: 'Add to Basket' })).toHaveCount(1);
    }

    // 2. Go to the next page and repeat
    await page.getByRole('button', { name: 'Next page' }).click();
    await expect(page.getByText('16 – 30 of 46')).toBeVisible();
    await expect(articles).toHaveCount(15);
    // Page 2 must show different products, not a stale page 1
    await expect(articles.first()).not.toHaveText(firstCardOnPage1);
    for (const article of await articles.all()) {
      await expect(article.getByRole('button', { name: 'Add to Basket' })).toHaveCount(1);
    }
  });
});