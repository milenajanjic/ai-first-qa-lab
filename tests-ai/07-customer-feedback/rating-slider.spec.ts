// spec: specs/07-customer-feedback.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('Comment and rating', () => {
  test('Change the rating with the slider', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    await page.getByRole('button', { name: 'Open Sidenav' }).click();
    await page.getByRole('link', { name: 'Go to contact us page' }).click();
    await expect(page).toHaveURL(/#\/contact/);

    // 1. Focus the slider and press ArrowRight once, then up to the end, then ArrowLeft
    const slider = page.getByRole('slider');
    await expect(slider).toHaveValue('1');
    await expect(page.getByText('1★')).toBeVisible();
    await slider.focus();

    for (const n of [2, 3, 4, 5]) {
      await page.keyboard.press('ArrowRight');
      await expect(slider).toHaveValue(String(n));
      await expect(page.getByText(`${n}★`)).toBeVisible();
    }

    // does not exceed 5
    await page.keyboard.press('ArrowRight');
    await expect(slider).toHaveValue('5');
    await expect(page.getByText('5★')).toBeVisible();

    // decreases on ArrowLeft
    await page.keyboard.press('ArrowLeft');
    await expect(slider).toHaveValue('4');
    await expect(page.getByText('4★')).toBeVisible();

    // does not go below 1
    for (const n of [3, 2, 1]) {
      await page.keyboard.press('ArrowLeft');
      await expect(slider).toHaveValue(String(n));
    }
    await page.keyboard.press('ArrowLeft');
    await expect(slider).toHaveValue('1');
    await expect(page.getByText('1★')).toBeVisible();
  });
});
