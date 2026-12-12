import { test, expect } from '@playwright/test';

// Playwright's default headless shell disables bfcache. Use full Chromium
// with it enabled and assert a persisted pageshow, not a network reload.
test.use({
  channel: 'chromium',
  launchOptions: {
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    ignoreDefaultArgs: ['--disable-back-forward-cache'],
  },
});

test('history counts a restored page as the latest visit and can clear a lone visit', async ({ page }) => {
  const visits = () => page.evaluate(() => JSON.parse(localStorage.getItem('td-history:/') || '[]').map(entry => entry.url));
  await page.addInitScript(() => {
    addEventListener('pageshow', event => { window.restoredVisit = event.persisted; });
  });
  await page.goto('/book/');
  await page.keyboard.press('h');
  const clear = page.locator('[data-td-history-clear]');
  await clear.click();
  await expect(clear).toBeDisabled();
  expect(await visits()).toEqual([]);
  await page.keyboard.press('Escape');
  await page.goto('/docs/components/audio/');
  await page.goto('/docs/components/video/');
  await page.evaluate(() => history.back());
  await expect(page).toHaveURL(/\/docs\/components\/audio\/$/);
  await expect.poll(() => page.evaluate(() => window.restoredVisit)).toBe(true);
  await page.goto('/docs/components/table/');
  expect((await visits()).slice(0, 3)).toEqual(['/docs/components/table/', '/docs/components/audio/', '/docs/components/video/']);
});

test('compare: bfcache return reuses the reader entry and one Back closes it', async ({ page }) => {
  await page.addInitScript(() => {
    window.compareRestoredFromCache = false;
    addEventListener('pageshow', event => {
      if (event.persisted) window.compareRestoredFromCache = true;
    });
  });
  await page.goto('/book/');
  await page.goto('/tests/compare-reader/');
  await page.locator('[data-td-compare-open]').click();
  const sync = page.locator('[data-td-compare-sync]');
  await expect(sync).toBeEnabled();
  const token = await page.evaluate(() => history.state.oinkCompareReader);
  await page.goto('/docs/');
  const length = await page.evaluate(() => history.length);
  await page.evaluate(() => history.back());
  await expect(page).toHaveURL(/\/tests\/compare-reader\/$/);
  await expect.poll(() => page.evaluate(() => window.compareRestoredFromCache)).toBe(true);
  await expect(sync).toBeEnabled();
  expect(await page.evaluate(() => history.state.oinkCompareReader)).toBe(token);
  expect(await page.evaluate(() => history.length)).toBe(length);
  // bfcache does not emit a new load event; observe the resulting UI/URL.
  await page.evaluate(() => history.back());
  await expect(page.locator('dialog[data-td-compare]')).toHaveCount(0);
  await page.evaluate(() => history.back());
  await expect(page).toHaveURL(/\/book\/$/);
});

test('a restored article honors the language dismissal made on a later page', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'languages', { get: () => ['zh-CN'] });
    addEventListener('pageshow', event => { window.restoredArticle = event.persisted; });
  });
  await page.goto('/tests/compare-reader/');
  await expect(page.locator('.td-language-suggest')).toBeVisible();
  await page.goto('/');
  await page.locator('.td-language-suggest [data-td-language-close]').click();
  await page.evaluate(() => history.back());
  await expect(page).toHaveURL(/\/tests\/compare-reader\/$/);
  await expect.poll(() => page.evaluate(() => window.restoredArticle)).toBe(true);
  await expect(page.locator('.td-language-suggest')).toHaveCount(0);
});

test('a restored announcement honors dismissal on a translation sharing its ID', async ({ page }) => {
  await page.addInitScript(() => {
    addEventListener('pageshow', event => { window.restoredArticle = event.persisted; });
  });
  const article = '/tests/ribbon-announcement/';
  await page.goto(article);
  await expect(page.locator('[data-td-announcement-close]')).toBeVisible();
  await page.goto('/zh' + article);
  await page.locator('[data-td-announcement-close]').click();
  await page.evaluate(() => history.back());
  await expect(page).toHaveURL(article);
  await expect.poll(() => page.evaluate(() => window.restoredArticle)).toBe(true);
  await expect(page.locator('.td-ribbon--announcement')).toHaveCount(0);
  await expect(page.locator('.td-ribbon--version')).toBeVisible();
});
