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

  test('AI assistant drawer should match visual baseline', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard?assistant=open`);
    await expect(page).toHaveScreenshot('ai-assistant-open.png', { fullPage: true });
  });
});
