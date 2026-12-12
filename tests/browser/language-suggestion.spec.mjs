import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';

const article = '/tests/compare-reader/';
const announcementPage = '/tests/ribbon-announcement/';
const archivedPage = '/v1.8/docs/start/';
const key = 'td-language-suggest';
const notice = '.td-language-suggest';
const PRESETS = ['paper', 'slate', 'github', 'ink', 'news', 'terminal'];

test.use({ locale: 'zh-CN' });

for (const [locale, path, name, action, message] of [
  ['en-US', '/zh/', 'English', 'Read in English', 'Also available in English.'],
  ['zh-CN', '/', '简体中文', '阅读简体中文版', '本页也有简体中文版。'],
]) {
  test.describe(`suggestion in ${locale}`, () => {
    test.use({ locale, viewport: { width: 320, height: 640 }, hasTouch: true });
    test('links the native name once and fits on one line', async ({ page }) => {
      await page.goto(path);
      const bar = page.locator(notice);
      const body = bar.locator('.td-ribbon__body');
      const link = bar.getByRole('link');
      await expect(link).toHaveText(name);
      await expect(link).toHaveAccessibleName(action);
      await expect(link).toHaveAttribute('hreflang', locale);
      await expect(link).toHaveAttribute('href', path === '/' ? '/zh/' : '/');
      expect(await body.innerText()).toBe(message);
      // The visible sentence must not introduce a second spoken prompt.
      expect(await body.ariaSnapshot()).toBe(await link.ariaSnapshot());
      expect(await body.evaluate(el => el.offsetHeight <= Math.ceil(parseFloat(getComputedStyle(el).lineHeight)))).toBe(true);
    });
  });
}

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

test('the top ribbon lays out above the navbar before the header and article parse, with zero height shift on font load', async ({ page, request, baseURL }) => {
  const html = await (await request.get(article)).text();
  const start = html.indexOf('<template data-td-language-suggest=');
  expect(start).toBeGreaterThan(0);
  const headerStart = html.indexOf('<header class="td-site-header');
  expect(headerStart).toBeGreaterThan(start);
  const end = html.indexOf('</script>', start) + '</script>'.length;
  let releaseSlot, releaseRest, releaseFonts;
  const slot = new Promise(r => { releaseSlot = r; });
  const rest = new Promise(r => { releaseRest = r; });
  const fonts = new Promise(r => { releaseFonts = r; });
  const server = createServer(async (_req, res) => {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.write(html.slice(0, start));
    await slot;
    res.write(html.slice(start, end));
    await rest;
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
    await expect(page.locator(notice)).toHaveCount(0);
    releaseSlot();
    const bar = page.locator(notice);
    await expect(bar).toBeVisible();
    await expect(page.locator('.td-site-header')).toHaveCount(0);
    const height = await bar.evaluate(el => el.getBoundingClientRect().height);
    releaseRest();
    await expect(page.locator('.td-site-header')).toBeVisible();
    await expect(page.locator('article h1').first()).toBeVisible();
    releaseFonts();
    await page.evaluate(() => document.fonts.ready);
    expect(await bar.evaluate(el => el.getBoundingClientRect().height)).toBe(height);
    expect(await page.evaluate(() => {
      const r = document.querySelector('.td-language-suggest').getBoundingClientRect();
      const h = document.querySelector('.td-site-header').getBoundingClientRect();
      return r.bottom <= h.top + 1;
    })).toBe(true);
    await page.emulateMedia({ media: 'print' });
    await expect(bar).toBeHidden();
  } finally {
    releaseSlot(); releaseRest(); releaseFonts();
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

test('home mode suggests only on the homepage, syncs across tabs, and still records interior navbar choices', async ({ page, context }) => {
  await page.goto('/');
  const homeBar = page.locator(notice);
  await expect(homeBar).toBeVisible();
  expect(await page.evaluate(() => {
    const r = document.querySelector('.td-language-suggest').getBoundingClientRect();
    const h = document.querySelector('.td-site-header').getBoundingClientRect();
    return r.bottom <= h.top + 1;
  })).toBe(true);

  await page.goto('/docs/');
  await expect(page.locator(notice)).toHaveCount(0);

  // Choosing English on an interior docs page records preference and silences the homepage ribbon.
  const menu = page.locator('.td-site-header .td-language-selector');
  await menu.locator('.td-language-selector__trigger').focus();
  await menu.locator('button[aria-current="page"]').press('Enter');
  expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).lang, key)).toBe('en-us');
  await page.goto('/');
  await expect(page.locator(notice)).toHaveCount(0);

  // Clear choice and verify cross-tab dismissal between article and homepage.
  await page.evaluate(k => localStorage.removeItem(k), key);
  await page.goto(article);
  const bar = page.locator(notice);
  await expect(bar).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).include(notice).analyze();
  expect(violations.map(v => v.id)).toEqual([]);
  const second = await context.newPage();
  await second.goto('/');
  await second.locator(notice).getByRole('button').click();
  await expect(bar).toHaveCount(0);
});

