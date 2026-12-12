import { expect, test } from '@playwright/test';

const source = (prefix) =>
  Array.from({ length: 12 }, (_, index) =>
    `${prefix} ${String(index + 1).padStart(2, '0')}\n`,
  ).join('');

async function expectUniqueIDs(page) {
  expect(await page.locator('[id]').evaluateAll((nodes) => {
    const ids = nodes.map((node) => node.id);
    return ids.filter((id, index) => ids.indexOf(id) !== index);
  })).toEqual([]);
}

async function viewportSize(root) {
  return root.locator('[data-td-code-viewport]').evaluate((node) => ({
    height: node.clientHeight,
    contentHeight: node.scrollHeight,
    maxHeight: getComputedStyle(node).maxHeight,
    overflowY: getComputedStyle(node).overflowY,
  }));
}

test('empty Landing titles and action labels leave named links and no empty headings', async ({ page }) => {
  await page.goto('/zh/tests/landing-fixes/');
  const cards = page.locator('#action-names');
  await expect(cards.getByRole('heading')).toHaveCount(0);
  const metrics = page.locator('#metric-actions');
  for (const [root, name] of [[cards, '安装文档'], [cards, '发行说明'], [metrics, '版本数'], [metrics, '查看发布记录']]) {
    const link = root.getByRole('link', { name, exact: true });
    await expect(link).toHaveCount(1);
    await link.focus();
    await expect(link).toBeFocused();
  }
});

