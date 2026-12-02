import { expect, test } from '@playwright/test';

test('switch editions on the same page, compare translations and fall back to the oldest homepage', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/docs/components/social/');
  await expect(page.locator('main pre').first()).toContainText('[!SOCIAL]');
  const menu = page.locator('.td-nav-version-menu');
  await menu.getByRole('button').click();
  await expect(menu.getByRole('link')).toHaveText(Array(18).fill(/^v\d+\.\d+$/));
  await expect(menu.locator('[aria-current="page"]')).toHaveText('v1.9');
  await menu.getByRole('link', { name: 'v1.7', exact: true }).click();
  await expect(page).toHaveURL('/v1.7/docs/components/social/');
  await expect(page.locator('main pre').first()).toContainText('{{< social');
  await expect(page.getByRole('note').filter({ hasText: 'v1.7' })).toContainText('v1.9');

  await page.locator('nav .td-language-selector__trigger').click();
  await expect(page).toHaveURL('/v1.7/zh/docs/components/social/');
  await page.locator('[data-td-compare-open]').click();
  await expect(page.locator('[data-td-compare-sync]')).toBeEnabled();
  const panes = page.frames().filter(frame => frame.url().includes('oink_compare_pane=1'));
  expect(panes.map(frame => new URL(frame.url()).pathname).sort()).toEqual([
    '/v1.7/docs/components/social/', '/v1.7/zh/docs/components/social/',
  ]);
  await page.keyboard.press('Escape');
  await menu.getByRole('button').click();
  const oldest = menu.getByRole('link', { name: 'v0.1', exact: true });
  await expect(oldest).toHaveAttribute('data-td-version-home', '');
  await oldest.click();
  await expect(page).toHaveURL('/v0.1/zh/');
  await expect(page.locator('.td-landing-hero')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
});

test('search the earliest Chinese edition and open its result', async ({ page }) => {
  await page.goto('/v0.1/zh/docs/');
  const fetched = page.waitForResponse(response => response.url().includes('offline-search-index.v0.1.zh.'));
  await page.locator('[data-td-shell-search-open]:visible').first().click();
  const search = page.locator('#td-shell-search');
  await search.getByRole('combobox').fill('故障排查与已知问题');
  expect((await fetched).ok()).toBe(true);
  await search.getByRole('option', { name: /故障排查与已知问题/ }).first().click();
  await expect(page).toHaveURL(/\/v0\.1\/zh\/docs\/get-started\/troubleshooting\//);
  await expect(page.locator('main h1')).toContainText('故障排查');
  const latest = page.locator('.td-nav-version-menu a', { hasText: 'v1.9' });
  await expect(latest).toHaveAttribute('href', '/zh/');
});

test('open the long version list on a phone, then browse the bilingual directory', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/zh/docs/');
  await page.getByRole('link', { name: '按版本选择手册', exact: true }).click();
  await expect(page).toHaveURL('/zh/docs/editions/');
  const table = page.locator('main table');
  await expect(table.getByRole('row')).toHaveCount(18);
  await table.getByRole('link', { name: 'v0.4', exact: true }).click();
  await expect(page).toHaveURL('/v0.4/zh/docs/');
  const menu = page.locator('.td-shell-footline__version [data-td-version-menu]');
  const button = menu.getByRole('button');
  await button.scrollIntoViewIfNeeded();
  await button.click();
  await expect(menu.getByRole('link')).toHaveCount(18);
  await menu.getByRole('link', { name: 'v0.1', exact: true }).click();
  await expect(page).toHaveURL('/v0.1/zh/docs/');
  await expect(page.getByRole('note').filter({ hasText: 'v0.1' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('historical live examples render a chart and preserve the package-manager deep links', async ({ page }) => {
  await page.goto('/v0.1/docs/content/shortcodes/');
  const chart = page.locator('main [data-td-echarts]');
  await chart.scrollIntoViewIfNeeded();
  await expect(chart.locator('canvas')).toBeVisible();
  for (const [prefix, language] of [['', ''], ['/zh', 'zh-']]) {
    await page.goto(`/v0.4${prefix}/docs/components/code-blocks/#${language}docs-run-client-yarn`);
    const groups = page.locator(`main [data-td-tabs-group="${language}docs-package-manager"]`);
    await expect(groups).toHaveCount(2);
    for (const group of await groups.all()) {
      await expect(group.getByRole('tab', { name: 'yarn', exact: true })).toHaveAttribute('aria-selected', 'true');
    }
    await groups.first().getByRole('tab', { name: 'npm', exact: true }).click();
    await expect(groups.last().getByRole('tabpanel')).toContainText('npm run docs:dev');
  }
});

test('patch-version bookmarks retain the document, language and fragment', async ({ page, request }) => {
  for (const [old, canonical] of [
    ['/v1.3.0/docs/start/', '/v1.3/docs/start/'],
    ['/v1.3.1/zh/docs/', '/v1.3/zh/docs/'],
    ['/v1.3.2/zh/docs/start/from-scratch/index.md?source=old', '/v1.3/zh/docs/start/from-scratch/index.md?source=old'],
    ['/v0.4.2/zh/llms.txt', '/v0.4/zh/llms.txt'],
    ['/v1.5.1/skill.md', '/v1.5/skill.md'],
    ['/v1.8.0/docs/start/', '/v1.8/docs/start/'],
    ['/v1.8.0/zh/', '/v1.8/zh/'],
    ['/v1.9/zh/', '/zh/'],
    ['/v1.9/docs/start/', '/docs/start/'],
  ]) {
    const response = await request.get(old, { maxRedirects: 0 });
    expect(response.status()).toBe(301);
    expect(response.headers().location).toBe(canonical);
    expect((await request.get(canonical)).ok()).toBeTruthy();
  }
  await page.goto('/v1.4.0/zh/docs/components/markmap/?from=archive#minimal');
  await expect(page).toHaveURL('/v1.4/zh/docs/components/markmap/?from=archive#minimal');
  await expect(page.locator('#minimal')).toBeAttached();
  await expect(page.locator('.td-nav-version-menu [aria-current="page"]')).toHaveText('v1.4');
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
});
