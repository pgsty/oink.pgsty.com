import { expect, test } from '@playwright/test';

test('keyboard can reach heading anchors and dismiss a language menu', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/docs/customize/config/');
  const anchor = page.locator('.td-content .td-heading-self-link').first();
  await anchor.focus();
  await expect(anchor).toBeFocused();
  await expect(anchor).toHaveCSS('opacity', '1');
  const menu = page.locator('.td-site-header .td-language-selector--menu');
  const trigger = menu.locator('.td-language-selector__trigger');
  await trigger.focus();
  await expect(menu.locator('ul')).toBeVisible();
  await menu.locator('ul a').first().focus();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(menu.locator('ul')).toBeHidden();
});

test('closed mobile drawer has no visible shadow and immersive pages retain utilities', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/docs/customize/config/');
  await expect(page.locator('.td-shell-sidebar__panel')).toHaveCSS('box-shadow', 'none');
  await page.goto('/blog/immersive-reading/');
  const opener = page.locator('[data-td-landing-menu-toggle]');
  await expect(opener).toBeVisible();
  await opener.click();
  const drawer = page.locator('[data-td-landing-menu]');
  await expect(drawer).toBeVisible();
  await expect(drawer.locator('.td-language-selector')).toBeVisible();
  await expect(drawer.getByRole('link', { name: /GitHub/ })).toHaveAttribute('href', 'https://github.com/pgsty/oink');
  const version = drawer.locator('[data-td-version-menu]');
  const trigger = version.locator('button');
  await expect(trigger).toBeVisible();
  await trigger.click();
  await expect(version.getByRole('list')).toBeVisible();
  await expect(drawer).toBeVisible();
  await version.locator('a').first().focus();
  await page.keyboard.press('Escape');
  await expect(version.getByRole('list')).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(drawer).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(opener).toBeFocused();
});

test('the bottom-bar version menu toggles and dismisses without a dropdown library', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/docs/customize/config/');
  expect(await page.evaluate(() => typeof window.bootstrap)).toBe('undefined');
  const version = page.locator('.td-shell-footline__right [data-td-version-menu]');
  const trigger = version.locator('.td-version-menu__title');
  const list = version.getByRole('list');
  await trigger.scrollIntoViewIfNeeded();
  await expect(list).toBeHidden();
  await trigger.click();
  await expect(list).toBeVisible();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  // The list ends at the trigger's edge of the dock and stays in the viewport.
  const [triggerBox, listBox] = await Promise.all([trigger.boundingBox(), list.boundingBox()]);
  expect(listBox.y + listBox.height).toBeLessThanOrEqual(triggerBox.y + 1);
  expect(Math.abs(listBox.x + listBox.width - (triggerBox.x + triggerBox.width))).toBeLessThanOrEqual(1);
  expect(listBox.x).toBeGreaterThanOrEqual(0);
  await trigger.press('ArrowDown');
  await expect(list.getByRole('link').first()).toBeFocused();
  await trigger.press('ArrowUp');
  await expect(list.getByRole('link').last()).toBeFocused();
  // A press elsewhere dismisses it before any click arrives: iOS sends none
  // for a tap on plain content. The next click opens it again.
  await page.locator('#td-main-content').dispatchEvent('pointerdown');
  await expect(list).toBeHidden();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await trigger.click();
  await expect(list).toBeVisible();
  await trigger.click();
  await expect(list).toBeHidden();
});

test.describe('phone touch', () => {
  test.use({ viewport: { width: 360, height: 890 }, isMobile: true, hasTouch: true });

  test('drawer delivers the tap after an open version list to Appearance or Search', async ({ page }) => {
    await page.goto('/blog/immersive-reading/');
    const opener = page.locator('[data-td-landing-menu-toggle]');
    const drawer = page.locator('[data-td-landing-menu]');
    const version = drawer.locator('[data-td-version-menu] button');
    await opener.tap();
    await version.tap();
    await expect(version).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(version).toBeFocused();
    await expect(drawer).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await opener.tap();
    await version.tap();
    const appearance = drawer.locator('[data-td-appearance-trigger]');
    await appearance.tap();
    await expect(drawer.getByRole('dialog')).toBeVisible();
    await expect(version).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press('Escape');
    await expect(appearance).toBeFocused();
    await version.tap();
    await drawer.locator('[data-td-shell-search-open]').tap();
    await expect(page.locator('#td-shell-search')).toBeVisible();
    await expect(drawer).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(opener).toBeFocused();
  });
});

test('hover and activation on the sticky version trigger preserve the reading position', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/docs/customize/config/');
  await page.evaluate(async () => {
    await document.fonts.ready;
    window.scrollTo({ top: 1800, behavior: 'instant' });
  });
  const trigger = page.locator('.td-nav-version-menu button');
  const box = await trigger.boundingBox();
  const center = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(...center);
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await page.mouse.click(...center);
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  expect(await page.evaluate(() => scrollY)).toBe(1800);
});

