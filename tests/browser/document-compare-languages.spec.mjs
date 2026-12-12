import { test, expect } from '@playwright/test';

for (const [width, selector] of [[1024, '.td-site-header'], [390, '.td-shell-footline']]) {
  test(`the ${width}px language picker scrolls to the last translation`, async ({ page }) => {
    await page.setViewportSize({ width, height: 256 });
    await page.goto('/tests/compare-reader/');
    const menu = page.locator(`${selector} .td-language-selector--menu`);
    await menu.locator('.td-language-selector__trigger').focus();
    const list = menu.getByRole('list');
    await expect(list).toBeVisible();
    await expect(list.getByRole('listitem')).toHaveCount(8);
    expect(await list.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);
    const last = list.getByRole('link', { name: 'العربية' });
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport({ ratio: 1 });
    await last.click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page).toHaveURL(/\/ar\/tests\/compare-reader\/$/);
  });
}

test('eight languages: seven targets, language menu, target replacement, RTL and one Back to exit', async ({ page }) => {
  await page.goto('/tests/compare-reader/');
  await page.locator('[data-td-compare-open]').click();
  const sync = page.locator('[data-td-compare-sync]');
  await expect(sync).toBeEnabled();
  const language = page.locator('[data-td-compare-language]');
  await expect(page.locator('[data-td-compare-language-option]')).toHaveCount(7);
  await expect(page.locator('[data-td-compare-frame]')).toHaveCount(2);
  await language.focus();
  await page.keyboard.press('Enter');
  await expect(language).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(language).toHaveAttribute('aria-expanded', 'false');
  await sync.uncheck();
  await language.click();
  await page.getByRole('option', { name: 'Deutsch', exact: true }).click();
  await expect(page.frameLocator('iframe[data-td-compare-frame="1"]').locator('.td-content h1')).toHaveText('Deutsch');
  await expect(sync).toBeEnabled();
  await expect(sync).not.toBeChecked();
  await language.click();
  await page.getByRole('option', { name: 'العربية', exact: true }).click();
  await expect(page.frameLocator('iframe[data-td-compare-frame="1"]').locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(sync).toBeEnabled();
  await expect(page.locator('[data-td-compare-frame]')).toHaveCount(2);
  await page.goBack();
  await expect(page.locator('dialog[data-td-compare]')).toHaveCount(0);
  await expect(page).toHaveURL(/\/tests\/compare-reader\/$/);
});

test('eight languages: Escape on the closed language trigger closes the reader and returns focus', async ({ page }) => {
  await page.goto('/tests/compare-reader/');
  const link = page.locator('.td-content a', { hasText: 'Documentation home' }).first();
  await link.focus();
  await page.keyboard.press('b');
  await expect(page.locator('[data-td-compare-sync]')).toBeEnabled();
  const language = page.locator('[data-td-compare-language]');
  await language.focus();
  await page.keyboard.press('Enter');
  await expect(language).toHaveAttribute('aria-expanded', 'true');
  // The first Escape belongs to the open menu, the next one to the reader.
  await page.keyboard.press('Escape');
  await expect(language).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('dialog[data-td-compare][open]')).toBeVisible();
  await language.focus();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[data-td-compare]')).toHaveCount(0);
  await expect(link).toBeFocused();
});

test('eight languages: Escape right after choosing a language closes the reader', async ({ page }) => {
  await page.goto('/tests/compare-reader/');
  const entry = page.locator('[data-td-compare-open]');
  // Pointer activation does not focus buttons in every engine. Establish the
  // keyboard origin whose focus the reader must restore after Escape.
  await entry.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-td-compare-sync]')).toBeEnabled();
  const language = page.locator('[data-td-compare-language]');
  await language.click();
  // The selected option keeps the shared language bar's selected state.
  const selected = page.locator('[data-td-compare-language-option][aria-selected="true"]');
  await expect(selected).toHaveCSS('font-weight', '600');
  expect(await selected.evaluate(el => getComputedStyle(el).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)');
  await page.getByRole('option', { name: 'Deutsch', exact: true }).click();
  await expect(language).toBeFocused();
  await expect(language).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[data-td-compare]')).toHaveCount(0);
  await expect(entry).toBeFocused();
});