test('archived version ribbon clears the desktop sidebar, stays absent on latest, and passes a11y across all 6 presets', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/docs/start/');
  await expect(page.locator('.td-ribbon--version')).toHaveCount(0);

  await page.goto(archivedPage);
  const ribbon = page.locator('.td-ribbon--version.td-ribbon--archived');
  await expect(ribbon).toBeVisible();
  await expect(ribbon).toHaveAccessibleName('Version');
  await expect(ribbon.getByRole('note')).toBeVisible();
  await expect(ribbon.getByRole('link')).toHaveAttribute('href', '/docs/start/');

  const { violations: regionViolations } = await new AxeBuilder({ page }).withRules(['region']).analyze();
  const uncovered = regionViolations.flatMap(v => v.nodes).map(node => node.target.join(' '));
  for (const selector of uncovered) {
    expect(await page.locator(selector).evaluateAll(nodes => nodes.some(n => n.closest('.td-ribbons')))).toBe(false);
  }

  // Ribbon sits above the navbar and centers its body to the right of the fixed desktop sidebar.
  const geom = await page.evaluate(() => {
    const bar = document.querySelector('.td-ribbon--version').getBoundingClientRect();
    const body = document.querySelector('.td-ribbon--version .td-ribbon__body').getBoundingClientRect();
    const header = document.querySelector('.td-site-header').getBoundingClientRect();
    const sidebar = document.querySelector('.td-shell-sidebar__panel').getBoundingClientRect();
    return { barBottom: bar.bottom, headerTop: header.top, bodyLeft: body.left, sidebarRight: sidebar.right };
  });
  expect(geom.barBottom).toBeLessThanOrEqual(geom.headerTop + 1);
  expect(geom.bodyLeft).toBeGreaterThanOrEqual(geom.sidebarRight - 1);

  await page.goto(announcementPage);
  await expect(page.locator('.td-ribbons > aside')).toHaveCount(3);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const preset of PRESETS) {
    for (const theme of ['light', 'dark']) {
      await page.evaluate(([p, t]) => {
        document.documentElement.setAttribute('data-td-preset', p);
        document.documentElement.setAttribute('data-bs-theme', t);
      }, [preset, theme]);
      const { violations } = await new AxeBuilder({ page }).include('.td-ribbons').analyze();
      expect(violations.map(v => v.id), `${preset} ${theme}`).toEqual([]);
    }
  }
});

test('announcement ribbon renders inline Markdown, persists dismissal, syncs across tabs, and hides on print', async ({ page, context }) => {
  await page.goto(announcementPage);
  const ribbon = page.locator('.td-ribbon--announcement.td-ribbon--tone-accent');
  await expect(ribbon).toBeVisible();
  await expect(ribbon.getByRole('link')).toHaveAttribute('href', '/docs/start/');

  const { violations } = await new AxeBuilder({ page }).include('.td-ribbon--announcement').analyze();
  expect(violations.map(v => v.id)).toEqual([]);

  // Print hides the announcement ribbon.
  await page.emulateMedia({ media: 'print' });
  await expect(ribbon).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  await expect(ribbon).toBeVisible();

  // Cross-tab dismissal via keyboard focuses main and removes the ribbon in another open tab.
  const second = await context.newPage();
  await second.goto(announcementPage);
  await expect(second.locator('.td-ribbon--announcement')).toBeVisible();

  await ribbon.locator('[data-td-announcement-close]').press('Enter');
  await expect(ribbon).toHaveCount(0);
  await expect(page.locator('#td-main-content')).toBeFocused();
  await expect(second.locator('.td-ribbon--announcement')).toHaveCount(0);

  // Reload stays dismissed synchronously.
  await page.reload();
  await expect(page.locator('.td-ribbon--announcement')).toHaveCount(0);
});

