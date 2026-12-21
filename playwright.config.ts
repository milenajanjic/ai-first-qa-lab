import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '.env'), quiet: true });

export default defineConfig({
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if test.only is left in the code */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* One worker on CI */
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',

  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:3001',
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'baseline',
      testDir: './tests',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'ai',
      testDir: './tests-ai',
      use: {
        ...devices['Desktop Chrome'],
        actionTimeout: 10_000,
      },
    },
    {
      name: 'security',
      testDir: './tests-security',
    },
  ],
});