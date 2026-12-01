import { expect, type Page } from '@playwright/test';

export type DemoRole = 'admin' | 'auditor' | 'technician';

/**
 * Reads demo credentials from the evaluator-supplied `EVAL_*` environment variables.
 * Throws a clear error if credentials are not provided in the environment, ensuring
 * no hosted or hardcoded passwords are ever embedded in test source files.
 */
export function getRoleCredentials(role: DemoRole): {
  username: string;
  password: string;
} {
  const upper = role.toUpperCase();
  const username = process.env[`EVAL_${upper}_USERNAME`] || `demo_${role}`;
  const password = process.env[`EVAL_${upper}_PASSWORD`];

  if (!password) {
    throw new Error(
      `Missing EVAL_${upper}_PASSWORD environment variable. Supply demo credentials via environment variables before running Playwright tests.`
    );
  }

  return { username, password };
}

/**
 * Logs into the WMS UI via the `/login` form and waits for navigation to `/`.
 */
export async function loginAs(page: Page, role: DemoRole): Promise<void> {
  const { username, password } = getRoleCredentials(role);

  await page.goto('/login');
  await page.locator('input[autocomplete="username"]').fill(username);
  await page.locator('input[autocomplete="current-password"]').fill(password);
  await page.getByRole('button', { name: /login/i }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText('Warehouse Floor Map (5×5)')).toBeVisible();
}
