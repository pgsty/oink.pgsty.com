import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';

const path = '/tests/diagrams/';
const dialog = '[data-td-diagram-zoom-dialog]';
const kinds = ['mermaid', 'plantuml'];
const figure = (page, kind, index = 0) => page.locator(`.td-diagram--${kind}`).nth(index);
const assets = url => /\/third_party\/(mermaid|plantuml)\/.*\.js/.test(url);
async function ready(block) {
  await block.scrollIntoViewIfNeeded();
  await expect(block).toHaveAttribute('data-td-diagram-state', 'rendered');
}
async function enlarge(page, block) {
  await ready(block);
  await expect(block.locator(':scope > details')).toBeHidden();
  await block.locator('[data-td-diagram-expand]').click();
  await expect(page.locator(`${dialog} img`)).toBeVisible();
}

test('Gantt uses Mermaid layout and respects an explicit diagram width', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/tests/diagram-layout/');
  const dense = page.getByTestId('gantt-dense');
  await ready(dense);
  const [actual, native] = await dense.evaluate(async block => {
    const source = JSON.parse(block.querySelector('[data-td-diagram-source]').textContent);
    const { svg } = await window.mermaid.render('reference-gantt', source);
    return [block.querySelector('.td-diagram__stage > svg').getAttribute('viewBox'),
      new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement.getAttribute('viewBox')];
  });
  expect(actual).toBe(native);
  const pinned = page.getByTestId('gantt-pinned');
  await ready(pinned);
  await page.setViewportSize({ width: 390, height: 844 });
  await ready(pinned);
  expect(await pinned.locator('.td-diagram__stage > svg').evaluate(el => el.viewBox.baseVal.width)).toBe(840);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('both engines wait for the viewport, share downloads, and retain errors without stopping later diagrams', async ({ page }) => {
  const requests = [];
  page.on('request', req => { if (assets(req.url())) requests.push(req.url()); });
  await page.goto(path);
  await expect(page.locator('.td-diagram')).toHaveCount(14);
  await expect(page.locator('.td-diagram[data-td-diagram-state="pending"]')).toHaveCount(0);
  expect(requests).toEqual([]);
  await ready(figure(page, 'mermaid'));
  await expect(figure(page, 'mermaid').locator('[data-td-diagram-stage] > svg')).toHaveAccessibleName('Diagram 1');
  expect(requests.filter(url => url.includes('/mermaid/'))).toHaveLength(1);
  expect(requests.filter(url => url.includes('/plantuml/'))).toHaveLength(0);
  await ready(figure(page, 'plantuml'));
  await ready(figure(page, 'mermaid', 1));
  await ready(figure(page, 'plantuml', 1));
  for (const kind of kinds) {
    const broken = figure(page, kind, 5);
    await broken.scrollIntoViewIfNeeded();
    await expect(broken).toHaveAttribute('data-td-diagram-state', 'error');
    await expect(broken.locator('pre')).toBeVisible();
    await expect(broken.getByRole('alert')).toBeVisible();
    await ready(figure(page, kind, 6));
  }
  expect(requests.filter(url => url.includes('/mermaid/'))).toHaveLength(1);
  expect(requests.filter(url => url.includes('/plantuml/'))).toHaveLength(2);
});

for (const fallback of [false, true]) {
  test(`hidden tabs, disclosures and zero width recover (${fallback ? 'observer fallback' : 'observers'})`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    if (fallback) await page.addInitScript(() => { window.IntersectionObserver = undefined; window.ResizeObserver = undefined; });
    await page.goto(path);
    const tab = page.getByRole('tab', { name: 'Hidden diagrams', exact: true });
    await tab.scrollIntoViewIfNeeded();
    for (const kind of kinds) await expect(figure(page, kind, 2)).toHaveAttribute('data-td-diagram-state', 'idle');
    await tab.click();
    for (const kind of kinds) await ready(figure(page, kind, 2));
    await page.locator('[data-diagram-fold] > summary').click();
    for (const kind of kinds) await ready(figure(page, kind, 3));
    const zero = page.locator('#diagram-zero');
    await zero.scrollIntoViewIfNeeded();
    for (const kind of kinds) await expect(figure(page, kind, 4)).toHaveAttribute('data-td-diagram-state', 'idle');
    await zero.evaluate(el => { el.style.width = '100%'; });
    for (const kind of kinds) await ready(figure(page, kind, 4));
    expect(errors).toEqual([]);
  });
}

