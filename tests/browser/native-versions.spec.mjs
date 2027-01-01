import { expect, test } from '@playwright/test';

test('old manual keeps its language, search index and comparison panes', async ({ page }) => {
  await page.goto('/v1.8/zh/');
  await expect(page).toHaveURL(/\/v1\.8\/zh\/docs\/$/);
  await page.goto('/v1.8/zh/docs/customize/config/');
  await page.locator('[data-td-compare-open]').click();
  await expect(page.locator('[data-td-compare-sync]')).toBeEnabled();
  const panes = page.frames().filter(frame => frame.url().includes('oink_compare_pane=1'));
  expect(panes.map(frame => new URL(frame.url()).pathname).sort()).toEqual([
    '/v1.8/docs/customize/config/', '/v1.8/zh/docs/customize/config/',
  ]);
  await page.keyboard.press('Escape');
  const fetched = page.waitForResponse(response => response.url().includes('offline-search-index.v1.8.zh.'));
  await page.locator('[data-td-shell-search-open]:visible').first().click();
  const panel = page.locator('#td-shell-search');
  await panel.getByRole('combobox').fill('多版本');
  expect((await fetched).ok()).toBe(true);
  await panel.getByRole('option', { name: /多版本/ }).first().click();
  await expect(page).toHaveURL(/\/v1\.8\/zh\/docs\/customize\/versions\//);
});

test('the version menu and palette switch versions and V opens version Duo View', async ({ page }) => {
  await page.goto('/v1.8/docs/customize/versions/');
  const menu = page.locator('.td-nav-version-menu');
  await menu.getByRole('button').click();
  await menu.getByRole('link', { name: 'v1.10', exact: true }).click();
  await expect(page).toHaveURL('/docs/customize/versions/');
  await page.locator('[data-td-shell-search-open]:visible').first().click();
  const panel = page.locator('#td-shell-search');
  // The site's English version menu label (hugo.yml) names the palette choice.
  await panel.getByRole('option', { name: /Documentation versions/ }).first().click();
  await panel.getByRole('option', { name: /v1\.8/ }).click();
  await expect(page).toHaveURL(/\/v1\.8\/docs\/customize\/versions\/$/);
  await page.waitForLoadState('load');
  await page.keyboard.press('v');
  const compareDialog = page.locator('dialog[data-td-compare]');
  await expect(compareDialog).toBeVisible();
  await expect(compareDialog.locator('[data-td-compare-sync]')).toBeEnabled();
  await expect(compareDialog.locator('[data-td-compare-version]')).toBeVisible();
  await expect(compareDialog.locator('[data-td-compare-language]')).toBeVisible();
  const versionPanes = page.frames().filter(frame => frame.url().includes('oink_compare_pane=1'));
  expect(versionPanes.map(frame => new URL(frame.url()).pathname).sort()).toEqual([
    '/docs/customize/versions/', '/v1.8/docs/customize/versions/',
  ]);
  const right = page.frameLocator('iframe[data-td-compare-frame="1"]');
  await right.locator('main').click();
  await page.keyboard.press('b');
  await expect(right.locator('html')).toHaveAttribute('lang', /^zh/);
  await page.keyboard.press('v');
  await expect(right.locator('html')).toHaveAttribute('lang', /^en/);
  await page.keyboard.press('v');
  await expect(compareDialog).toBeHidden();
  const print = await page.goto('/v1.8/_print/book/');
  expect(print.status()).toBe(200);
  const chapters = page.locator('main .td-book-print-page');
  await expect(chapters.filter({ has: page.getByRole('heading', { name: /Take over the site/ }) }))
    .toContainText('Start the preview');
  await expect(chapters.filter({ has: page.getByRole('heading', { name: /Front matter patterns/ }) }))
    .toContainText('book_number');
});

test.describe('touch inside a comparison pane', () => {
  test.use({ hasTouch: true });
  for (const width of [390, 1024]) {
    test(`tapping the article closes either open selector at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/docs/customize/config/');
      await page.keyboard.press('v');
      await expect(page.locator('[data-td-compare-sync]')).toBeEnabled();
      const pane = page.locator('iframe[data-td-compare-frame]:visible').first().contentFrame();
      for (const dimension of ['version', 'language']) {
        const picker = page.locator(`dialog[data-td-compare] button[data-td-compare-${dimension}]`);
        await picker.tap();
        await expect(picker).toHaveAttribute('aria-expanded', 'true');
        await pane.locator('.td-content p').first().tap();
        await expect(picker).toHaveAttribute('aria-expanded', 'false');
      }
    });
  }
});

test('audience spaces switch with C, keep the role compass on mobile, and confine unlisted spec space', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/v1.8/docs/customize/config/');
  const roleMenu = page.locator('.td-nav-role-menu');
  await roleMenu.getByRole('button').click();
  await expect(roleMenu.getByRole('link')).toHaveText(['Docs', 'Enterprise']);
  await page.keyboard.press('Escape');
  await page.keyboard.press('c');
  await expect(page).toHaveURL('/enterprise/docs/customize/config/');
  await expect(page.locator('.td-nav-role-trigger .fa-compass-drafting')).toBeVisible();
  await expect(page.locator('.td-nav-version-menu')).toHaveCount(0);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.td-nav-role-menu .td-nav-role-trigger')).toBeVisible();

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/spec/');
  await expect(page).toHaveURL('/spec/zh/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  await expect(page.locator('#td-shell-history')).toHaveAttribute('data-td-history-scope', '/spec/');
  await expect(page.locator('.td-nav-version-menu')).toHaveCount(0);
  await expect(page.locator('nav .td-language-selector')).toHaveCount(0);
  const specRoleMenu = page.locator('.td-nav-role-menu');
  await expect(specRoleMenu.getByRole('button')).toHaveAccessibleName(/Spec/);
  await specRoleMenu.getByRole('button').click();
  await expect(specRoleMenu.getByRole('link')).toHaveText(['Docs', 'Enterprise', 'Spec']);
  await expect(specRoleMenu.locator('[aria-current="page"]')).toHaveText('Spec');
});
