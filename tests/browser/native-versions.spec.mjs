import { expect, test } from '@playwright/test';

test('old manual keeps its language, search index and comparison panes', async ({ page }) => {
  await page.goto('/v4.1/zh/');
  await expect(page).toHaveURL(/\/v4\.1\/zh\/docs\/$/);
  await page.goto('/v4.1/zh/docs/customize/config/');
  await page.locator('[data-td-compare-open]').click();
  await expect(page.locator('[data-td-compare-sync]')).toBeEnabled();
  const panes = page.frames().filter(frame => frame.url().includes('oink_compare_pane=1'));
  expect(panes.map(frame => new URL(frame.url()).pathname).sort()).toEqual([
    '/v4.1/docs/customize/config/', '/v4.1/zh/docs/customize/config/',
  ]);
  await page.keyboard.press('Escape');
  const fetched = page.waitForResponse(response => response.url().includes('offline-search-index.v4.1.zh.'));
  await page.locator('[data-td-shell-search-open]:visible').first().click();
  const panel = page.locator('#td-shell-search');
  await panel.getByRole('combobox').fill('多版本');
  expect((await fetched).ok()).toBe(true);
  await panel.getByRole('option', { name: /多版本/ }).first().click();
  await expect(page).toHaveURL(/\/v4\.1\/zh\/docs\/customize\/versions\//);
});

test('the version menu, palette and V key switch to the corresponding page', async ({ page }) => {
  await page.goto('/v4.1/docs/customize/versions/');
  const menu = page.locator('.td-nav-version-menu');
  await menu.getByRole('button').click();
  await menu.getByRole('link', { name: 'v4.2', exact: true }).click();
  await expect(page).toHaveURL('/docs/customize/versions/');
  await page.locator('[data-td-shell-search-open]:visible').first().click();
  const panel = page.locator('#td-shell-search');
  await panel.getByRole('option', { name: /Versions/ }).first().click();
  await panel.getByRole('option', { name: /v4\.1/ }).click();
  await expect(page).toHaveURL(/\/v4\.1\/docs\/customize\/versions\/$/);
  await page.waitForLoadState('load');
  await page.keyboard.press('v');
  await expect(page).toHaveURL('/docs/customize/versions/');
  const print = await page.goto('/v4.1/_print/book/');
  expect(print.status()).toBe(200);
  const chapters = page.locator('main .td-book-print-page');
  await expect(chapters.filter({ has: page.getByRole('heading', { name: /Take over the site/ }) }))
    .toContainText('Start the preview');
  await expect(chapters.filter({ has: page.getByRole('heading', { name: /Front matter patterns/ }) }))
    .toContainText('book_number');
});
