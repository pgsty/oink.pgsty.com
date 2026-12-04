import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { createServer } from 'node:http';

const article = '/tests/compare-reader/';
const key = 'td-language-suggest';
const notice = '.td-language-suggest';

test.use({ locale: 'zh-CN' });

test('the reader can close before the external scripts load, then explicitly reselect a dismissed language', async ({ page }) => {
  let resume;
  const blocked = new Promise(resolve => { resume = resolve; });
  await page.route(/\/js\/actions(?:\.min\.[a-f0-9]+)?\.js(?:\?|$)/, async route => {
    await blocked;
    await route.continue();
  });
  try {
    await page.goto(article, { waitUntil: 'commit' });
    const bar = page.locator(notice);
    await expect(bar).toHaveAttribute('lang', 'zh-CN');
    await expect(bar.getByRole('link')).toHaveAttribute('href', '/zh' + article);
    expect(await page.evaluate(k => Object.keys(localStorage).filter(x => x.startsWith(k)), key)).toEqual([]);
    await bar.getByRole('button', { name: '关闭语言建议' }).press('Enter');
    await expect(bar).toHaveCount(0);
    await expect(page.locator('#td-main-content')).toBeFocused();
  } finally { resume(); }
  await page.reload();
  await expect(page.locator(notice)).toHaveCount(0);
  const menu = page.locator('.td-site-header .td-language-selector');
  await menu.locator('.td-language-selector__trigger').focus();
  await menu.locator('.td-language-selector__item[hreflang="zh-CN"]').click();
  await expect(page).toHaveURL(/\/zh\/tests\/compare-reader\/$/);
  await expect(page.locator(notice)).toHaveCount(0);
  await page.goto(article);
  await expect(page.locator(notice)).toBeVisible();
  await menu.locator('.td-language-selector__trigger').focus();
  await menu.locator('button[aria-current="page"]').press('Enter');
  await expect(page.locator(notice)).toHaveCount(0);
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).lang, key)).toBe('en-us');
  await page.keyboard.press('Escape');
  await page.locator('#td-main-content').focus();
  await page.keyboard.press('x');
  await expect(page).toHaveURL(/\/zh\/tests\/compare-reader\/$/);
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).lang, key)).toBe('zh-cn');
});

test('the article first lays out below the notice even when the header paints in an earlier HTML chunk', async ({ page, request, baseURL }) => {
  const html = await (await request.get(article)).text();
  const start = html.indexOf('<template data-td-language-suggest=');
  expect(start).toBeGreaterThan(0);
  const end = html.indexOf('</script>', start) + '</script>'.length;
  let releaseSlot, releaseArticle, releaseFonts;
  const slot = new Promise(r => { releaseSlot = r; });
  const body = new Promise(r => { releaseArticle = r; });
  const fonts = new Promise(r => { releaseFonts = r; });
  const server = createServer(async (_req, res) => {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.write(html.slice(0, start));
    await slot;
    res.write(html.slice(start, end));
    await body;
    res.end(html.slice(end));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = 'http://127.0.0.1:' + server.address().port + article;
  try {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.route('**/*', async route => {
      if (route.request().url() === url) return route.continue();
      const resource = new URL(route.request().url());
      if (resource.origin !== new URL(url).origin) return route.abort();
      if (route.request().resourceType() === 'font') await fonts;
      return route.fulfill({ response: await request.get(new URL(resource.pathname + resource.search, baseURL).href) });
    });
    await page.goto(url, { waitUntil: 'commit' });
    await expect(page.locator('.td-site-header')).toBeVisible();
    await expect.poll(() => page.evaluate(() => performance.getEntriesByName('first-contentful-paint').length)).toBeGreaterThan(0);
    await expect(page.locator(notice)).toHaveCount(0);
    releaseSlot();
    const bar = page.locator(notice);
    await expect(bar).toBeVisible();
    await expect(page.locator('article h1')).toHaveCount(0);
    const height = await bar.evaluate(el => el.getBoundingClientRect().height);
    releaseArticle();
    await expect(page.locator('article h1').first()).toBeVisible();
    releaseFonts();
    await page.evaluate(() => document.fonts.ready);
    expect(await bar.evaluate(el => el.getBoundingClientRect().height)).toBe(height);
    expect(await page.locator('article h1').first().evaluate(el => el.getBoundingClientRect().top >=
      document.querySelector('.td-language-suggest').getBoundingClientRect().bottom)).toBe(true);
    await page.emulateMedia({ media: 'print' });
    await expect(bar).toBeHidden();
  } finally {
    releaseSlot(); releaseArticle(); releaseFonts();
    server.closeAllConnections();
    await new Promise(r => server.close(r));
  }
});

test('the suggestion adds no requests or cookies and its link records the chosen language', async ({ browser, baseURL }) => {
  const resources = [];
  for (const locale of ['en-US', 'zh-CN']) {
    const context = await browser.newContext({ locale, baseURL });
    try {
      const page = await context.newPage();
      const urls = new Set();
      page.on('request', request => urls.add(request.url()));
      await page.goto(article);
      await page.evaluate(() => document.fonts.ready);
      const bar = page.locator(notice);
      await expect(bar).toHaveCount(locale === 'zh-CN' ? 1 : 0);
      expect(await context.cookies()).toEqual([]);
      resources.push([...urls].sort());
      if (locale === 'zh-CN') {
        await bar.getByRole('link').click();
        await expect(page).toHaveURL(/\/zh\/tests\/compare-reader\/$/);
        expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).lang, key)).toBe('zh-cn');
        await expect(bar).toHaveCount(0);
        await page.goBack();
        await expect(bar).toBeVisible();
      }
    } finally { await context.close(); }
  }
  expect(resources[1]).toEqual(resources[0]);
});

test('reads and writes can fail independently', async ({ browser, baseURL }) => {
  for (const method of ['getItem', 'setItem']) {
    const context = await browser.newContext({ locale: 'zh-CN', baseURL });
    try {
      await context.addInitScript(({ key, method }) => {
        const original = Storage.prototype[method];
        Storage.prototype[method] = function (name, ...args) {
          if (name.startsWith(key)) throw new DOMException('Storage unavailable', 'QuotaExceededError');
          return original.call(this, name, ...args);
        };
      }, { key, method });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(article);
      const bar = page.locator(notice);
      if (method === 'setItem') await bar.getByRole('button').click();
      await expect(bar).toHaveCount(0);
      expect(errors).toEqual([]);
    } finally { await context.close(); }
  }
});

test('a notice is accessible and other open tabs respect its dismissal', async ({ page, context }) => {
  await page.goto(article);
  const bar = page.locator(notice);
  await expect(bar).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).include(notice).analyze();
  expect(violations.map(v => v.id)).toEqual([]);
  const second = await context.newPage();
  await second.goto('/docs/');
  await second.locator(notice).getByRole('button').click();
  await expect(bar).toHaveCount(0);
});
