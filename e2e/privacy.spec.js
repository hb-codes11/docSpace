import { test, expect } from '@playwright/test';

test('the production browser policy blocks requests to unlisted origins', async ({ page }) => {
  const outgoing = [];
  page.on('request', request => {
    if (request.url().startsWith('https://example.invalid/')) outgoing.push(request.url());
  });
  await page.goto('/');
  const blocked = await page.evaluate(async () => {
    const violation = new Promise(resolve => {
      document.addEventListener('securitypolicyviolation', event => {
        if (event.effectiveDirective === 'connect-src') resolve(event.blockedURI);
      });
    });
    await fetch('https://example.invalid/docspace-policy-check').catch(() => {});
    return violation;
  });
  expect(blocked).toMatch(/^https:\/\/example\.invalid/);
  expect(outgoing).toEqual([]);
});

test('the privacy audit checks both worker assets and returns to the same workspace', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Split PDF', exact: true }).click();
  await page.getByRole('link', { name: 'Privacy Audit', exact: true }).first().click();
  await expect(page.getByRole('heading', { name: 'Privacy Audit' })).toBeVisible();
  await expect(page.locator('#audit-editing')).toHaveText('Verified');
  await expect(page.locator('#audit-rendering')).toHaveText('Verified');
  await expect(page.locator('#audit-connections')).toHaveAttribute('data-state', 'pass');
  await expect(page.locator('#workspace')).toBeHidden();
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Split PDF', exact: true })).toBeVisible();
  await page.goForward();
  await expect(page.getByRole('heading', { name: 'Privacy Audit' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Privacy Audit' })).toBeVisible();
  await page.getByRole('link', { name: 'Back to tools' }).click();
  await expect(page.getByRole('button', { name: 'Choose PDFs' })).toBeVisible();
});
