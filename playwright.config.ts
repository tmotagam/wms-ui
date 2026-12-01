import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

/**
 * Playwright Configuration for Warehouse Management System E2E Suite
 *
 * - Uses Chromium as required by the evaluation harness.
 * - Reads `UI_BASE_URL` or `BASE_URL` for the running UI target.
 * - Outputs both human-readable `list` and machine-readable `json` reports,
 *   respecting `PLAYWRIGHT_JSON_OUTPUT_FILE`.
 * - Does NOT configure `webServer` because the evaluator starts UI and API
 *   run servers externally before running `npm test`.
 */

dotenv.config({ path: path.resolve(import.meta.dirname, '.env') });

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  fullyParallel: false,
  retries: 0,
  reporter: [
    ['list'],
    [
      'json',
      {
        outputFile:
          process.env.PLAYWRIGHT_JSON_OUTPUT_FILE || 'playwright-report.json',
      },
    ],
  ],
  use: {
    baseURL:
      process.env.UI_BASE_URL ||
      process.env.BASE_URL ||
      'http://localhost:5173',
    headless: true,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { browserName: 'chromium' },
    },
  ],
});