test('eight languages: a reload restores the session and the language is remembered', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.goto('/tests/compare-reader/');
  await page.locator('[data-td-compare-open]').click();
  const sync = page.locator('[data-td-compare-sync]');
  const target = page.frameLocator('iframe[data-td-compare-frame="1"]').locator('.td-content h1');
  const current = () => page.frames().find(frame => frame.url() && new URL(frame.url()).pathname === '/tests/compare-reader/' && frame !== page.mainFrame());
  await expect(sync).toBeEnabled();
  await page.locator('[data-td-compare-language]').click();
  await page.getByRole('option', { name: 'Deutsch', exact: true }).click();
  await expect(target).toHaveText('Deutsch');
  await expect(sync).toBeEnabled();
  await current().evaluate(() => {
    document.dispatchEvent(new WheelEvent('wheel'));
    scrollTo({ top: scrollY + document.getElementById('middle').getBoundingClientRect().top - 24, behavior: 'instant' });
  });
  // The session is written once scrolling settles.
  await expect.poll(() => page.evaluate(() => history.state?.oinkCompareSession?.marks?.[0]?.before ?? '')).not.toBe('');
  await page.reload();
  await expect(page.locator('dialog[data-td-compare][open]')).toBeVisible();
  await expect(target).toHaveText('Deutsch');
  await expect(sync).toBeEnabled();
  await expect.poll(() => current().evaluate(() => Math.abs(document.getElementById('middle').getBoundingClientRect().top - 24))).toBeLessThan(4);
  // A later explicit opening starts from the remembered language.
  await page.locator('[data-td-compare-close]').click();
  await expect(page.locator('dialog[data-td-compare]')).toHaveCount(0);
  await page.locator('[data-td-compare-open]').click();
  await expect(target).toHaveText('Deutsch');
  await expect(page.locator('[data-td-compare-language-option][aria-selected="true"]')).toHaveText('Deutsch');
});

test('rtl host: the current page sits on the reading-start side', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.goto('/ar/tests/compare-reader/');
  await page.locator('[data-td-compare-open]').click();
  await expect(page.locator('[data-td-compare-frame]')).toHaveCount(2);
  const current = await page.locator('[data-td-compare-side="0"]').boundingBox();
  const target = await page.locator('[data-td-compare-side="1"]').boundingBox();
  expect(current.x).toBeGreaterThan(target.x);
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[data-td-compare]')).toHaveCount(0);
});

