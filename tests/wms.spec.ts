import { expect, test } from '@playwright/test';
import { loginAs } from './helpers/auth.ts';

test.describe('Warehouse Management System E2E', () => {
  test('unauthenticated users are redirected to /login', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByText('Login for WMS')).toBeVisible();
  });

  test('admin can log in and view the 5x5 warehouse map with A1 transfer point', async ({
    page,
  }) => {
    await loginAs(page, 'admin');

    // Verify A1 transfer point and sample storage cells render
    await expect(page.getByTestId('cell-A1')).toContainText('TRANSFER');
    await expect(page.getByTestId('cell-B1')).toBeVisible();
    await expect(page.getByTestId('cell-E5')).toBeVisible();
  });

  test('technician can load and unload a pallet on a free storage location', async ({
    page,
  }) => {
    await loginAs(page, 'technician');
    // await page.goto('/technician');

    const uniqueId = `PLT-E2E-${Date.now()}`;
    const targetCell = page.getByTestId('cell-E5');

    // Click free cell E5 to open Load Pallet modal pre-filled with E5
    await targetCell.click();
    await expect(
      page.getByText('Load Pallet (via A1 Transfer Point)')
    ).toBeVisible();

    await page.getByPlaceholder('e.g. PLT-1001').fill(uniqueId);
    await page.getByPlaceholder('e.g. 8901234567890').fill(`BC-${Date.now()}`);
    await page.getByPlaceholder('e.g. Steel Bearings').fill('E2E Test Widget');
    await page.getByRole('button', { name: /confirm load/i }).click();

    // Verify E5 becomes occupied with our pallet
    await expect(targetCell).toContainText('OCCUPIED');
    await expect(targetCell).toContainText(uniqueId);

    // Unload E5 to restore clean state
    await targetCell.click();
    await expect(page.getByText(`Location E5 — Pallet Details`)).toBeVisible();
    await page.getByRole('button', { name: /unload pallet/i }).click();
    await page.getByRole('button', { name: /yes, unload/i }).click();

    await expect(targetCell).toContainText('FREE');
  });

  test('auditor sees read-only dashboard tables', async ({
    page,
  }) => {
    await loginAs(page, 'auditor');

    // Navigate to Auditor dashboard
    await page.goto('/audit');
    await expect(page.getByText('Auditor Dashboard (Read-Only)')).toBeVisible();
    await expect(
      page.getByText('Past 7 Days — Daily Occupancy History')
    ).toBeVisible();
    await expect(
      page.getByText('Current Pallets in Warehouse')
    ).toBeVisible();

  });

  test('all roles can view DB-backed shuttle status', async ({ page }) => {
    await loginAs(page, 'auditor');
    await page.goto('/shuttle');

    await expect(page.getByText('Shuttle Status')).toBeVisible();
    await expect(page.getByText('Shuttle Identifier')).toBeVisible();
    await expect(page.getByText('Battery Level')).toBeVisible();
  });
});
