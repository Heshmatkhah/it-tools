import { expect, test } from '@playwright/test';

test.describe('Tool - Pdf signature checker', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pdf-signature-checker');
  });

  test('Has correct title', async ({ page }) => {
    await expect(page).toHaveTitle('PDF signature checker - IT Tools');
  });

  test('Checks the signatures of a persian document', async ({ page }) => {
    await page.locator('input[type="file"]').setInputFiles('src/tools/pdf-signature-checker/fixtures/persian.pdf');

    const signatures = page.getByTestId('signature');
    await expect(signatures).toHaveCount(2);
    await expect(signatures.first().getByTestId('status')).toContainText('The signature is valid');
    await expect(signatures.first()).toContainText('آزمایش [Stamp]');
    await expect(signatures.first()).toContainText('تأیید نهایی');
    await expect(signatures.last()).toContainText('Test Timestamp Authority');
  });

  test('Tells when there is no signature', async ({ page }) => {
    const buffer = Buffer.from('%PDF-1.7');
    await page.locator('input[type="file"]').setInputFiles({ name: 'a.pdf', mimeType: 'application/pdf', buffer });
    await expect(page.getByText('No signatures found')).toBeVisible();
  });
});