for (const width of [360, 1440]) {
  test.describe(`${width}px Landing content`, () => {
    test.use({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    for (const language of ['', '/zh']) {
      test(`${language || '/en'} independent Markdown copies and expands its own code`, async ({ page }) => {
        // Exercise the real click handler in every engine without depending on
        // browser-specific clipboard permissions or the operating system clipboard.
        await page.addInitScript(() => {
          Object.defineProperty(Navigator.prototype, 'clipboard', {
            configurable: true,
            get: () => ({
              writeText: async (value) => { window.__landingCopiedText = value; },
            }),
          });
        });
        await page.goto(`${language}/tests/landing-fixes/`);
        await page.evaluate(() => document.fonts.ready);
        await expectUniqueIDs(page);
        const first = page.locator('#first-markdown [data-td-code]');
        const second = page.locator('#second-markdown [data-td-code]');
        for (const root of [first, second]) {
          await expect(root).toHaveCount(1);
          await expect(root).toHaveClass(/td-is-collapsed/);
          expect(await root.evaluate((node) => !!node.closest('.td-content'))).toBe(true);
          await expect(root.locator('[data-td-code-copy]'))
            .toHaveAttribute('data-td-code-target', await root.getAttribute('id'));
          const size = await viewportSize(root);
          expect(size.maxHeight).not.toBe('none');
          expect(size.overflowY).toBe('hidden');
          expect(size.contentHeight - size.height).toBeGreaterThan(20);
        }
        expect(await first.getAttribute('id')).not.toBe(await second.getAttribute('id'));

        await second.locator('[data-td-code-copy]').click();
        await expect.poll(() => page.evaluate(() => window.__landingCopiedText)).toBe(source('second'));
        await first.locator('[data-td-code-copy]').click();
        await expect.poll(() => page.evaluate(() => window.__landingCopiedText)).toBe(source('first'));

        const collapsed = await viewportSize(second);
        const expand = second.locator('[data-td-code-expand]');
        await expect(expand).toHaveAttribute('aria-expanded', 'false');
        await expand.click();
        await expect(expand).toHaveAttribute('aria-expanded', 'true');
        await expect(second).toHaveClass(/is-expanded/);
        await expect(first).toHaveClass(/td-is-collapsed/);
        await expect(first.locator('[data-td-code-expand]')).toHaveAttribute('aria-expanded', 'false');
        await expect.poll(async () => (await viewportSize(second)).height)
          .toBeGreaterThan(collapsed.height + 20);
        await expect.poll(async () => {
          const size = await viewportSize(second);
          return size.contentHeight - size.height;
        }).toBeLessThanOrEqual(1);
        await expand.click();
        await expect(expand).toHaveAttribute('aria-expanded', 'false');
        await expect(second).toHaveClass(/td-is-collapsed/);
        await expect.poll(async () => (await viewportSize(second)).height)
          .toBeLessThanOrEqual(collapsed.height + 1);

        await page.goto(`${language}/_print/tests/landing-fixes/`);
        await expectUniqueIDs(page);
        await expect(page.locator('[data-td-code]')).toHaveCount(2);
        await expect(page.locator('[data-td-code-copy], [data-td-code-expand]')).toHaveCount(0);
      });

      test(`${language || '/en'} stock 404 has no unavailable reading drawer`, async ({ page }) => {
        // The owning shell checker also builds this case with a root Docs
        // cascade; here the real site's error page receives responsive review.
        await page.goto(`${language}/404.html`);
        await expect(page.locator('.td-404')).toBeVisible();
        await expect(page.locator('.td-site-header')).toBeVisible();
        await expect(page.locator('#td-shell-sidebar, [data-td-shell-drawer-open]')).toHaveCount(0);
      });
    }
  });
}

for (const [language, term] of [['', 'failover'], ['/zh', '高可用']]) {
  const path = `${language}/case/doc-pg-center/`;
  test(`${language || '/en'} home links to the full PG.CENTER directory on the case page`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${language}/`);
    const directory = page.locator('[data-pgcenter-directory]');
    await expect(directory).toHaveCount(0);
    await expect(page.locator('script[src*="pgcenter-filter"], link[href*="/css/pgcenter."]')).toHaveCount(0);
    await page.locator(`#cases a[href="${path}#directory"]`).click();
    await expect(page).toHaveURL(`${path}#directory`);
    await expect(page.locator('#directory')).toBeInViewport();
    await expectUniqueIDs(page);
    const projects = directory.locator('li:visible');
    const groups = directory.locator('[data-group]:visible');
    const input = directory.getByRole('searchbox');
    await expect(input).toBeVisible();
    await expect(groups).toHaveCount(3);
    await expect(projects).toHaveCount(33);
    await expect(directory.locator('nav a[hreflang]')).toHaveCount(8);
    await expect(directory.locator('a.td-pgcenter__project[href^="https://doc.pg.center/"]')).toHaveCount(25);
    const editions = directory.locator('.td-pgcenter__editions a');
    await expect(editions).toHaveCount(35);
    await expect(directory.getByRole('link', { name: 'Pigsty v4.7' })).toHaveAttribute('href',
      `https://doc.pigsty.io/v4.7${language}/docs/`);
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await directory.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBeTruthy();
      const undersized = await editions.evaluateAll(links => links.filter(link => {
        const box = link.getBoundingClientRect();
        return box.width < 24 || box.height < 24;
      }).map(link => link.getAttribute('aria-label')));
      expect(undersized).toEqual([]);
    }
    await input.fill(`Patroni ${term}`);
    await expect(projects).toHaveCount(1);
    await expect(groups).toHaveCount(1);
    await expect(projects).toContainText('Patroni');
    await expect(directory.getByRole('status')).toContainText('1');
    await input.press('Escape');
    await expect(input).toHaveValue('');
    await input.pressSequentially('jks');
    await expect(input).toHaveValue('jks');
    await expect(page).toHaveURL(`${path}#directory`);
    await expect(projects).toHaveCount(0);
    await expect(directory.getByRole('status')).toHaveText(language ? '没有匹配的项目。' : 'No matching projects.');
    await directory.getByRole('button').click();
    await expect(input).toBeFocused();
    await expect(projects).toHaveCount(33);
    await input.fill('ＢＭ２５');
    await expect(projects).toHaveCount(1);
    await expect(projects).toContainText('pg_search');
    await page.emulateMedia({ media: 'print' });
    await expect(input).toBeHidden();
    await expect(projects).toHaveCount(33);
    await page.emulateMedia({ media: 'screen' });
    await expect(projects).toHaveCount(1);
  });

  test.describe(`${language || '/en'} PG.CENTER without scripts`, () => {
    test.use({ javaScriptEnabled: false });
    test('all projects remain readable without inert controls', async ({ page }) => {
      await page.goto(path);
      const directory = page.locator('[data-pgcenter-directory]');
      await expect(directory.locator('input')).toBeHidden();
      await expect(directory.locator('li:visible')).toHaveCount(33);
      await expect(directory.getByRole('link', { name: 'pgAdmin v9.20' })).toBeVisible();
    });
  });
}
