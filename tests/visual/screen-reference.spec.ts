import { test, expect } from '@playwright/test';

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:3000';

test.describe('GoodWorld Invoice AI visual reference', () => {
  test('dashboard should match visual baseline', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    await expect(page).toHaveScreenshot('dashboard.png', { fullPage: true });
  });

  test('invoices should match visual baseline', async ({ page }) => {
    await page.goto(`${BASE_URL}/invoices`);
    await expect(page).toHaveScreenshot('invoices.png', { fullPage: true });
  });

  test('orders should match visual baseline', async ({ page }) => {
    await page.goto(`${BASE_URL}/orders`);
    await expect(page).toHaveScreenshot('orders.png', { fullPage: true });
  });

  test('attendance should match visual baseline', async ({ page }) => {
    await page.goto(`${BASE_URL}/attendance`);
    await expect(page).toHaveScreenshot('attendance.png', { fullPage: true });
  });

  test('approval queue should match visual baseline', async ({ page }) => {
    await page.goto(`${BASE_URL}/approvals`);
    await expect(page).toHaveScreenshot('approvals.png', { fullPage: true });
  });

  test('API key management should match visual baseline', async ({ page }) => {
    await page.goto(`${BASE_URL}/api-keys`);
    await expect(page).toHaveScreenshot('api-keys.png', { fullPage: true });
  });

  test('webhook management should match visual baseline', async ({ page }) => {
    await page.goto(`${BASE_URL}/webhooks`);
    await expect(page).toHaveScreenshot('webhooks.png', { fullPage: true });
  });

  test('audit log viewer should match visual baseline', async ({ page }) => {
    await page.goto(`${BASE_URL}/audit-logs`);
    await expect(page).toHaveScreenshot('audit-logs.png', { fullPage: true });
  });

  test('automation dashboard should match visual baseline', async ({ page }) => {
    await page.goto(`${BASE_URL}/automation`);
    await expect(page).toHaveScreenshot('automation.png', { fullPage: true });
  });

  test('RPA run logs should match visual baseline', async ({ page }) => {
    await page.goto(`${BASE_URL}/automation/runs`);
    await expect(page).toHaveScreenshot('rpa-runs.png', { fullPage: true });
  });

  test('Yayoi export should match visual baseline', async ({ page }) => {
    await page.goto(`${BASE_URL}/accounting/yayoi`);
    await expect(page).toHaveScreenshot('yayoi-export.png', { fullPage: true });
  });

  test('AI assistant drawer should match visual baseline', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard?assistant=open`);
    await expect(page).toHaveScreenshot('ai-assistant-open.png', { fullPage: true });
  });
});
