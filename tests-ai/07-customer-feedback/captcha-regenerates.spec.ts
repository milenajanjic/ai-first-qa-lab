// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('CAPTCHA', () => {
  test('CAPTCHA is regenerated on each form load', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // 1. Open /#/contact, note expression; navigate away and back several times
    const readExpression = async () => {
      const code = page.locator('code').first();
      await expect(code).toHaveText(/\d/);
      return (await code.innerText()).trim();
    };

    await page.goto('/#/contact');
    const expressions = [await readExpression()];

    for (let i = 0; i < 5; i++) {
      // Hash-only page.goto() does not reload the SPA, so use a full reload to load the form anew
      await page.reload();
      await expect(page.getByRole('heading', { name: 'Customer Feedback' })).toBeVisible();
      expressions.push(await readExpression());
    }

    // expect: answer is always computable from the displayed text
    for (const expression of expressions) {
      expect(expression).toMatch(/^\d+([+\-*]\d+)+$/);
      const answer = Function(`"use strict"; return (${expression});`)();
      expect(Number.isInteger(answer)).toBe(true);
    }

    // expect: expression changes across loads (not always identical)
    expect(new Set(expressions).size).toBeGreaterThan(1);
  });
});