test('390px Landing drawer tracks both dismissals in another tab while open', async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const path = '/tests/ribbon-landing/';
  await page.goto(path);
  await page.locator('[data-td-landing-menu-toggle]').click();
  const drawer = page.locator('[data-td-landing-menu]');
  const second = await context.newPage();
  await second.goto(path);
  const aligned = async () => {
    await expect(drawer).toBeVisible();
    await expect.poll(() => drawer.evaluate(el =>
      Math.abs(el.getBoundingClientRect().top - document.querySelector('.td-site-header').getBoundingClientRect().bottom)
    )).toBeLessThanOrEqual(1);
  };
  await aligned();
  for (const ribbon of [notice, '.td-ribbon--announcement']) {
    await expect(page.locator(ribbon)).toBeVisible();
    await second.locator(ribbon).getByRole('button').click();
    await expect(page.locator(ribbon)).toHaveCount(0);
    await aligned();
  }
});

// Pause a real HTML response at a parser boundary. Requests for styles and
// scripts still go to the local fixture server.
async function withPausedPage({ page, request, baseURL }, boundary, inspect) {
  const html = await (await request.get(announcementPage)).text();
  const cut = boundary(html);
  expect(cut).toBeGreaterThan(html.indexOf('<body'));
  let release;
  const remaining = new Promise(resolve => { release = resolve; });
  const server = createServer(async (_req, res) => {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.write(html.slice(0, cut));
    await remaining;
    res.end(html.slice(cut));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = 'http://127.0.0.1:' + server.address().port + announcementPage;
  try {
    await page.route('**/*', async route => {
      const asset = new URL(route.request().url());
      if (asset.href === url) return route.continue();
      if (asset.origin !== new URL(url).origin) return route.abort();
      return route.fulfill({ response: await request.get(new URL(asset.pathname + asset.search, baseURL).href) });
    });
    await page.goto(url, { waitUntil: 'commit' });
    await inspect(release);
  } finally {
    release();
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
    // Fonts can still be loading when the parser assertions finish. Let the
    // asset handlers finish before Playwright disposes the request fixture.
    await page.unrouteAll({ behavior: 'wait' });
  }
}

for (const close of ['[data-td-announcement-close]', '[data-td-language-close]']) {
  for (const moveFocus of [false, true]) {
    test('early keyboard dismissal ' + close + (moveFocus ? ' preserves the next focus' : ' focuses the incoming main'), async ({ page, request, baseURL }) => {
      await withPausedPage({ page, request, baseURL }, html => html.indexOf('<header class="td-site-header'), async release => {
        await expect(page.locator('#td-main-content')).toHaveCount(0);
        await page.locator(close).press('Enter');
        const skip = page.locator('a[href="#td-main-content"]').first();
        if (moveFocus) await skip.focus();
        release();
        await page.waitForLoadState('domcontentloaded');
        await expect(moveFocus ? skip : page.locator('#td-main-content')).toBeFocused();
      });
    });
  }
}

test('stored dismissal reserves no space even when streaming pauses after the announcement', async ({ page, request, baseURL }) => {
  await page.addInitScript(() => localStorage.setItem('td-announcement:fixture-19', '1'));
  await withPausedPage({ page, request, baseURL }, html =>
    html.indexOf('</aside>', html.indexOf('data-td-announcement="fixture-19"')) + '</aside>'.length,
  async release => {
    await page.locator('.td-ribbons').waitFor({ state: 'attached' });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await expect(page.locator('.td-site-header')).toHaveCount(0);
    await expect(page.locator('.td-ribbon--announcement')).toHaveCount(0);
    expect(await page.locator('.td-ribbons').evaluate(el => el.getBoundingClientRect().height)).toBe(0);
    release();
    await expect(page.locator('.td-site-header')).toBeVisible();
  });
});

test('static announcement remains readable with scripts blocked by CSP', async ({ page }) => {
  await page.route('**/tests/ribbon-announcement/', async route => {
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': "script-src 'none'" } });
  });
  await page.goto(announcementPage);
  const ribbon = page.locator('.td-ribbon--announcement');
  await expect(ribbon.getByRole('link')).toBeVisible();
  await expect(ribbon.locator('button')).toBeHidden();
  await expect(page.locator(notice)).toHaveCount(0);
});

test('two hashes from the English HTML allow both boots on the translated page', async ({ page, request }) => {
  const html = await (await request.get(announcementPage)).text();
  const scripts = [...html.matchAll(/<script>(.*?)<\/script>/gs)].map(match => match[1]);
  const boots = scripts.filter(js => js.includes('OinkFocusRibbonMain'));
  expect(boots).toHaveLength(2);
  const hashes = boots.map(js => "'sha256-" + createHash('sha256').update(js).digest('base64') + "'");
  expect(new Set(hashes).size).toBe(2);
  const path = '/zh' + announcementPage;
  await page.route('**' + path, async route => {
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': 'script-src ' + hashes.join(' ') } });
  });
  await page.addInitScript(() => Object.defineProperty(navigator, 'languages', { get: () => ['en-US'] }));
  await page.goto(path);
  await expect(page.locator(notice)).toHaveAttribute('lang', 'en-US');
  await expect(page.locator('[data-td-announcement-close]')).toBeVisible();
  await page.locator('[data-td-language-close]').click();
  await page.locator('[data-td-announcement-close]').click();
  await expect(page.locator('.td-ribbons > aside')).toHaveCount(1);
  await expect(page.locator('.td-ribbon--version')).toBeVisible();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('announcement links and archive text remain readable', async ({ page }) => {
    await page.goto(announcementPage);
    await expect(page.locator('.td-ribbon--announcement').getByRole('link')).toBeVisible();
    await expect(page.locator('[data-td-announcement-close]')).toBeHidden();
    await expect(page.locator('.td-ribbon--version').getByRole('note')).toBeVisible();
    await expect(page.locator(notice)).toHaveCount(0);
  });
});

test('archive and stacked ribbons keep their geometry across font loading at 375px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 810 });
  for (const path of [archivedPage, announcementPage]) {
    let release;
    const fonts = new Promise(resolve => { release = resolve; });
    const holdFonts = async route => { await fonts; await route.continue(); };
    await page.route(/\.woff2?(\?|$)/, holdFonts);
    try {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('.td-ribbon--version')).toBeVisible();
      const geometry = () => page.locator('.td-ribbons > aside, .td-site-header').evaluateAll(nodes =>
        nodes.map(el => [el.getBoundingClientRect().top, el.getBoundingClientRect().height]));
      const before = await geometry();
      expect(before.length).toBe(path === archivedPage ? 2 : 4);
      release();
      await page.evaluate(() => document.fonts.ready);
      expect(await geometry()).toEqual(before);
    } finally {
      release();
      await page.unroute(/\.woff2?(\?|$)/, holdFonts);
    }
  }
});