test('the picker speaks its prompt in the host language and finds translations by native name or code', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.goto('/ar/tests/compare-reader/');
  await page.locator('[data-td-compare-open]').click();
  const reader = page.locator('dialog[data-td-compare]');
  const language = reader.locator('[data-td-compare-language]');
  await expect(reader.getByRole('switch')).toBeEnabled();
  await language.focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.type('de');
  await expect(reader.getByRole('option', { name: 'Deutsch' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(language).toHaveAccessibleName('اختر اللغة Deutsch');
  await expect(language.locator('bdi')).toHaveAttribute('lang', 'de-DE');
  await expect(language.locator('bdi')).toHaveAttribute('dir', 'ltr');
  expect(await language.evaluate(el => el.closest('[lang]').lang)).toBe('ar');
  await expect(reader.locator('[data-td-compare-frame="1"]')).toHaveAttribute('lang', 'de-DE');
  await language.press('ArrowUp');
  // A composing key must leave both focus and the pending query alone.
  const last = reader.getByRole('option').last();
  await expect(last).toBeFocused();
  for (const key of ['f', 'ArrowDown', 'Enter', 'Escape']) {
    await last.dispatchEvent('keydown', { key, isComposing: true, bubbles: true });
  }
  await expect(last).toBeFocused();
  await last.dispatchEvent('keydown', { key: 'Р', bubbles: true });
  await expect(reader.getByRole('option', { name: 'Русский' })).toBeFocused();
  await page.keyboard.press('Escape');
  await language.press('Enter');
  await page.keyboard.type('zh');
  await expect(reader.getByRole('option', { name: '简体中文' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(language).toBeFocused();
  await expect(reader.getByRole('listbox')).toBeHidden();
});

for (const locale of ['', '/ar']) {
  for (const side of [0, 1]) {
    test(`${locale || 'en'} compare: resizing preserves menu focus and visible pane ${side}`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`${locale}/tests/compare-reader/`);
      await page.locator('[data-td-compare-open]').click();
      await expect(page.locator('[data-td-compare-sync]')).toBeEnabled();
      await page.locator('.td-compare__tab').nth(side).click();
      // Keep pointer hover separate from the keyboard state under test: in
      // RTL the wide language menu can move beneath the last tab-click point.
      await page.mouse.move(1, 1);
      const language = page.locator('[data-td-compare-language]');
      const options = page.locator('[data-td-compare-language-option]');
      await language.focus();
      await page.keyboard.press('Enter');
      await page.keyboard.press('ArrowDown');
      await expect(options.nth(1)).toBeFocused();
      // Cross both sides of the exact breakpoint as well as wide/mobile sizes.
      // Native CSS visibility updates may precede matchMedia's change event.
      for (const width of [1200, 390, 900, 899, 1200, 390]) {
        await page.setViewportSize({ width, height: 844 });
        // Include the focusout/pointerleave close delay in the observation.
        await page.waitForTimeout(180);
        await expect(options.nth(1)).toBeFocused();
        await expect(language).toHaveAttribute('aria-expanded', 'true');
        await expect(page.locator('.td-compare__tab').nth(side)).toHaveAttribute('aria-pressed', 'true');
        const host = width < 900 ? '.td-compare__mobile' : '[data-td-compare-side="1"] .td-compare__pane-heading';
        await expect(page.locator(`${host} [data-td-compare-language]`)).toBeVisible();
      }
      await page.keyboard.press('ArrowDown');
      await expect(options.nth(2)).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(options.nth(2)).toHaveAttribute('aria-selected', 'true');
      await expect(page.locator('[data-td-compare-sync]')).toBeEnabled();
      // A selected language returns focus to a closed trigger; resizing
      // preserves that state as well as focus within an open menu.
      for (const width of [1200, 390, 900, 899, 1200, 390]) {
        await page.setViewportSize({ width, height: 844 });
        await page.waitForTimeout(180);
        await expect(language).toBeFocused();
        await expect(language).toHaveAttribute('aria-expanded', 'false');
      }
      await expect(page.locator(`[data-td-compare-side="${side}"]`)).toBeVisible();
      await expect(page.locator(`[data-td-compare-side="${1 - side}"]`)).toBeHidden();
      await page.keyboard.press('Enter');
      await expect(options.nth(2)).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(language).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.locator(`[data-td-compare-frame="${side}"]`)).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(page.locator('dialog[data-td-compare]')).toHaveCount(0);
    });
  }
}

test('a stable-only translation borrows the host palette inside Duo View', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  const palette = 'link[data-td-experimental-presets]';
  const requests = [];
  page.on('request', request => {
    if (new URL(request.url()).pathname.includes('/css/experimental-presets.')) requests.push(request.url());
  });

  await page.goto('/zh/tests/compare-reader/');
  await page.evaluate(() => localStorage.setItem('td-preset', 'ink'));
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-td-preset', 'paper');
  expect(await page.evaluate(() => localStorage.getItem('td-preset'))).toBe('ink');
  await expect(page.locator(palette)).toHaveCount(0);
  expect(requests).toHaveLength(0);

  await page.evaluate(() => localStorage.setItem('td-preset', 'ink'));
  await page.goto('/tests/compare-reader/');
  const attributes = link => [link.href, link.integrity, link.crossOrigin];
  const hostLink = await page.locator(palette).evaluate(attributes);
  await page.locator('[data-td-compare-open]').click();
  await expect(page.locator('[data-td-compare-sync]')).toBeEnabled();
  for (const side of [0, 1]) {
    const pane = page.frameLocator(`iframe[data-td-compare-frame="${side}"]`);
    await expect(pane.locator('html')).toHaveAttribute('lang', side ? /^zh/ : /^en/);
    await expect(pane.locator('html')).toHaveAttribute('data-td-preset', 'ink');
    await expect(pane.locator('body')).toHaveCSS('background-color', 'rgb(243, 234, 215)');
    await expect(pane.locator('html')).toHaveCSS('background-color', 'rgb(243, 234, 215)');
    await expect(pane.locator(palette)).toHaveCount(1);
    expect(await pane.locator(palette).evaluate(attributes)).toEqual(hostLink);
    const names = await pane.locator('link[rel="stylesheet"]').evaluateAll(links =>
      links.map(link => new URL(link.href).pathname.split('/').pop().split('.')[0]));
    expect(names.filter(name => ['main', 'experimental-presets', 'compare', 'project'].includes(name)))
      .toEqual(['main', 'experimental-presets', 'compare', 'project']);
  }
  expect(await page.evaluate(() => localStorage.getItem('td-preset'))).toBe('ink');
});

test('an open stable-only pane follows an appearance change in another tab', async ({ page, context }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/tests/compare-reader/');
  await page.locator('[data-td-compare-open]').click();
  await expect(page.locator('[data-td-compare-sync]')).toBeEnabled();
  const panes = [0, 1].map(side => page.frameLocator(`iframe[data-td-compare-frame="${side}"]`));
  await expect(panes[1].locator('html')).toHaveAttribute('lang', /^zh/);
  await expect(panes[1].locator('html')).toHaveAttribute('data-td-preset', 'paper');
  await expect(panes[1].locator('link[data-td-experimental-presets]')).toHaveCount(1);

  const other = await context.newPage();
  await other.goto('/tests/compare-reader/');
  await other.locator('[data-td-appearance-trigger]:visible').first().press('Enter');
  const menu = other.locator('dialog.td-appearance__panel[open]');
  await menu.locator('[data-td-preset-value="ink"]').press('Space');
  for (const pane of panes) {
    await expect(pane.locator('body')).toHaveCSS('background-color', 'rgb(243, 234, 215)');
  }
  await menu.locator('[data-bs-theme-value="dark"]').press('Space');

  for (const surface of [other, page, ...panes]) {
    await expect(surface.locator('html')).toHaveAttribute('data-bs-theme', 'dark');
    await expect(surface.locator('html')).toHaveAttribute('data-td-preset', 'ink');
    await expect(surface.locator('html')).toHaveCSS('background-color', 'rgb(27, 23, 48)');
    await expect(surface.locator('body')).toHaveCSS('background-color', 'rgb(27, 23, 48)');
  }
  await page.bringToFront();
  await page.locator('[data-td-compare-close]').click();
  expect(await page.evaluate(() => localStorage.getItem('td-preset'))).toBe('ink');
});

test.describe('Arabic language suggestion', () => {
  test.use({ locale: 'ar', viewport: { width: 390, height: 844 }, colorScheme: 'dark', forcedColors: 'active', hasTouch: true });
  test('offers the Arabic peer in RTL and wraps within a phone viewport', async ({ page }) => {
    await page.goto('/tests/compare-reader/');
    const bar = page.locator('.td-language-suggest');
    await expect(bar).toHaveAttribute('dir', 'rtl');
    await expect(bar).toHaveAttribute('lang', 'ar');
    const body = bar.locator('.td-ribbon__body');
    const link = bar.getByRole('link');
    await expect(link).toHaveText('العربية');
    await expect(link).toHaveAccessibleName('القراءة باللغة العربية');
    await expect(link).toHaveAttribute('href', '/ar/tests/compare-reader/');
    expect(await body.innerText()).toBe('تتوفر هذه الصفحة أيضًا باللغة العربية.');
    expect(await body.ariaSnapshot()).toBe(await link.ariaSnapshot());
    // Force wrapping even on a platform with a narrow default Arabic font.
    await body.evaluate(el => { el.style.fontSize = '200%'; });
    expect(await body.evaluate(el => {
      const rect = el.getBoundingClientRect();
      return rect.height > Math.ceil(parseFloat(getComputedStyle(el).lineHeight))
        && el.scrollWidth <= el.clientWidth && rect.left >= 0 && rect.right <= innerWidth;
    })).toBe(true);
    const close = await bar.getByRole('button').boundingBox();
    expect(close.width).toBeGreaterThanOrEqual(44);
    expect(close.height).toBeGreaterThanOrEqual(44);
    await page.locator('[data-td-compare-open]').click();
    const pane = page.frameLocator('iframe[data-td-compare-frame="1"]');
    await expect(pane.locator('html')).toHaveAttribute('data-td-compare-pane', '');
    await expect(pane.locator('.td-language-suggest')).toHaveCount(0);
  });
});

for (const [route, locale, pageDirection, suggestionDirection] of [
  ['/tests/compare-reader/', 'ar', 'ltr', 'rtl'],
  ['/ar/tests/compare-reader/', 'en-US', 'rtl', 'ltr'],
]) {
  test.describe('desktop ' + pageDirection + ' page with ' + suggestionDirection + ' suggestion', () => {
    test.use({ locale, viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
    test('keeps copy and close target clear of the resized and restored sidebar', async ({ page }) => {
      await page.goto(route);
      const bar = page.locator('.td-language-suggest');
      await expect(bar).toHaveAttribute('dir', suggestionDirection);
      const panel = page.locator('.td-shell-sidebar__panel');
      const side = await panel.boundingBox();
      const clear = () => bar.evaluate(el => {
        const sidebar = document.querySelector('.td-shell-sidebar__panel').getBoundingClientRect();
        const rtl = getComputedStyle(document.documentElement).direction === 'rtl';
        return [...el.querySelectorAll('.td-ribbon__body, button')].every(node => {
          const rect = node.getBoundingClientRect();
          return rtl ? rect.right <= sidebar.left + 1 : rect.left >= sidebar.right - 1;
        });
      });
      await expect.poll(clear).toBe(true);
      const handle = await page.locator('[data-td-shell-resizer]').boundingBox();
      const x = handle.x + handle.width / 2;
      const y = handle.y + handle.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + (pageDirection === 'rtl' ? -70 : 70), y, { steps: 4 });
      await page.mouse.up();
      await expect.poll(async () => (await panel.boundingBox()).width).toBeGreaterThan(side.width + 20);
      await expect.poll(clear).toBe(true);
      await page.locator('.td-shell-sidebar__collapse').click();
      await expect(page.locator('html')).toHaveAttribute('data-td-shell-sidebar', 'collapsed');
      await expect(bar.locator('button')).toBeVisible();
      await page.locator('.td-shell-float [data-td-shell-sidebar-toggle]').click();
      await expect.poll(clear).toBe(true);
      await bar.getByRole('button').click();
      await expect(bar).toHaveCount(0);
    });
  });
}
