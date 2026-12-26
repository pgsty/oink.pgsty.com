import { expect, test } from '@playwright/test';

// The site's own versions: v1.9 at the root and the frozen v1.8 manual and
// home under /v1.8/ (content/v1.8 in the source tree).

test('switch to the archived edition on the same page and compare its translations', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/docs/customize/versions/');
  await expect(page.locator('#native-versions')).toBeAttached();
  const menu = page.locator('.td-nav-version-menu');
  await menu.getByRole('button').click();
  await expect(menu.getByRole('link')).toHaveText(['v1.9', 'v1.8']);
  await expect(menu.locator('[aria-current="page"]')).toHaveText('v1.9');
  await menu.getByRole('link', { name: 'v1.8', exact: true }).click();
  await expect(page).toHaveURL('/v1.8/docs/customize/versions/');
  await expect(page.locator('#native-versions')).toHaveCount(0);
  await expect(page.getByRole('note').filter({ hasText: 'v1.8' })).toContainText('v1.9');
  await expect(page.locator('[data-td-action="edit_page"]')).toHaveCount(0);

  await page.locator('nav .td-language-selector__trigger').click();
  await expect(page).toHaveURL('/v1.8/zh/docs/customize/versions/');
  await page.locator('[data-td-compare-open]').click();
  await expect(page.locator('[data-td-compare-sync]')).toBeEnabled();
  const panes = page.frames().filter(frame => frame.url().includes('oink_compare_pane=1'));
  expect(panes.map(frame => new URL(frame.url()).pathname).sort()).toEqual([
    '/v1.8/docs/customize/versions/', '/v1.8/zh/docs/customize/versions/',
  ]);
});

test('search the archived Chinese edition and open its result', async ({ page }) => {
  await page.goto('/v1.8/zh/docs/');
  const fetched = page.waitForResponse(response => response.url().includes('offline-search-index.v1.8.zh.'));
  await page.locator('[data-td-shell-search-open]:visible').first().click();
  const search = page.locator('#td-shell-search');
  await search.getByRole('combobox').fill('从零开始');
  expect((await fetched).ok()).toBe(true);
  await search.getByRole('option', { name: /从零开始/ }).first().click();
  await expect(page).toHaveURL(/\/v1\.8\/zh\/docs\/start\/from-scratch\//);
  await expect(page.locator('main .td-content')).toContainText('github.com/pgsty/oink@v1.8.0');
  const latest = page.locator('.td-nav-version-menu a', { hasText: 'v1.9' });
  await expect(latest).toHaveAttribute('href', '/zh/docs/start/from-scratch/');
});

test('read the release homepage, open its frozen manual and visit the current case library', async ({ page }) => {
  for (const [prefix, language] of [['', 'en-US'], ['/zh', 'zh-CN']]) {
    await page.goto(`/v1.8${prefix}/`);
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    const hero = page.locator('.td-landing-hero');
    await expect(hero).toContainText('OINK 1.8.0');
    await hero.locator(`a[href="/v1.8${prefix}/docs/start/"]`).click();
    await expect(page).toHaveURL(`/v1.8${prefix}/docs/start/`);
    await page.goto(`/v1.8${prefix}/`);
    await page.locator(`#cases a[href="${prefix}/case/"]`).first().click();
    await expect(page).toHaveURL(`${prefix}/case/`);
  }
  await page.goto('/');
  await expect(page.locator('.td-landing-hero')).not.toContainText('OINK 1.8.0');
});

test('switch editions from the footer on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/zh/docs/');
  const menu = page.locator('.td-shell-footline__version [data-td-version-menu]');
  const button = menu.getByRole('button');
  await button.scrollIntoViewIfNeeded();
  await button.click();
  await expect(menu.getByRole('link')).toHaveCount(2);
  await menu.getByRole('link', { name: 'v1.8', exact: true }).click();
  await expect(page).toHaveURL('/v1.8/zh/docs/');
  await expect(page.getByRole('note').filter({ hasText: 'v1.8' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('release-tag and current-version addresses redirect to their manuals', async ({ request }) => {
  for (const [old, target, status] of [
    ['/v1.8.0/docs/start/', '/v1.8/docs/start/', 301],
    ['/v1.8.0/zh/', '/v1.8/zh/', 301],
    ['/v1.9/zh/', '/zh/', 302],
    ['/v1.9/docs/start/', '/docs/start/', 302],
    ['/v1.9.0/docs/start/', '/docs/start/', 302],
    ['/v1.9.1/docs/start/', '/docs/start/', 302],
    ['/v1.9.2/docs/start/', '/docs/start/', 302],
    ['/v1.9.1/zh/docs/start/', '/zh/docs/start/', 302],
    ['/v1.9.2/zh/docs/start/', '/zh/docs/start/', 302],
    ['/v1.9.1/index.md', '/index.md', 302],
    ['/v1.9.2/index.md', '/index.md', 302],
    ['/v1.9.1/navigation.json', '/navigation.json', 302],
    ['/v1.9.2/navigation.json', '/navigation.json', 302],
    ['/v1.9.1/zh/llms.txt', '/zh/llms.txt', 302],
    ['/v1.9.2/zh/llms.txt', '/zh/llms.txt', 302],
  ]) {
    // Hugo applies file redirects to navigations. API requests omit this browser header.
    const response = await request.get(old, {
      maxRedirects: 0,
      headers: { 'Sec-Fetch-Mode': 'navigate' },
    });
    expect(response.status(), old).toBe(status);
    expect(response.headers().location).toBe(target);
    expect((await request.get(target)).ok()).toBeTruthy();
  }
  expect((await request.get('/v1.9/blog/', { maxRedirects: 0 })).status()).toBe(404);
});