for (const kind of kinds) {
  test(`${kind}: exact source, clipboard feedback, standalone SVG, keyboard and focus`, async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(path);
    const block = figure(page, kind);
    const expected = kind === 'plantuml' ? '@startuml\nAlice -> Bob: 中文 <tag> & "quotes"\n@enduml' : 'sequenceDiagram\nAlice->>Bob: 中文 <tag> & "quotes"';
    await enlarge(page, block);
    await expect(page.locator('[data-td-diagram-zoom-close]')).toBeFocused();
    await page.keyboard.press('+');
    const transform = await page.locator('[data-td-diagram-zoom-canvas]').getAttribute('style');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('[data-td-diagram-zoom-canvas]')).not.toHaveAttribute('style', transform);
    const panned = await page.locator('[data-td-diagram-zoom-canvas]').getAttribute('style');
    const sourceMode = page.getByRole('button', { name: 'Source', exact: true });
    const pictureMode = page.getByRole('button', { name: 'Diagram', exact: true });
    await sourceMode.click();
    await expect(sourceMode).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-td-diagram-zoom-in]')).toBeHidden();
    await pictureMode.click();
    await expect(pictureMode).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-td-diagram-zoom-canvas]')).toHaveAttribute('style', panned);
    await page.keyboard.press('0');
    await sourceMode.click();
    await expect(page.locator('[data-td-diagram-zoom-source] code')).toHaveText(expected);
    await page.locator('[data-td-diagram-copy]').click();
    await expect(page.locator('[data-td-diagram-copy]')).toHaveAccessibleName('Copied');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(expected);
    const downloadPromise = page.waitForEvent('download');
    await page.locator('[data-td-diagram-download]').click();
    const download = await downloadPromise;
    const svg = await readFile(await download.path(), 'utf8');
    expect(svg).toContain('中文');
    expect(svg).not.toMatch(/<script|@import|(?:href|src)="https?:|url\(\s*['"]?https?:/i);
    await expect(page.locator('[data-td-diagram-status]')).toHaveText('SVG download requested');
    const isolated = await context.newPage();
    const remote = [];
    await isolated.route('**/*', route => { remote.push(route.request().url()); return route.abort(); });
    await isolated.setContent('<img alt="Export">');
    expect(await isolated.locator('img').evaluate(async (img, svg) => {
      img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      await img.decode(); return img.naturalWidth;
    }, svg)).toBeGreaterThan(50);
    expect(remote).toEqual([]);
    await isolated.close();
    await page.evaluate(async () => {
      const clipboard = navigator.clipboard;
      await clipboard.writeText('unchanged clipboard sentinel');
      window.readDiagramClipboard = () => clipboard.readText();
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new Error('blocked')) } });
    });
    await page.locator('[data-td-diagram-copy]').click();
    await expect(page.locator('[data-td-diagram-copy]')).toHaveAccessibleName('Copied');
    await expect.poll(() => page.evaluate(() => readDiagramClipboard())).toBe(expected);
    await expect(page.locator('[data-td-diagram-copy]')).toBeFocused();
    await page.evaluate(() => { document.execCommand = () => false; });
    await page.locator('[data-td-diagram-copy]').click();
    await expect(page.locator('[data-td-diagram-copy]')).toHaveAccessibleName('Copy failed');
    await page.evaluate(() => { HTMLAnchorElement.prototype.click = () => { throw new Error('blocked'); }; });
    await page.locator('[data-td-diagram-download]').click();
    await expect(page.locator('[data-td-diagram-status]')).toHaveText('Could not download SVG');
    await page.keyboard.press('Escape');
    await expect(block.locator('[data-td-diagram-expand]')).toBeFocused();
    if (kind === 'plantuml') await expect(block.locator('svg')).toHaveCount(0);
  });
}