for (const direction of ['ltr', 'rtl']) {
  test(`a lone footer version control keeps long labels and the last link reachable (${direction})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.route('https://giscus.app/**', route => route.abort());
    await page.goto('/docs/customize/config/');
    await page.locator('html').evaluate((root, dir) => { root.dir = dir; }, direction);
    const version = page.locator('.td-shell-footline__version');
    await version.evaluate(wrapper => {
      wrapper.parentElement.replaceChildren(wrapper);
      const list = wrapper.querySelector('ul');
      const item = list.querySelector('a').closest('li');
      for (let index = 0; index < 40; index++) list.append(item.cloneNode(true));
      item.querySelector('a').textContent = 'PostgreSQL'.repeat(20);
    });
    await version.getByRole('button').click();
    const list = version.getByRole('list');
    const box = await list.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    expect(await list.evaluate(node => node.scrollWidth)).toBe(await list.evaluate(node => node.clientWidth));
    await list.getByRole('link').last().focus();
    await expect(list.getByRole('link').last()).toBeInViewport();
  });
}

test('Book TOC and component lists keep their own spacing', async ({ page }) => {
  await page.goto('/book/');
  const toc = page.locator('.td-book-toc ol').first();
  await expect(toc).toHaveCSS('list-style-type', 'none');
  await page.goto('/tests/filetree-wrap/');
  const item = page.locator('.td-filetree__item').first();
  await expect(item).toHaveCSS('margin-bottom', '0px');
});

test('Landing uses fluid section spacing and print links remain underlined', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/tests/landing-fixes/');
  const padding = await page.locator('.td-landing-section').first().evaluate(node => parseFloat(getComputedStyle(node).paddingTop));
  expect(padding).toBeGreaterThan(90);
  await page.goto('/_print/docs/customize/config/');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.td-content p a').first()).toHaveCSS('text-decoration-line', 'underline');
});

test('Chinese release pagination is a localized navigation landmark', async ({ page }) => {
  await page.goto('/zh/release/');
  await page.locator('[data-td-blog-index-toggle]').click();
  const pager = page.getByRole('navigation', { name: '分页导航', exact: true });
  await expect(pager).toBeVisible();
  await expect(pager.getByRole('link', { name: '下一页', exact: true })).toBeVisible();
  await expect(pager.getByRole('button')).toHaveCount(0);
});

test('Expo keeps its narrow and wide introduction widths with a site-wide lead rule', async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 900 });
  await page.goto('/expo/');
  await page.evaluate(() => document.fonts.ready);
  const lead = page.locator('.td-expo-content > .lead');
  const measure65ch = () => lead.evaluate(node => {
    const ruler = node.appendChild(document.createElement('span'));
    ruler.style.maxWidth = '65ch';
    const width = getComputedStyle(ruler).maxWidth;
    ruler.remove();
    return width;
  });
  const project = page.locator('link[rel="stylesheet"][href*="/css/project."]');
  await project.evaluate(link => link.sheet.insertRule('.lead { max-width: 24rem }', link.sheet.cssRules.length));
  await expect(lead).toHaveCSS('max-width', await measure65ch());
  await page.setViewportSize({ width: 992, height: 900 });
  await expect(lead).toHaveCSS('max-width', '100%');
  await lead.evaluate(node => node.parentElement.classList.remove('td-content'));
  await expect(lead).toHaveCSS('max-width', await measure65ch());
  await lead.evaluate(node => node.parentElement.classList.add('td-content'));
  await project.evaluate(link => link.sheet.insertRule('.td-expo-content > .lead { max-width: 420px }', link.sheet.cssRules.length));
  await expect(lead).toHaveCSS('max-width', '420px');
});

test('project.css can underline interactive Landing heading links', async ({ page }) => {
  await page.goto('/tests/landing-code-focus/');
  const heading = page.locator('#plain-lines .td-landing-section__head a');
  await page.locator('link[rel="stylesheet"][href*="/css/project."]').evaluate(link => {
    link.sheet.insertRule('.td-landing-section__head a { text-decoration-line: underline }', link.sheet.cssRules.length);
  });
  await heading.hover();
  await expect(heading).toHaveCSS('text-decoration-line', 'underline');
  await page.mouse.down();
  await expect(heading).toHaveCSS('text-decoration-line', 'underline');
  await page.mouse.move(0, 0);
  await page.mouse.up();
  await heading.focus();
  await expect(heading).toHaveCSS('text-decoration-line', 'underline');
});

test('Landing heading interactions and printed body links keep their decoration', async ({ page }) => {
  for (const [path, focusedDecoration] of [
    ['/tests/landing-code-focus/', 'none'],
    ['/tests/landing-code-shell/', 'underline'],
  ]) {
    await page.goto(path);
    const heading = page.locator('#plain-lines .td-landing-section__head a');
    await expect(heading).toHaveCSS('text-decoration-line', 'underline');
    await heading.hover();
    await expect(heading).toHaveCSS('text-decoration-line', focusedDecoration);
    await heading.focus();
    await expect(heading).toHaveCSS('text-decoration-line', focusedDecoration);
    await page.locator('html').evaluate(root => root.setAttribute('data-bs-theme', 'dark'));
    expect(await page.locator('.td-landing-landing').evaluate(el =>
      getComputedStyle(el).getPropertyValue('--td-terminal').trim())).toBe('#121110');
  }
  await page.emulateMedia({ media: 'print' });
  // A shell may supply a document-wide print rule after chrome and landing.
  await page.addStyleTag({ content: '@media print { a { text-decoration: underline } }' });
  await expect(page.locator('#capability-code a').first()).toHaveCSS('text-decoration-line', 'none');
  await expect(page.locator('#plain-lines .td-landing-section__head a')).toHaveCSS('text-decoration-line', 'underline');
  for (const path of ['/tests/landing-fixes/', '/_print/tests/landing-fixes/']) {
    await page.goto(path);
    await expect(page.locator('#first-markdown .td-content p a')).toHaveCSS('text-decoration-line', 'underline');
  }
});
