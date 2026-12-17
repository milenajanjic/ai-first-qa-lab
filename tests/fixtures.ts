import { test as base, expect } from '@playwright/test';

export const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const { hostname } = new URL(baseURL!);
    await page.context().addCookies([
      { name: 'welcomebanner_status', value: 'dismiss', domain: hostname, path: '/' },
      { name: 'cookieconsent_status', value: 'dismiss', domain: hostname, path: '/' },
    ]);
    await use(page);
  },
});

export { expect };