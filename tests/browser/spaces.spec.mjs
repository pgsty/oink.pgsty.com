import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// The current guide follows the site pin. The archived guide stays on v1.8.0.
const goMod = readFileSync(new URL('../../go.mod', import.meta.url), 'utf8');
const pin = goMod.match(/^\s*(?:require\s+)?github\.com\/pgsty\/oink\s+(\S+)/m)?.[1];
if (!pin) throw new Error('Missing OINK module pin in go.mod');
const currentTheme = `github.com/pgsty/oink@${pin}`;

const guide = 'docs/start/from-scratch/';
const header = '.td-nav-util-zone';
const footer = '.td-shell-footline__right';

async function crossMenuSeam(page, trigger, list, upwards = false) {
  await trigger.hover();
  await expect(list).toBeVisible();
  const button = await trigger.boundingBox();
  const panel = await list.boundingBox();
  const x = button.x + button.width / 2;
  const buttonEdge = upwards ? button.y : button.y + button.height;
  const panelEdge = upwards ? panel.y + panel.height : panel.y;
  // Stop in the join for longer than the menu's pointer-leave delay.
  await page.mouse.move(x, (buttonEdge + panelEdge) / 2);
  await page.waitForTimeout(200);
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  const settled = await list.boundingBox();
  const edge = upwards ? settled.y + settled.height : settled.y;
  await page.mouse.move(x, edge + (upwards ? -5 : 5));
  await expect(list).toBeVisible();
  // A viewport scroll moves both elements. Read their final edges in one frame.
  return trigger.evaluate((button, { menu, upwards }) => {
    const anchor = button.getBoundingClientRect();
    const panel = menu.getBoundingClientRect();
    return upwards ? anchor.top - panel.bottom : panel.top - anchor.bottom;
  }, { menu: await list.elementHandle(), upwards });
}

