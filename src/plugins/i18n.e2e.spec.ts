import { expect, test } from '@playwright/test';

test.describe('Languages', () => {
  test.describe('Persian', () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript(() => localStorage.setItem('locale', 'fa'));
    });

    test('Texts that are read only once are translated too', async ({ page }) => {
      await page.goto('/http-status-codes');

      await expect(page).toHaveTitle('کدهای وضعیت HTTP - IT Tools');
      await expect(page.getByRole('heading', { level: 1 })).toContainText('کدهای وضعیت HTTP');
      await expect(page.getByText('1xx پاسخ اطلاعاتی')).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('lang', 'fa');
    });

    test('Uses the Vazirmatn font of the app', async ({ page }) => {
      const font = page.waitForRequest(/vazirmatn-arabic.*\.woff2/);
      await page.goto('/crontab-generator');

      expect(new URL((await font).url()).origin).toBe(new URL(page.url()).origin);
      await expect(page.locator('body')).toHaveCSS('font-family', /^"Vazirmatn Variable"/);
    });

    test('The cron expression builder is listed after the cron expression explainer', async ({ page }) => {
      await page.goto('/crontab-generator');
      await expect(page.locator('.n-menu a[href$="/crontab-generator"]')).toBeVisible();

      const paths = await page.locator('.n-menu a').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
      expect(paths[paths.indexOf('/crontab-generator') + 1]).toBe('/cron-expression-builder');
    });

    test('The cron schedule is described in Persian', async ({ page }) => {
      await page.goto('/crontab-generator');

      await expect(page.locator('.cron-string')).toContainText('در 40 دقیقه پس از ساعت');
    });

    test('Cheat sheets are translated', async ({ page }) => {
      await page.goto('/git-memo');

      await expect(page.locator('.tool-content')).toContainText('سیستم کنترل نسخه');
    });

    test('Cheat sheets have a short name in the menu, and their full name on the page', async ({ page }) => {
      await page.goto('/git-memo');

      await expect(page.locator('.n-menu a[href$="/git-memo"]')).toHaveText('Git');
      await expect(page).toHaveTitle('راهنمای سریع Git - IT Tools');
    });
  });

  test('English does not download the Persian font', async ({ page }) => {
    const fonts: string[] = [];
    page.on('request', (request) => /vazirmatn/.test(request.url()) && fonts.push(request.url()));
    await page.goto('/http-status-codes');

    await expect(page).toHaveTitle('HTTP status codes - IT Tools');
    await expect(page.locator('body')).not.toHaveCSS('font-family', /Vazirmatn/);
    expect(fonts).toEqual([]);
  });
});