for (const touch of [false, true]) {
  test(`diagram corner controls follow focus, writing direction and touch (${touch})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      baseURL, viewport: { width: touch ? 390 : 1280, height: 840 }, hasTouch: touch, isMobile: touch,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    for (const [route, selector] of [
      ['mermaid', '.td-diagram--mermaid'], ['plantuml', '.td-diagram--plantuml'],
      ['markmap', 'div.markmap'], ['drawio', '.drawio'],
    ]) {
      await page.goto(`/docs/components/${route}/`);
      if (route === 'markmap') await page.locator('div.markmap, pre:has(> code.language-markmap)').first().scrollIntoViewIfNeeded();
      const block = page.locator(selector).first();
      await block.scrollIntoViewIfNeeded();
      if (kinds.includes(route)) await ready(block);
      const tools = block.locator(':scope > .td-diagram-corner');
      const first = block.locator('button.td-diagram-tool').first();
      await page.mouse.move(0, 0);
      await expect(tools).toHaveCSS('opacity', touch ? '1' : '0');
      if (touch) {
        const box = await first.boundingBox();
        expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
      } else {
        await block.hover();
        await expect(tools).toHaveCSS('opacity', '1');
        await page.mouse.move(0, 0);
      }
      await first.focus();
      await expect(tools).toHaveCSS('opacity', '1');
      for (const dir of ['ltr', 'rtl']) {
        await block.evaluate((el, dir) => { el.dir = dir; }, dir);
        const host = await block.boundingBox(), bar = await tools.boundingBox();
        const end = dir === 'rtl' ? bar.x - host.x : host.x + host.width - bar.x - bar.width;
        expect(Math.abs(end - 6)).toBeLessThan(2);
        expect(Math.abs(bar.y - host.y - 6)).toBeLessThan(2);
        if (route !== 'markmap') {
          const image = await block.locator(route === 'drawio' ? 'img' : '.td-diagram__stage > :is(svg, img)').first().boundingBox();
          const space = dir === 'rtl' ? image.x - bar.x - bar.width : bar.x - image.x - image.width;
          expect(space, 'the corner action leaves the entire static picture readable').toBeGreaterThanOrEqual(0);
        }
      }
      await first.blur();
      await page.emulateMedia({ forcedColors: 'active' });
      await expect(tools).toHaveCSS('opacity', '1');
      await page.emulateMedia({ media: 'print' });
      await expect(tools).toBeHidden();
      await page.emulateMedia({ media: 'screen', forcedColors: 'none' });
    }
    await context.close();
  });
}

test('a slow first render offers inline source until the picture can open', async ({ page }) => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route('**/third_party/mermaid/**', async route => { await gate; await route.continue(); });
  try {
    await page.goto(path);
    const block = figure(page, 'mermaid');
    await block.scrollIntoViewIfNeeded();
    await expect(block).toHaveAttribute('data-td-diagram-state', 'pending');
    await expect(block.locator('pre')).toBeVisible();
    await expect(block.locator('[data-td-diagram-expand]')).toBeHidden();
    release();
    await ready(block);
    await block.getByRole('button', { name: 'Enlarge diagram and view source' }).click();
    await expect(page.locator(`${dialog} img`)).toBeVisible();
    await expect(page.locator('[data-td-diagram-picture]')).toHaveAttribute('aria-pressed', 'true');
  } finally { release(); }
});

for (const failure of ['unsupported', 'throws']) {
  test(`source stays reachable when the viewer is ${failure}`, async ({ page }) => {
    await page.addInitScript(mode => {
      HTMLDialogElement.prototype.showModal = mode === 'unsupported' ? undefined : () => { throw new Error('Cannot open'); };
    }, failure);
    await page.goto(path);
    for (const kind of kinds) {
      const block = figure(page, kind);
      await ready(block);
      const entry = block.locator('[data-td-diagram-expand]');
      if (failure === 'throws') await entry.click();
      await expect(entry).toHaveCount(0);
      const summary = block.locator(':scope > details > summary');
      await expect(summary).toBeVisible();
      if (failure === 'unsupported') await summary.click();
      else await expect(summary).toBeFocused();
      await expect(block.locator('pre')).toBeVisible();
      await expect(block.getByRole('button', { name: 'Copy source' })).toBeVisible();
    }
  });
}

test('closing returns focus to the diagram after an activation that did not focus the button', async ({ page }) => {
  await page.goto(path);
  const block = figure(page, 'mermaid');
  await ready(block);
  const entry = block.locator('[data-td-diagram-expand]');
  const main = page.locator('main').first();
  await main.focus();
  await expect(main).toBeFocused();
  // WebKit touch activation can dispatch a click with focus still in the article.
  await entry.evaluate(button => button.click());
  await expect(page.locator(dialog)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(entry).toBeFocused();
});

const nextPaint = page => page.evaluate(() => new Promise(resolve =>
  requestAnimationFrame(() => requestAnimationFrame(resolve))));

for (const touch of [false, true]) {
  test(`the open viewer keeps the article where the reader left it (${touch ? 'touch' : 'wheel and keys'})`, async ({ browser, baseURL }) => {
    const viewport = touch ? { width: 320, height: 640 } : { width: 1280, height: 840 };
    const context = await browser.newContext({ baseURL, viewport, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/docs/components/mermaid/');
    const block = figure(page, 'mermaid', 1);
    await ready(block);
    const entry = block.locator('[data-td-diagram-expand]');
    await entry.scrollIntoViewIfNeeded();
    await nextPaint(page);
    const place = await page.evaluate(() => {
      const start = scrollY;
      window.articleMovement = 0;
      window.addEventListener('scroll', () => {
        window.articleMovement = Math.max(window.articleMovement, Math.abs(scrollY - start));
      });
      return start;
    });
    expect(place).toBeGreaterThan(0);
    await entry.click();
    await expect(page.locator(`${dialog} img`)).toBeVisible();
    const session = touch ? await context.newCDPSession(page) : null;
    async function push(locator, delta) {
      const { x, y } = await locator.evaluate(el => {
        const r = el.getBoundingClientRect();
        const x = (Math.max(0, r.left) + Math.min(innerWidth, r.right)) / 2;
        const y = (Math.max(0, r.top) + Math.min(innerHeight, r.bottom)) / 2;
        if (!el.contains(document.elementFromPoint(x, y))) throw new Error('Gesture misses the visible target');
        return { x, y };
      });
      if (touch) {
        const end = Math.max(2, Math.min(viewport.height - 2, y - delta));
        await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
        for (let step = 1; step <= 6; step++) {
          await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + (end - y) * step / 6 }] });
        }
        await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      } else {
        await page.mouse.move(x, y);
        await page.mouse.wheel(0, delta);
      }
    }
    async function still() {
      await nextPaint(page);
      expect(await page.evaluate(() => [scrollY, window.articleMovement])).toEqual([place, 0]);
    }
    await push(page.locator('.td-diagram-zoom__controls'), -160);
    await still();
    if (!touch) {
      await page.locator('[data-td-diagram-zoom-viewport]').focus();
      for (const key of ['PageDown', 'Space', 'End', 'Home']) {
        await page.keyboard.press(key);
        await still();
      }
    }
    await page.getByRole('button', { name: 'Source', exact: true }).click();
    const source = page.locator('[data-td-diagram-zoom-source]');
    // At a short viewport height the real sequence diagram's source scrolls.
    await page.setViewportSize({ width: viewport.width, height: 240 });
    expect(await source.evaluate(el => el.scrollHeight - el.clientHeight)).toBeGreaterThan(0);
    await push(source, 160);
    await expect.poll(() => source.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
    await source.evaluate(el => { el.scrollTop = el.scrollHeight; });
    await push(source, 160);
    if (!touch) { await source.focus(); await page.keyboard.press('PageDown'); }
    await still();
    await page.keyboard.press('Escape');
    await expect(page.locator(dialog)).toBeHidden();
    await still();
    await page.setViewportSize(viewport);
    await push(page.locator('main').first(), 160);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(place);
    await context.close();
  });
}

test.describe('document geometry under the diagram viewer', () => {
  const classic = test.extend({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'], args: ['--disable-features=OverlayScrollbar,FluentOverlayScrollbar'] } });
  for (const layout of ['short root', 'long root', 'both edges']) {
    classic(`the viewer preserves the reading area with classic scrollbars (${layout})`, async ({ page }) => {
      await page.goto(path);
      if (layout === 'short root') {
        // A site-owned shell scrolls its article inside a viewport-height container.
        await page.addStyleTag({ content: 'body > .td-outer {height:65vh; min-height:0; overflow:auto}' });
      } else if (layout === 'both edges') {
        await page.addStyleTag({ content: 'html {scrollbar-gutter: stable both-edges}' });
      }
      const block = figure(page, 'mermaid');
      await ready(block);
      const entry = block.locator('[data-td-diagram-expand]');
      await entry.scrollIntoViewIfNeeded();
      const shell = page.locator('body > .td-outer');
      const geometry = () => shell.evaluate(el => {
        const rect = el.getBoundingClientRect();
        return [rect.left, rect.right, el.scrollTop, scrollY];
      });
      const initial = await geometry();
      if (layout === 'short root') {
        expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(await page.evaluate(() => innerHeight));
        expect(initial[2]).toBeGreaterThan(0);
      } else {
        expect(await page.evaluate(() => innerWidth - document.documentElement.getBoundingClientRect().width)).toBeGreaterThan(0);
      }
      await entry.click();
      await expect(page.locator(`${dialog} img`)).toBeVisible();
      expect(await geometry()).toEqual(initial);
      await page.keyboard.press('Escape');
      await expect(page.locator(dialog)).toBeHidden();
      expect(await geometry()).toEqual(initial);
    });
  }
});

test.describe('diagrams in shells with a custom scrollbar', () => {
  const visibleBars = test.extend({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });
  async function openShell(page, url, css) {
    // WebKit creates a site-authored scrollbar on first layout.
    await page.route(url, async route => {
      const response = await route.fetch();
      const html = (await response.text()).replace('</head>', `<style>${css}</style></head>`);
      await route.fulfill({ response, body: html });
    });
    await page.goto(url);
  }
  visibleBars('the album keeps its width when a diagram opens', async ({ page }) => {
    await openShell(page, '/tests/expo-runtime/', 'html::-webkit-scrollbar {width:15px; height:15px}');
    const block = figure(page, 'mermaid');
    await ready(block);
    await page.evaluate(() => document.fonts.ready);
    const grid = page.locator('[data-td-expo-grid]');
    const width = () => grid.evaluate(el => el.getBoundingClientRect().width);
    const initial = await width();
    expect(await page.evaluate(() => innerWidth - document.documentElement.clientWidth)).toBeGreaterThan(0);
    await enlarge(page, block);
    expect(await width()).toBe(initial);
    await page.keyboard.press('Escape');
    await expect(page.locator(dialog)).toBeHidden();
    expect(await width()).toBe(initial);
  });
  visibleBars('a percentage-width shell keeps both edges, including after resizing the viewer', async ({ page }) => {
    await openShell(page, path, 'html {width:100%} html::-webkit-scrollbar {width:15px}');
    const block = figure(page, 'mermaid');
    await ready(block);
    const edges = () => block.evaluate(el => {
      const rect = el.getBoundingClientRect();
      return [rect.left, rect.right];
    });
    await page.setViewportSize({ width: 1100, height: 800 });
    const narrow = await edges();
    await page.setViewportSize({ width: 1280, height: 800 });
    const wide = await edges();
    expect(wide).not.toEqual(narrow);
    expect(await page.evaluate(() => innerWidth - document.documentElement.clientWidth)).toBeGreaterThan(0);
    await enlarge(page, block);
    expect(await edges()).toEqual(wide);
    await page.setViewportSize({ width: 1100, height: 800 });
    await expect.poll(edges).toEqual(narrow);
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect.poll(edges).toEqual(wide);
    await page.keyboard.press('Escape');
    await expect(page.locator(dialog)).toBeHidden();
    expect(await edges()).toEqual(wide);
  });
});

test('copy feedback keeps its width until the last result expires', async ({ page }) => {
  // Use the shipped German failure label to exercise error-to-success shrinkage.
  const failure = 'Kopieren fehlgeschlagen';
  await page.route('**/tests/diagrams/', async route => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replaceAll('Copy failed', failure) });
  });
  await page.goto(path);
  await enlarge(page, figure(page, 'mermaid'));
  const copy = page.getByRole('dialog').getByRole('button', { name: 'Copy source', exact: true });
  const control = page.locator('[data-td-diagram-copy]');
  const status = page.locator('[data-td-diagram-status]');
  await page.evaluate(() => {
    window.copySucceeds = false;
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: () => window.copySucceeds ? Promise.resolve() : Promise.reject(new Error('denied')),
    } });
    document.execCommand = () => false;
  });
  const width = () => control.evaluate(el => el.getBoundingClientRect().width);
  await page.evaluate(() => document.fonts.ready);
  const idleWidth = await width();
  await copy.focus();
  await page.clock.install({ time: new Date('2030-01-01T00:00:00Z') });
  await page.clock.pauseAt(new Date('2030-01-01T01:00:00Z'));
  await copy.press('Enter');
  await expect(control).toHaveAccessibleName(failure);
  await expect(control).toHaveText(failure);
  expect(await width()).toBeGreaterThan(idleWidth);
  const failedWidth = await width();
  await expect(status).toBeEmpty();
  await page.clock.runFor(600);
  await page.evaluate(() => { window.copySucceeds = true; });
  await control.press('Enter');
  await expect(control).toHaveAccessibleName('Copied');
  await expect(control).toHaveText('Copied');
  expect(await width()).toBeGreaterThanOrEqual(failedWidth);
  await page.clock.runFor(1499);
  await expect(control).toHaveAccessibleName('Copied');
  await page.clock.runFor(1);
  await expect(control).toHaveAccessibleName('Copy source');
  expect(await width()).toBe(idleWidth);
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(control).toHaveJSProperty('innerText', '');
  const glyph = control.locator('[aria-hidden="true"]');
  const icon = async () => {
    await expect(glyph).toBeVisible();
    const content = await glyph.evaluate(el => getComputedStyle(el, '::before').content);
    expect(content).not.toMatch(/^(?:none|normal|""|''|)$/);
    return content;
  };
  const initialIcon = await icon();
  await control.press('Enter');
  await expect(control).toHaveAccessibleName('Copied');
  const successIcon = await icon();
  expect(successIcon).not.toEqual(initialIcon);
  await page.evaluate(() => { window.copySucceeds = false; });
  await control.press('Enter');
  await expect(control).toHaveAccessibleName(failure);
  const errorIcon = await icon();
  expect(errorIcon).not.toEqual(successIcon);
  expect(errorIcon).not.toEqual(initialIcon);
  await page.clock.runFor(1500);
  expect(await icon()).toEqual(initialIcon);
});

test('only the latest copy in the current opening may report a result', async ({ page }) => {
  await page.goto(path);
  const a = figure(page, 'mermaid'), b = figure(page, 'plantuml');
  await ready(b);
  await enlarge(page, a);
  const copy = page.locator('[data-td-diagram-copy]');
  const status = page.locator('[data-td-diagram-status]');
  await page.evaluate(() => {
    window.writes = [];
    window.fallbacks = 0;
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: () => new Promise((resolve, reject) => window.writes.push({ resolve, reject })),
    } });
    document.execCommand = () => { window.fallbacks++; return false; };
  });
  const complete = async (i, success) => {
    await page.evaluate(([i, success]) => {
      if (success) window.writes[i].resolve();
      else window.writes[i].reject(new Error('denied'));
    }, [i, success]);
    await nextPaint(page);
  };
  const reopen = async block => {
    await block.locator('[data-td-diagram-expand]').evaluate(button => {
      document.querySelector('[data-td-diagram-zoom-close]').click();
      button.click(); // The native close event for the previous opening is still queued.
    });
    await expect(copy).toHaveAccessibleName('Copy source');
    await expect(status).toBeEmpty();
  };
  await copy.press('Enter');
  await reopen(b);
  await copy.press('Enter');
  await complete(1, true);
  await complete(0, false);
  await expect(copy).toHaveAccessibleName('Copied');
  await expect(status).toBeEmpty();
  await reopen(a);
  await copy.press('Enter');
  await reopen(a);
  await complete(2, true);
  await expect(copy).toHaveAccessibleName('Copy source');
  await copy.press('Enter');
  await copy.press('Enter');
  await complete(4, true);
  await complete(3, false);
  await expect(copy).toHaveAccessibleName('Copied');
  await expect(status).toBeEmpty();
  expect(await page.evaluate(() => window.fallbacks)).toBe(0);
  // Focus moved during a slow write, so the single live status supplies the result.
  await copy.press('Enter');
  await page.locator('[data-td-diagram-source-toggle]').focus();
  await complete(5, false);
  await expect(copy).toHaveAccessibleName('Copy failed');
  await expect(status).toHaveText('Copy failed');
  await copy.press('Enter');
  await page.locator('[data-td-diagram-download]').click();
  await complete(6, true);
  await expect(copy).toHaveAccessibleName('Copied');
  await expect(status).toHaveText('SVG download requested');
  await page.keyboard.press('Escape');
  await enlarge(page, b);
  await expect(copy).toHaveAccessibleName('Copy source');
  await expect(status).toBeEmpty();
  await copy.press('Enter');
  const fallbacks = await page.evaluate(() => window.fallbacks);
  await page.evaluate(() => {
    document.querySelector('[data-td-diagram-zoom-close]').click();
    window.writes.at(-1).reject(new Error('denied before the native close event'));
  });
  await nextPaint(page);
  expect(await page.evaluate(() => window.fallbacks)).toBe(fallbacks);
});

test('rapid themes preserve the open view, discard stale work and revoke Blob URLs', async ({ page }) => {
  await page.goto(path);
  for (const kind of kinds) {
    const block = figure(page, kind);
    await page.evaluate(() => { document.documentElement.dataset.bsTheme = 'light'; });
    await ready(block);
    await expect(block).toHaveAttribute('data-td-diagram-theme', 'light');
    await enlarge(page, block);
    await page.keyboard.press('+');
    await page.keyboard.press('ArrowRight');
    const transform = await page.locator('[data-td-diagram-zoom-canvas]').getAttribute('style');
    const before = await page.locator(`${dialog} img`).getAttribute('src');
    await page.evaluate(async () => {
      for (const mode of ['light', 'dark', 'light', 'dark']) {
        document.documentElement.dataset.bsTheme = mode;
        await new Promise(resolve => setTimeout(resolve, 10));
      }
    });
    await expect(block).toHaveAttribute('data-td-diagram-theme', 'dark');
    await expect(page.locator(`${dialog} img`)).not.toHaveAttribute('src', before);
    await expect(page.locator('[data-td-diagram-zoom-canvas]')).toHaveAttribute('style', transform);
    expect(await page.evaluate(async url => { try { await fetch(url); return true; } catch { return false; } }, before)).toBe(false);
    await page.keyboard.press('Escape');
  }
});

test('blocked engines, no JavaScript, and early browser printing keep readable source', async ({ page, browser }) => {
  await page.route('**/third_party/{mermaid,plantuml}/**', route => route.abort());
  await page.goto(path);
  await page.emulateMedia({ media: 'print' });
  for (const kind of kinds) await expect(figure(page, kind).locator('pre')).toBeVisible();
  await page.emulateMedia({ media: 'screen' });
  for (const kind of kinds) {
    const block = figure(page, kind);
    await block.scrollIntoViewIfNeeded();
    await expect(block).toHaveAttribute('data-td-diagram-state', 'error');
    await expect(block.locator('[data-td-diagram-expand]')).toBeHidden();
    await expect(block.locator('pre')).toBeVisible();
    await expect(block.getByRole('button', { name: 'Copy source' })).toBeVisible();
  }
  const noJS = await browser.newContext({ javaScriptEnabled: false });
  const staticPage = await noJS.newPage();
  await staticPage.goto(new URL(path, page.url()).href);
  for (const kind of kinds) await expect(staticPage.locator(`pre > code.language-${kind}`).first()).toBeVisible();
  await noJS.close();
});

for (const locale of ['', '/zh']) {
  for (const colorScheme of ['light', 'dark']) {
    test(`real docs, wide reader, touch and axe: ${locale || 'en'} ${colorScheme}`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme, reducedMotion: 'reduce' });
      const page = await context.newPage();
      const base = test.info().project.use.baseURL || process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:4173';
      const remote = [];
      await page.route('**/*', route => {
        if (/^https?:/.test(route.request().url()) && new URL(route.request().url()).origin !== new URL(base).origin) {
          // The documentation site separately opts into Giscus comments.
          if (!route.request().url().startsWith('https://giscus.app/')) remote.push(route.request().url());
          return route.abort();
        }
        return route.continue();
      });
      for (const kind of kinds) {
        await page.goto(`${base}${locale}/docs/components/${kind}/`);
        await enlarge(page, figure(page, kind));
        expect((await new AxeBuilder({ page }).include(dialog).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
        const controls = page.locator('.td-diagram-zoom__control');
        for (const control of await controls.all()) {
          const box = await control.boundingBox();
          expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
        }
        const picture = await page.locator('[data-td-diagram-picture]').boundingBox();
        const close = await page.locator('[data-td-diagram-zoom-close]').boundingBox();
        expect(Math.abs(picture.y + picture.height / 2 - close.y - close.height / 2)).toBeLessThan(2);
        await page.keyboard.press('Escape');
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
      await page.goto(base + path);
      for (const kind of kinds) {
        await enlarge(page, figure(page, kind, 1));
        const viewport = page.locator('[data-td-diagram-zoom-viewport]');
        const canvas = page.locator('[data-td-diagram-zoom-canvas]');
        const initial = await canvas.getAttribute('style');
        const initialScale = await canvas.evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).a);
        const session = await context.newCDPSession(page);
        const rect = await viewport.boundingBox();
        const a = { x: rect.x + 80, y: rect.y + 180, id: 1 };
        const b = { x: rect.x + 220, y: rect.y + 180, id: 2 };
        await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a, b] });
        await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ ...a, x: a.x - 30 }, { ...b, x: b.x + 35 }] });
        await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await expect(canvas).not.toHaveAttribute('style', initial);
        expect(await canvas.evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).a)).toBeGreaterThan(initialScale);
        const pinched = await canvas.getAttribute('style');
        await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a] });
        await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ ...a, x: a.x + 30, y: a.y + 20 }] });
        await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await expect(canvas).not.toHaveAttribute('style', pinched);
        await page.locator('[data-td-diagram-zoom-reset]').click();
        const image = await page.locator(`${dialog} img`).boundingBox();
        expect(image.width).toBeLessThanOrEqual(rect.width);
        await page.keyboard.press('Escape');
        await session.detach();
      }
      expect(remote).toEqual([]);
      await context.close();
    });
  }
}

test('shared queue serializes mixed renderers and discards an in-flight result after a theme change', async ({ page }) => {
  await page.goto(path);
  await page.evaluate(() => {
    document.documentElement.dataset.bsTheme = 'light';
    window.diagramRace = { active: 0, max: 0, calls: [], release: [], disposed: [] };
    for (const kind of ['mermaid', 'plantuml']) {
      const block = document.createElement('figure');
      block.id = 'race-' + kind;
      const pre = document.createElement('pre'); pre.textContent = kind;
      const stage = document.createElement('div');
      block.append(stage, pre);
      document.querySelector('main').prepend(block);
      OinkDiagrams.register({ kind, block, pre, stage, source: kind, render: (source, dark) => {
        const race = window.diagramRace;
        race.max = Math.max(race.max, ++race.active);
        race.calls.push([source, dark]);
        return new Promise(resolve => race.release.push(() => {
          --race.active;
          const node = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          node.textContent = `${source}:${dark}`;
          resolve({ node, svg: '<svg/>', width: 100, height: 50, dispose: () => race.disposed.push([source, dark]) });
        }));
      } });
    }
  });
  await expect.poll(() => page.evaluate(() => diagramRace.calls.length)).toBe(1);
  await page.locator('#race-mermaid pre').focus();
  await page.evaluate(() => { document.documentElement.dataset.bsTheme = 'dark'; });
  await expect(page.locator('#race-mermaid')).toHaveAttribute('data-td-diagram-state', 'pending');
  await page.evaluate(() => diagramRace.release.shift()());
  await expect.poll(() => page.evaluate(() => diagramRace.calls.length)).toBe(2);
  await expect(page.locator('#race-mermaid svg, #race-plantuml svg')).toHaveCount(0);
  await page.evaluate(() => diagramRace.release.shift()());
  await expect.poll(() => page.evaluate(() => diagramRace.calls.length)).toBe(3);
  await page.evaluate(() => diagramRace.release.shift()());
  for (const kind of kinds) await expect(page.locator('#race-' + kind)).toHaveAttribute('data-td-diagram-theme', 'dark');
  await expect(page.locator('#race-mermaid .td-diagram__source')).toHaveAttribute('open', '');
  await expect(page.locator('#race-mermaid pre')).toBeFocused();
  await page.locator('#race-mermaid summary').click();
  await expect(page.locator('#race-mermaid details')).toBeHidden();
  await expect(page.locator('#race-mermaid [data-td-diagram-expand]')).toBeFocused();
  expect(await page.evaluate(() => ({ max: diagramRace.max, disposed: diagramRace.disposed }))).toEqual({ max: 1, disposed: [['mermaid', false]] });
});

for (const language of ['', '/zh']) {
  for (const colorScheme of ['light', 'dark']) {
    test(`sequence print is readable and restores reading state: ${language || 'en'} ${colorScheme}`, async ({ page }) => {
      await page.addInitScript(mode => localStorage.setItem('td-color-theme', mode), colorScheme);
      await page.goto(`${language}/docs/components/mermaid/`);
      const block = page.locator('.td-diagram--mermaid').filter({ has: page.locator('code', { hasText: 'sequenceDiagram' }) }).first();
      await ready(block);
      await expect(block).toHaveAttribute('data-td-diagram-theme', colorScheme);
      const drawing = await block.locator('svg').evaluate(el => el.outerHTML);
      const source = block.locator('pre');
      await expect(source).toBeHidden();
      await page.evaluate(() => {
        window.printRenders = 0;
        const render = window.mermaid.render;
        window.mermaid.render = (...args) => { window.printRenders++; return render(...args); };
        dispatchEvent(new Event('beforeprint'));
      });
      await page.emulateMedia({ media: 'print' });
      if (colorScheme === 'dark') {
        await expect(source).toBeVisible();
        await expect(block.locator('.td-diagram__stage')).toBeHidden();
        await expect(source).toHaveCSS('color', 'rgb(17, 17, 17)');
        await expect(source).toHaveCSS('background-color', 'rgb(255, 255, 255)');
        await expect(source.locator('code')).toHaveCSS('color', 'rgb(17, 17, 17)');
        expect(await source.textContent()).toContain('sequenceDiagram');
      } else {
        await expect(block.locator('svg')).toBeVisible();
        await expect(source).toBeHidden();
      }
      expect(await page.evaluate(() => window.printRenders)).toBe(0);
      await page.emulateMedia({ media: 'screen' });
      await page.evaluate(() => dispatchEvent(new Event('afterprint')));
      await expect(block.locator('details')).toBeHidden();
      await expect(block.locator('svg')).toBeVisible();
      expect(await block.locator('svg').evaluate(el => el.outerHTML)).toBe(drawing);
      expect(await page.evaluate(() => localStorage.getItem('td-color-theme'))).toBe(colorScheme);
    });
  }
}

for (const mode of ['light', 'dark']) {
test(`browser print keeps a readable picture or source including hidden content: ${mode}`, async ({ page }) => {
  await page.addInitScript(value => localStorage.setItem('td-color-theme', value), mode);
  await page.goto(path);
  await ready(figure(page, 'mermaid'));
  await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
  await page.emulateMedia({ media: 'print' });
  for (const block of await page.locator('.td-diagram').all()) {
    const sourceForDark = (await block.getAttribute('class')).includes('td-diagram--mermaid') &&
      await block.getAttribute('data-td-diagram-theme') === 'dark';
    if (await block.getAttribute('data-td-diagram-rendered') === 'true' && !sourceForDark) {
      await expect(block.locator('.td-diagram__stage')).toBeVisible();
      await expect(block.locator('pre')).toBeHidden();
    } else {
      // A deliberately zero-width author container stays zero-width in print.
      // Its readable source remains present; ordinary tabs/disclosures expand.
      if (!(await block.evaluate(el => !!el.closest('#diagram-zero')))) await expect(block.locator('pre')).toBeVisible();
      expect(await block.locator('pre').textContent()).not.toBe('');
    }
  }
  await page.emulateMedia({ media: 'screen' });
  await page.evaluate(() => dispatchEvent(new Event('afterprint')));
  await expect(figure(page, 'mermaid').locator('pre')).toBeHidden();
});
}

test('a stalled engine load times out and the other engine can still render', async ({ page }) => {
  await page.clock.install();
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route('**/third_party/mermaid/**', async route => { await gate; await route.abort(); });
  try {
    await page.goto(path);
    const mermaid = figure(page, 'mermaid');
    const requested = page.waitForRequest('**/third_party/mermaid/**');
    await mermaid.scrollIntoViewIfNeeded();
    await requested;
    await expect(mermaid).toHaveAttribute('data-td-diagram-state', 'pending');
    await figure(page, 'plantuml').scrollIntoViewIfNeeded();
    // The local v13 bundle needs over 17 s at 1 Mbps even with gzip.
    await page.clock.fastForward(18_000);
    await expect(mermaid).toHaveAttribute('data-td-diagram-state', 'pending', { timeout: 1000 });
    await page.clock.fastForward(2_100);
    await expect(mermaid).toHaveAttribute('data-td-diagram-state', 'error', { timeout: 1000 });
    await ready(figure(page, 'plantuml'));
    await expect(mermaid.locator('pre')).toBeVisible();
  } finally { release(); }
});