test.describe('coarse desktop pointer', () => {
  test.use({ hasTouch: true, viewport: { width: 1024, height: 768 } });
  test('a tap at the shared edge cannot dismiss the adjacent ribbon', async ({ page }) => {
    await page.goto(announcementPage);
    const button = page.locator('[data-td-announcement-close]');
    const target = await button.boundingBox();
    const row = await page.locator('.td-ribbon--announcement').boundingBox();
    expect(target.height).toBeGreaterThanOrEqual(44);
    expect(target.y).toBeGreaterThanOrEqual(row.y);
    expect(target.y + target.height).toBeLessThanOrEqual(row.y + row.height);
    const x = target.x + target.width / 2;
    await page.touchscreen.tap(x, row.y + row.height - 1);
    await expect(page.locator(notice)).toBeVisible();
    if (await button.isVisible()) await button.tap();
    await expect(page.locator('.td-ribbon--announcement')).toHaveCount(0);
    await expect(page.locator(notice)).toBeVisible();
    expect(await page.evaluate(() => Object.keys(localStorage).filter(k => k.includes('dismissed') || k.startsWith('td-announcement:'))))
      .toEqual(['td-announcement:fixture-19']);
  });
});

test('desktop rail controls clear the visible ribbon stack through collapse, dismissal and scroll', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(announcementPage);
  await expect(page.locator('.td-ribbons > aside')).toHaveCount(3);
  const toc = page.locator('.td-shell-toc__panel [data-td-shell-right-toggle]').first();
  const restoreToc = page.locator('.td-shell-toc-float button');
  const restoreSidebar = page.locator('.td-shell-float [data-td-shell-sidebar-toggle]');
  const checkControl = async el => {
    await expect.poll(() => el.evaluate(button => {
      const r = button.getBoundingClientRect();
      const header = document.querySelector('.td-site-header').getBoundingClientRect();
      return r.top >= header.bottom && button.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    })).toBe(true);
  };
  await checkControl(toc);
  await toc.click();
  await page.locator('.td-shell-sidebar__collapse').click();
  await checkControl(restoreSidebar);
  await checkControl(restoreToc);
  await page.locator('[data-td-announcement-close]').click();
  await checkControl(restoreToc);
  await restoreSidebar.click();
  await restoreToc.click();
  await checkControl(toc);
  // The small fixture may fit entirely above the fold on a developer display.
  await page.locator('main').evaluate(el => { el.style.minHeight = '200vh'; });
  await page.evaluate(() => window.scrollTo(0, 260));
  await expect.poll(() => page.locator('html').evaluate(el => el.style.getPropertyValue('--td-ribbons-visible'))).toBe('0px');
  await checkControl(toc);
});