test('Design bookmarks keep the page, query and heading in the working language', async ({ page }) => {
  for (const old of ['/zh/docs/design/', '/en/docs/design/', '/spec/zh/']) {
    await page.goto(old + 'architecture/?from=manual#hugo-toolchain');
    await expect(page).toHaveURL('/spec/architecture/?from=manual#hugo-toolchain');
    await expect(page.locator('#hugo-toolchain')).toBeInViewport();
  }
  await page.goto('/spec/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('设计与开发');
  await page.locator('.td-content').getByRole('link', { name: '架构契约', exact: true }).first().click();
  await expect(page).toHaveURL('/spec/architecture/');
  await expect(page.locator('.td-language-selector, .td-nav-version-menu, [data-td-version-menu], [data-td-compare-open]')).toHaveCount(0);
  await page.keyboard.press('x');
  await page.keyboard.press('v');
  await expect(page).toHaveURL('/spec/architecture/');
  await expect(page.locator('dialog[data-td-compare]')).toHaveCount(0);
  await page.keyboard.press('c');
  await expect(page).toHaveURL('/');
  for (const path of ['/spec/en/', '/spec/v1.8/architecture/', '/spec/v1.8/en/']) {
    expect((await page.request.get(path)).status()).toBe(404);
  }
});

test('Space, language and version open in reading order at both ends of the page', async ({ page }) => {
  // The live comment frame resizes above the footer while the pointer crosses the menu.
  await page.route('https://giscus.app/**', route => route.abort());
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/v1.8/en/' + guide);
  for (const [region, classes] of [
    [header, ['.td-nav-role-menu', '.td-site-nav__language', '.td-nav-version-menu']],
    [footer, ['.td-shell-footline__role', '.td-shell-footline__language', '.td-shell-footline__version']],
  ]) {
    const bar = page.locator(region);
    expect(await bar.evaluate((el, selectors) => Array.from(el.children)
      .map(child => selectors.findIndex(selector => child.matches(selector)))
      .filter(i => i >= 0), classes)).toEqual([0, 1, 2]);
    const space = bar.locator(classes[0]);
    const roleButton = space.getByRole('button');
    await expect(roleButton.locator('.fa-compass-drafting')).toBeVisible();
    const upwards = region === footer;
    const spaceEdge = await crossMenuSeam(page, roleButton, space.locator(upwards ? 'ul' : '.td-nav-hover-menu__pop'), upwards);
    await expect(space.getByRole('link', { name: 'SPEC' })).toHaveAttribute('href', '/spec/');
    await expect(space.locator('[aria-current="page"]')).toHaveText('Docs');
    const language = bar.locator(classes[1]);
    await expect(language.locator('.td-language-selector__trigger')).toHaveAccessibleName('Switch language: 简体中文');
    await expect(language.locator('.td-language-selector__trigger bdi')).toHaveAttribute('lang', 'zh-CN');
    const langEdge = await crossMenuSeam(page, language.locator('.td-language-selector__trigger'), language.locator('ul'), upwards);
    await expect(language.getByRole('link', { name: '简体中文', exact: true }).last()).toBeVisible();
    const version = bar.locator(classes[2]);
    const versionEdge = await crossMenuSeam(page, version.getByRole('button'), version.locator(upwards ? 'ul' : '.td-nav-hover-menu__pop'), upwards);
    for (const gap of [spaceEdge, langEdge, versionEdge]) {
      expect(Math.abs(gap - (upwards ? 0 : 8))).toBeLessThanOrEqual(1);
    }
    await expect(version.getByRole('link')).toHaveText(['v1.10', 'v1.9', 'v1.8']);
    await page.keyboard.press('Escape');
  }
  const version = page.locator(header + ' .td-nav-version-menu');
  await version.getByRole('button').focus();
  await page.keyboard.press('ArrowDown');
  await expect(version.getByRole('link', { name: 'v1.10' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/en/' + guide);
  await page.keyboard.press('x');
  await expect(page).toHaveURL('/' + guide);
});

for (const preset of ['paper', 'slate', 'github', 'ink', 'news', 'terminal']) {
  for (const mode of ['light', 'dark']) {
    test(`version Duo View in ${preset} ${mode}: panes, menu seam and accessible selection`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.emulateMedia({ colorScheme: mode, reducedMotion: 'reduce' });
      await page.addInitScript(({ preset, mode }) => {
        localStorage.setItem('td-preset', preset);
        localStorage.setItem('td-color-theme', mode);
      }, { preset, mode });
      await page.goto('/v1.8/' + (mode === 'dark' ? 'en/' : '') + guide);
      await page.keyboard.press('v');
      const dialog = page.locator('dialog[data-td-compare]');
      await expect(dialog.getByRole('switch')).toBeEnabled();
      for (const root of [page.locator('html'), ...[0, 1].map(side =>
        page.frameLocator(`iframe[data-td-compare-frame="${side}"]`).locator('html'))]) {
        await expect(root).toHaveAttribute('data-td-preset', preset);
        await expect(root).toHaveAttribute('data-bs-theme', mode);
      }
      const bar = dialog.locator('[data-td-compare-side="1"] .td-compare__pane-heading');
      const version = bar.locator('[data-td-compare-version]');
      const list = bar.getByRole('listbox');
      expect(Math.abs(await crossMenuSeam(page, version, list))).toBeLessThanOrEqual(1);
      const active = list.getByRole('option', { selected: true });
      await expect(active).toHaveText('v1.10');
      expect(await active.evaluate(el => getComputedStyle(el, '::after').borderBottomWidth)).toBe('2px');
      const { violations } = await new AxeBuilder({ page })
        .include('.td-compare__toolbar').include('.td-compare__pane-heading')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      expect(violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([]);
      await page.keyboard.press('Escape');
      await expect(list).toBeHidden();
      await expect(version).toBeFocused();
    });
  }
}

test('version Duo View sets the archived Chinese manual beside the current one and can change target language', async ({ page }) => {
  await page.goto('/v1.8/' + guide);
  await page.keyboard.press('v');
  const dialog = page.locator('dialog[data-td-compare]');
  const sync = dialog.locator('[data-td-compare-sync]');
  await expect(sync).toBeEnabled();
  await expect(dialog.locator('[data-td-compare-language]:visible, [data-td-compare-version]:visible').first())
    .toHaveAttribute('data-td-compare-language', '');
  const version = dialog.locator('[data-td-compare-version]');
  await version.click();
  await dialog.getByRole('option', { name: 'v1.10', exact: true }).click();
  const source = page.frameLocator('iframe[data-td-compare-frame="0"]');
  const target = page.frameLocator('iframe[data-td-compare-frame="1"]');
  await expect(source.locator('.td-content').first()).toContainText('github.com/pgsty/oink@v1.8.0');
  await expect(source.locator('.td-ribbon--version')).toContainText('v1.8');
  await expect(source.locator('.td-ribbon--version')).toBeHidden();
  await expect(target.locator('.td-content').first()).toContainText(currentTheme);
  await expect(target.locator('.td-ribbon--version')).toHaveCount(0);
  await expect(sync).toBeEnabled();
  await expect(target.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await dialog.locator('[data-td-compare-language]').click();
  await dialog.getByRole('option', { name: 'English' }).click();
  await expect(target.locator('html')).toHaveAttribute('lang', 'en-US');
  await expect(target.locator('.td-content').first()).toContainText(currentTheme);
  await expect(sync).toBeEnabled();
  const paths = page.frames().filter(frame => frame.url().includes('oink_compare_pane=1'))
    .map(frame => new URL(frame.url()).pathname);
  expect(paths.sort()).toEqual(['/en/' + guide, '/v1.8/' + guide]);

  await version.click();
  await page.setViewportSize({ width: 320, height: 780 });
  const compact = dialog.locator('.td-compare__mobile');
  await expect(compact.locator('[data-td-compare-language], [data-td-compare-version]').first())
    .toHaveAttribute('data-td-compare-language', '');
  const choices = compact.getByRole('listbox');
  await expect(choices).toBeInViewport({ ratio: 1 });
  await expect(choices.getByRole('option', { selected: true })).toHaveText('v1.10');
  await page.keyboard.press('Escape');
  await expect(choices).toBeHidden();
  await expect(version).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL('/v1.8/' + guide);
});

test('mobile readers enter the Chinese working copy from an English archive and search it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/v1.8/en/' + guide);
  await page.locator('[data-td-shell-drawer-open]:visible').first().click();
  const chooser = page.locator('#td-shell-sidebar [data-td-role-menu]');
  await chooser.getByRole('button').click();
  await chooser.getByRole('link', { name: 'SPEC' }).click();
  await expect(page).toHaveURL('/spec/');
  await expect(page.locator('.td-nav-role-trigger:visible')).toHaveAccessibleName(/SPEC/);
  await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'dark');
  await page.locator('[data-td-shell-search-open]:visible').first().click();
  const search = page.locator('#td-shell-search');
  await search.getByRole('combobox').fill('受众空间');
  await search.getByRole('option', { name: /角色切换与版本对照/ }).first().click();
  await expect(page).toHaveURL(/\/spec\/proposals\/roles\//);
  await expect(page.locator('.td-content .td-table-scroll').first()).toHaveAttribute('tabindex', '0');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('focused choices own letter keys, and Tab crosses between dimensions in both directions', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/v1.8/en/' + guide);
  await page.keyboard.press('v');
  const dialog = page.locator('dialog[data-td-compare]');
  await expect(dialog.getByRole('switch')).toBeEnabled();
  const language = dialog.locator('[data-td-compare-language]');
  const version = dialog.locator('[data-td-compare-version]');
  await language.focus();
  await language.press('ArrowDown');
  await page.keyboard.press('Tab');
  await expect(version).toBeFocused();
  await expect(version).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.type('v1.10');
  await expect(dialog.getByRole('option', { name: 'v1.10' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(language).toBeFocused();
  await language.press('ArrowDown');
  await version.hover();
  await expect(language).toBeFocused();
  await expect(language).toHaveAttribute('aria-expanded', 'false');
  await expect(version).toHaveAttribute('aria-expanded', 'true');
});

test.describe('at 320px on a touch screen', () => {
  test.use({ viewport: { width: 320, height: 780 }, hasTouch: true, isMobile: true });

  test('a reader can compare editions by touch with forced colors and reduced motion', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 256 });
    await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
    await page.goto('/v1.8/en/' + guide);
    await page.locator('[data-td-compare-open]').tap();
    const dialog = page.locator('dialog[data-td-compare]');
    const version = dialog.locator('[data-td-compare-version]');
    await version.tap();
    const list = dialog.getByRole('listbox', { name: 'Choose version' });
    await expect(list).toBeInViewport({ ratio: 1 });
    const selected = list.getByRole('option', { selected: true });
    expect(await selected.evaluate(el => getComputedStyle(el, '::after').borderBottomStyle)).toBe('solid');
    await list.getByRole('option', { name: 'v1.10' }).tap();
    await expect(version).toHaveAccessibleName('Choose version v1.10');
    await expect(list).toBeHidden();
    await dialog.locator('.td-compare__tab').nth(1).tap();
    const target = page.frameLocator('[data-td-compare-frame="1"]');
    await expect(target.locator('.td-content').first()).toContainText(currentTheme);
    await expect(target.locator('.td-ribbon--version')).toHaveCount(0);
    const body = await dialog.locator('[data-td-compare-side="1"] .td-compare__body').boundingBox();
    expect(body.height).toBeGreaterThanOrEqual(160);
  });

  test('footer choices stay on screen and the language link switches the same page', async ({ page }) => {
    await page.goto('/' + guide);
    const dock = page.locator(footer);
    for (const selector of ['.td-shell-footline__role', '.td-shell-footline__language', '.td-shell-footline__version']) {
      const menu = dock.locator(selector);
      const button = menu.locator('button, .td-language-selector__trigger').first();
      if (selector.endsWith('language')) await button.focus();
      else await button.tap();
      const list = menu.locator('ul');
      await expect(list).toBeVisible();
      await expect(list).toBeInViewport({ ratio: 1 });
      await page.keyboard.press('Escape');
    }
    await dock.locator('.td-language-selector__trigger').tap();
    await expect(page).toHaveURL('/en/' + guide);
  });
});

test('the SPEC reader and open mobile drawer pass accessibility checks', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 880 });
    await page.goto('/spec/');
    if (width === 390) {
      await page.locator('[data-td-shell-drawer-open]:visible').first().click();
      await page.locator('#td-shell-sidebar [data-td-role-menu] button').click();
    }
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([]);
  }
});
