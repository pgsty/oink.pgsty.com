import { expect, test } from '@playwright/test';

const componentsPath = '/docs/components/';
const badgePath = `${componentsPath}badge/`;
const kbdPath = `${componentsPath}kbd/`;
const fieldsPath = `${componentsPath}fields/`;
const fileTreePath = `${componentsPath}filetree/`;
const imageZoomPath = `${componentsPath}image/`;
const galleryPath = `${componentsPath}gallery/`;
const layoutPath = `${componentsPath}callout/`;
const asciinemaPath = `${componentsPath}asciinema/`;

test.describe('Print table browser previews', () => {
  for (const language of ['', '/zh']) {
    for (const width of [360, 1440]) {
      test(`${language || 'en'} tables stay contained at ${width}px and expand for print`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`${language}/_print/tests/print-tables/`);
        await page.evaluate(() => document.fonts.ready);
        const table = page.locator('.td-table-scroll');
        await expect(table).toHaveAttribute('tabindex', '0');
        await expect(table).toHaveAttribute('role', 'region');
        await expect(table).toHaveAttribute('aria-label', /.+/);
        await expect(table.locator('tbody tr')).toHaveCount(2);
        const geometry = await table.evaluate((el) => ({
          pageWidth: document.documentElement.scrollWidth,
          viewport: innerWidth,
          overflow: getComputedStyle(el).overflowX,
          scrollable: el.scrollWidth > el.clientWidth,
        }));
        expect(geometry.pageWidth).toBeLessThanOrEqual(geometry.viewport + 1);
        expect(geometry.overflow).toBe('auto');
        if (width === 360) {
          expect(geometry.scrollable).toBe(true);
          await page.locator('#before-table').click();
          await page.keyboard.press('Tab');
          await expect(table).toBeFocused();
          // Retry real keys while WebKit completes its automatic focus scroll.
          await expect.poll(async () => {
            await page.keyboard.press('ArrowRight');
            return table.evaluate((el) => el.scrollLeft);
          }).toBeGreaterThan(0);
        }
        await page.emulateMedia({ media: 'print' });
        const printStyle = await table.evaluate((el) => ({
          overflow: getComputedStyle(el).overflowX,
          maxWidth: getComputedStyle(el).maxWidth,
        }));
        expect(printStyle).toEqual({ overflow: 'visible', maxWidth: 'none' });
        await expect(page.locator('#after-table')).toBeVisible();
      });
    }
  }
});

async function gridColumnCount(grid) {
  return grid.evaluate(
    (element) =>
      getComputedStyle(element).gridTemplateColumns.split(/\s+/).filter(Boolean)
        .length,
  );
}

test.describe('Everyday content primitive guides', () => {
  test('Gallery and Image Zoom do not raise page errors', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));

    await page.goto(imageZoomPath, { waitUntil: 'domcontentloaded' });
    await page.locator('.td-figure .td-image-zoom__trigger').first().click();
    await page.locator('[data-td-image-zoom-close]').click();

    await page.goto(galleryPath, { waitUntil: 'domcontentloaded' });
    const firstGallery = page.locator('ul.td-gallery').first();
    await expect(firstGallery.locator('> li')).toHaveCount(2);
    await expect(firstGallery.locator('> li img')).toHaveCount(2);

    expect(errors).toEqual([]);
  });

  test('overview links to every guide and examples render semantically', async ({
    page,
  }) => {
    await page.goto(componentsPath, { waitUntil: 'domcontentloaded' });
    for (const path of [
      badgePath,
      kbdPath,
      fieldsPath,
      fileTreePath,
      imageZoomPath,
      galleryPath,
    ]) {
      await expect(
        page.locator(`#td-main-content a[href="${path}"]`).first(),
      ).toBeVisible();
    }

    await page.goto(badgePath, { waitUntil: 'domcontentloaded' });
    const badges = page.locator('#td-main-content .td-badge');
    await expect(badges.first()).toBeVisible();
    await expect(badges.filter({ hasText: 'Beta' })).toHaveClass(
      /td-badge--warning/,
    );
    await expect(badges.filter({ hasText: 'Deprecated' })).toHaveClass(
      /td-badge--danger/,
    );
    await expect(badges.filter({ hasText: 'v0.5' }).first()).toHaveAttribute(
      'href',
      '/blog/',
    );

    await page.goto(kbdPath, { waitUntil: 'domcontentloaded' });
    const keySequence = page
      .locator('#td-main-content .td-kbd-sequence')
      .first();
    await expect(keySequence.locator('kbd')).toHaveCount(2);
    await expect(keySequence.locator('kbd').nth(0)).toHaveText('Ctrl');
    await expect(keySequence.locator('kbd').nth(1)).toHaveText('K');

    await page.goto(fieldsPath, { waitUntil: 'domcontentloaded' });
    // The table form (`{.fields}`) and the shortcode form both render the same
    // definition-list markup: a labelled container holding a <dl>, never a
    // surviving <table>. Only the shortcode form carries block-level bodies.
    const tableFields = page.locator('#zoom-params.td-fields');
    await expect(tableFields).toHaveCount(1);
    await expect(tableFields.locator('.td-fields__label')).toHaveText('params.ui');
    await expect(tableFields.locator('dl')).toHaveCount(1);
    await expect(tableFields.locator('table')).toHaveCount(0);
    await expect(tableFields).toHaveAttribute('id', 'zoom-params');

    const shortcodeFields = page.locator('.td-fields').filter({
      has: page.getByText('Common pig flags', { exact: true }),
    });
    await expect(shortcodeFields).toHaveCount(1);
    await expect(shortcodeFields.locator('dl')).toHaveCount(1);
    await expect(shortcodeFields.locator('table')).toHaveCount(0);
    await expect(shortcodeFields.locator('dt')).toHaveCount(3);
    await expect(shortcodeFields.locator('dd')).toHaveCount(3);
    // A field body is block-level Markdown: this one holds a code block.
    await expect(shortcodeFields.locator('dd pre').first()).toBeVisible();

    await page.goto(fileTreePath, { waitUntil: 'domcontentloaded' });
    // FileTree is the ```filetree fence: a panel with a title bar, native
    // <details> directories, an aligned comment column, no tree role, no JS.
    const fileTree = page
      .locator('#td-main-content .td-filetree')
      .filter({ hasText: 'the content directory' })
      .first();
    await expect(fileTree).toBeVisible();
    await expect(fileTree.locator('[role="tree"]')).toHaveCount(0);
    await expect(fileTree.locator('.td-filetree__title')).toHaveText(
      'the content directory',
    );
    await expect(fileTree.locator('details')).toHaveCount(5);
    await expect(fileTree.locator('details[open]')).toHaveCount(3);
    await expect(fileTree).toContainText('the documentation tree');
    // components/ carries {open=false}. Pin it by position: a `:not([open])`
    // locator would re-resolve to the next closed directory after the click.
    const collapsed = fileTree.locator('details').nth(2);
    await expect(collapsed).toContainText('components/');
    await expect(collapsed).not.toHaveAttribute('open', '');
    await expect(collapsed.locator('ul')).toBeHidden();
    // The comment-column splitter sits over the middle of the row, so click the
    // name side rather than the summary's centre.
    await collapsed.locator('> summary').click({ position: { x: 24, y: 12 } });
    await expect(collapsed).toHaveAttribute('open', '');
    await expect(collapsed.locator('ul')).toBeVisible();
    // Comment column starts at the same x on every row.
    const commentLefts = await fileTree
      .locator('.td-filetree__comment')
      .evaluateAll((cells) =>
        cells
          .filter((cell) => cell.textContent.trim())
          .map((cell) => Math.round(cell.getBoundingClientRect().left)),
      );
    expect(new Set(commentLefts).size).toBe(1);
    // Long names truncate inside the name column instead of overflowing.
    const truncationTree = page
      .locator('#td-main-content .td-filetree')
      .filter({ hasText: 'truncation in both columns' })
      .first();
    const longName = truncationTree
      .locator('.td-filetree__name', {
        hasText: 'a-deliberately-long-runbook-filename',
      })
      .first();
    const nameBox = await longName.evaluate((el) => ({
      overflow: getComputedStyle(el).textOverflow,
      clipped: el.scrollWidth > el.clientWidth,
      title: el.getAttribute('title'),
    }));
    expect(nameBox.overflow).toBe('ellipsis');
    expect(nameBox.clipped).toBe(true);
    expect(nameBox.title).toContain('a-deliberately-long-runbook-filename');
    const treeFonts = await fileTree.evaluate((tree) => ({
      tree: getComputedStyle(tree).fontFamily,
      body: getComputedStyle(document.body).fontFamily,
    }));
    expect(treeFonts.tree).not.toBe(treeFonts.body);
    // Icons are Font Awesome glyphs: a folder pair for directories, markdown for .md.
    await expect(
      fileTree.locator('.td-filetree__icon--dir .fa-folder-open').first(),
    ).toBeVisible();
    await expect(fileTree.locator('.fa-markdown').first()).toBeAttached();

    await page.goto(galleryPath, { waitUntil: 'domcontentloaded' });
    const gallery = page.locator('#td-main-content ul.td-gallery').first();
    await expect(gallery.locator(':scope > li')).toHaveCount(2);
    await expect(gallery.locator('img')).toHaveCount(2);
    await expect(gallery.locator('img').first()).toHaveAttribute(
      'alt',
      "OINK's default documentation shell",
    );
    // The shortest-form gallery carries no descriptions; the next one does.
    const describedGallery = page
      .locator('#td-main-content ul.td-gallery')
      .nth(1);
    await expect(describedGallery).toContainText(
      'The default shell: sidebar, article, table of contents',
    );
  });

  test('gallery breakpoints and long content stay within the viewport', async ({
    page,
  }) => {
    // `ul.td-gallery` is an auto-fit grid: the column count only shrinks as the
    // viewport narrows, down to a single column on a phone-sized screen.
    const cases = [
      { width: 1200, minColumns: 2 },
      { width: 700, minColumns: 1 },
      { width: 500, minColumns: 1, maxColumns: 1 },
    ];
    let previousColumns = Number.POSITIVE_INFINITY;

    for (const { width, minColumns, maxColumns } of cases) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(galleryPath, { waitUntil: 'domcontentloaded' });
      const grid = page.locator('#td-main-content ul.td-gallery').first();
      const columns = await gridColumnCount(grid);
      expect(columns).toBeGreaterThanOrEqual(minColumns);
      expect(columns).toBeLessThanOrEqual(maxColumns ?? previousColumns);
      previousColumns = columns;

      for (const { path, selector } of [
        { path: galleryPath, selector: 'ul.td-gallery' },
        { path: fieldsPath, selector: '.td-fields' },
        { path: fileTreePath, selector: '.td-filetree' },
      ]) {
        await page.goto(path, { waitUntil: 'domcontentloaded' });
        const overflow = await page.locator(selector).evaluateAll((elements) =>
          elements.map((element) => ({
            className: element.className,
            clientWidth: element.clientWidth,
            scrollWidth: element.scrollWidth,
            right: element.getBoundingClientRect().right,
            viewport: document.documentElement.clientWidth,
            // Gallery / Fields never overflow; FileTree truncates in place.
            scrolls: ['auto', 'scroll'].includes(
              getComputedStyle(element).overflowX,
            ),
          })),
        );
        expect(
          overflow.filter(
            ({ clientWidth, scrollWidth, right, viewport, scrolls }) =>
              (!scrolls && scrollWidth > clientWidth + 1) ||
              right > viewport + 1,
          ),
          `${path} overflowed at ${width}px`,
        ).toEqual([]);
      }
    }
  });

  test('Gallery items grow again after a live viewport resize', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 900 });
    await page.goto(galleryPath, { waitUntil: 'domcontentloaded' });
    const item = page.locator('#td-main-content ul.td-gallery > li').first();
    const image = item.locator('img');

    const narrow = await item.evaluate(
      (element) => element.getBoundingClientRect().width,
    );
    await page.setViewportSize({ width: 500, height: 900 });
    await expect
      .poll(() =>
        item.evaluate((element) => element.getBoundingClientRect().width),
      )
      .toBeGreaterThan(narrow + 50);

    const widths = await item.evaluate((element) => ({
      item: element.getBoundingClientRect().width,
      image: element.querySelector('img').getBoundingClientRect().width,
    }));
    expect(Math.abs(widths.item - widths.image)).toBeLessThan(25);
    await expect(image).toHaveAttribute('loading', 'lazy');
  });

  test('Image Zoom opens and closes through every supported control', async ({
    page,
  }) => {
    await page.goto(imageZoomPath, { waitUntil: 'domcontentloaded' });
    const trigger = page.locator('.td-figure .td-image-zoom__trigger').first();
    const dialog = page.locator('[data-td-image-zoom-dialog]');
    const close = dialog.locator('[data-td-image-zoom-close]');
    const preview = dialog.locator('[data-td-image-zoom-image]');
    const caption = dialog.locator('[data-td-image-zoom-caption]');
    const sourceCaption = await trigger
      .locator('xpath=ancestor::figure[1]')
      .locator('figcaption')
      .innerText();
    expect(sourceCaption).not.toBe('');

    await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    await trigger.click();
    await expect.poll(() => dialog.evaluate((node) => node.open)).toBe(true);
    await expect(close).toBeFocused();
    await expect(preview).toHaveAttribute('src', /release-note\.webp$/);
    await expect(caption).toHaveText(sourceCaption);
    await page.keyboard.press('Escape');
    await expect.poll(() => dialog.evaluate((node) => node.open)).toBe(false);
    await expect(trigger).toBeFocused();

    await trigger.press('Enter');
    await expect.poll(() => dialog.evaluate((node) => node.open)).toBe(true);
    await close.click();
    await expect.poll(() => dialog.evaluate((node) => node.open)).toBe(false);
    await expect(trigger).toBeFocused();

    await trigger.press('Space');
    await expect.poll(() => dialog.evaluate((node) => node.open)).toBe(true);
    await dialog.dispatchEvent('pointerdown', { pointerType: 'mouse' });
    await dialog.dispatchEvent('click');
    await expect.poll(() => dialog.evaluate((node) => node.open)).toBe(false);
    await expect(trigger).toBeFocused();
  });

  test('Image Zoom groups visible article images across headings and restores the entry', async ({ page }) => {
    await page.goto('/tests/image-groups/');
    const dialog = page.locator('[data-td-image-zoom-dialog]');
    const image = dialog.locator('img');
    const position = dialog.locator('[data-td-image-zoom-position]');
    const prev = dialog.getByRole('button', { name: 'Previous image' });
    const next = dialog.getByRole('button', { name: 'Next image' });
    const trigger = page.locator('.td-image-zoom__trigger:has(img[alt="Middle"])');
    await expect(page.locator('.td-image-zoom__trigger :is([alt="Ignore"],[alt="Decorative"],[alt=""],[alt="Visit"])')).toHaveCount(0);
    await trigger.click();
    await expect(position).toHaveText('2 / 3');
    await prev.click();
    await expect(prev).toHaveAttribute('aria-disabled', 'true');
    await expect(image).toHaveAttribute('src', '/images/oink.webp');
    await expect(dialog.getByRole('status')).toHaveText('1 / 3 · Start · First caption');
    await page.keyboard.press('ArrowLeft');
    await expect(position).toHaveText('1 / 3');
    await page.keyboard.press('ArrowRight');
    await expect(dialog.locator('figcaption')).toBeHidden();
    await next.click();
    await expect(next).toHaveAttribute('aria-disabled', 'true');
    await page.keyboard.press('ArrowRight');
    await expect(position).toHaveText('3 / 3');
    await expect(image).toHaveAttribute('alt', 'End');
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await page.locator('details > summary').filter({ hasText: 'Extra' }).click();
    await trigger.click();
    await expect(position).toHaveText('3 / 4');
    await prev.click();
    await expect(image).toHaveAttribute('alt', 'Extra');
    await dialog.locator('[data-td-image-zoom-close]').click();
    await expect(trigger).toBeFocused();
  });

  test('Image Zoom keeps each gallery separate, including singletons and RTL arrows', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('/tests/image-groups/');
    const dialog = page.locator('[data-td-image-zoom-dialog]');
    const gallery = page.locator('.td-gallery');
    const trigger = gallery.first().locator('.td-image-zoom__trigger').first();
    const position = dialog.locator('[data-td-image-zoom-position]');
    await expect(gallery.first().locator('.td-image-zoom__trigger')).toHaveCount(2);
    await trigger.click();
    await expect(position).toHaveText('1 / 2');
    await expect(dialog.locator('figcaption')).toHaveText('Alpha & Omega');
    await expect(dialog.locator('[data-td-image-zoom-next]')).toHaveAttribute('aria-keyshortcuts', 'ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(dialog.locator('figcaption')).toHaveText('Bravo');
    await expect(dialog.locator('img')).toHaveAttribute('alt', 'B');
    await expect(position).toHaveText('2 / 2');
    await expect.poll(() => dialog.locator('img').evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
    expect(await dialog.locator('.td-image-zoom__surface').evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    const box = await dialog.locator('.td-image-zoom__surface').boundingBox();
    expect(Math.abs(box.x + box.width / 2 - 160)).toBeLessThan(1);
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    // Bring lazy thumbnails into WebKit's loading range before clicking.
    await gallery.last().scrollIntoViewIfNeeded();
    await gallery.last().locator('.td-image-zoom__trigger').click();
    await expect(position).toBeHidden();
    await expect(dialog.locator('figcaption')).toBeHidden();
    await page.keyboard.press('ArrowLeft');
    await expect(dialog.locator('img')).toHaveAttribute('alt', 'Single');
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
    await trigger.press('Enter');
    await expect(position).toHaveText('1 / 2');
    await page.keyboard.press('ArrowLeft');
    await expect(position).toHaveText('2 / 2');
    await page.keyboard.press('ArrowRight');
    await expect(position).toHaveText('1 / 2');
    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
    await expect(dialog).not.toBeVisible();
  });

  for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }, { width: 844, height: 390 }]) {
    test(`Image Zoom steps through cards without moving its controls at ${viewport.width}x${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('/tests/image-steps/');
      const dialog = page.locator('[data-td-image-zoom-dialog]');
      const image = dialog.locator('img');
      const position = dialog.locator('[data-td-image-zoom-position]');
      await page.locator('.td-image-zoom__trigger').first().click();
      await expect(position).toHaveText('1 / 4');
      // A locator would follow a moving button. A reader's pointer does not.
      const box = await dialog.locator('[data-td-image-zoom-next]').boundingBox();
      const next = [box.x + box.width / 2, box.y + box.height / 2];
      for (const alt of ['Small', 'Quoted', 'Last']) {
        await page.mouse.click(...next);
        await expect(image).toHaveAttribute('alt', alt);
        await expect.poll(() => image.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
      }
      await page.mouse.click(...next);
      await expect(dialog).toBeVisible();
      await expect(position).toHaveText('4 / 4');
      expect(await dialog.locator('.td-image-zoom__surface').evaluate(
        el => Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight))).toBeLessThanOrEqual(1);
    });
  }

  test('Image Zoom recomputes the active tab and includes a distant lazy photo', async ({ page }) => {
    await page.goto('/tests/image-tabs/');
    const dialog = page.locator('[data-td-image-zoom-dialog]');
    const distant = page.locator('.td-image-zoom__trigger img[alt="Distant photo"]');
    await expect(distant).toBeAttached();
    expect(await distant.evaluate(img => img.getBoundingClientRect().top > innerHeight && !img.naturalWidth)).toBe(true);
    for (const panel of ['First', 'Second']) {
      await page.getByRole('tab', { name: `${panel} panel` }).click();
      await page.locator(`.td-image-zoom__trigger img[alt="${panel} photo"]`).click();
      await expect(dialog.locator('img')).toHaveAttribute('alt', `${panel} photo`);
      await expect(dialog.locator('[data-td-image-zoom-position]')).toHaveText('1 / 2');
      await page.keyboard.press('ArrowRight');
      await expect(dialog.locator('img')).toHaveAttribute('alt', 'Distant photo');
      await page.keyboard.press('Escape');
      await expect(dialog).not.toBeVisible();
    }
  });

  for (const viewport of [{ width: 320, height: 568 }, { width: 844, height: 390 }]) {
    test(`Image Zoom keeps controls visible and resets long captions at ${viewport.width}x${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('/tests/image-groups/');
      const gallery = page.locator('.td-gallery').first();
      await gallery.locator('.td-gallery__description').evaluateAll(nodes => {
        for (const node of nodes) node.textContent = 'Long caption. '.repeat(100);
      });
      await gallery.locator('.td-image-zoom__trigger').first().click();
      const dialog = page.locator('[data-td-image-zoom-dialog]');
      const figure = dialog.locator('figure');
      const next = dialog.locator('[data-td-image-zoom-next]');
      await dialog.locator('img').evaluate(img => img.decode());
      await figure.focus();
      await figure.evaluate(el => { el.scrollTop = el.scrollHeight; });
      expect(await figure.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
      await expect(next).toBeInViewport({ ratio: 1 });
      await expect(dialog.locator('[data-td-image-zoom-close]')).toBeInViewport({ ratio: 1 });
      await page.keyboard.press('ArrowRight');
      await expect(dialog.locator('img')).toHaveAttribute('alt', 'B');
      await dialog.locator('img').evaluate(img => img.decode());
      await expect(dialog.locator('img')).toBeInViewport();
      await expect(figure).toHaveJSProperty('scrollTop', 0);
      expect(await figure.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    });
  }

  test('Image Zoom stays navigable when a full image fails and rapid steps change the source', async ({ page }) => {
    await page.goto('/tests/image-groups/');
    const trigger = page.locator('.td-image-zoom__trigger:has(img[alt="Start"])');
    await page.route('**/unavailable.webp', route => route.abort());
    await trigger.locator('img').evaluate(img => { img.dataset.tdImageZoom = '/unavailable.webp'; });
    const dialog = page.locator('[data-td-image-zoom-dialog]');
    const image = dialog.locator('img');
    await trigger.click();
    await expect.poll(() => image.evaluate(img => img.complete && !img.naturalWidth)).toBe(true);
    await expect(image).toHaveAttribute('alt', 'Start');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    await expect(image).toHaveAttribute('alt', 'Middle');
    await expect.poll(() => image.evaluate(img => img.currentSrc)).toContain('/images/docsy.webp');
    await expect.poll(() => image.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
    await expect(dialog.getByRole('status')).toHaveText('2 / 3 · Middle');
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  });

  test('linked images stay links and unrelated pages omit the Zoom runtime', async ({
    page,
    request,
  }) => {
    await page.goto(imageZoomPath, { waitUntil: 'domcontentloaded' });
    const linkedImage = page.getByAltText('Go to the highlights page');
    await expect(linkedImage.locator('xpath=..')).toHaveAttribute(
      'href',
      '/docs/about/features/',
    );
    await expect(linkedImage.locator('xpath=ancestor::button')).toHaveCount(0);
    await expect(linkedImage).not.toHaveAttribute(
      'data-td-image-zoom-ready',
      '',
    );

    const zoomChunkURL = await page
      .locator('script[src*="/js/chunks/image-zoom."]')
      .getAttribute('src');
    const zoomChunk = await (
      await request.get(zoomChunkURL)
    ).text();
    expect(zoomChunk).toContain('data-td-image-zoom-dialog');

    await page.goto('/docs/customize/config/', {
      waitUntil: 'domcontentloaded',
    });
    await expect(page.locator('[data-td-image-zoom-dialog]')).toHaveCount(0);
    await expect(
      page.locator('script[src*="/js/chunks/image-zoom."]'),
    ).toHaveCount(0);
  });

  for (const prefix of ['', '/zh']) {
    for (const guide of ['image', 'gallery']) {
      test(`Image Zoom keeps ${prefix || 'English'} ${guide} copies free of UI hints`, async ({
        page,
        context,
      }) => {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await page.goto(`${prefix}${componentsPath}${guide}/`, {
          waitUntil: 'domcontentloaded',
        });
        const triggers = page.locator('.td-image-zoom__trigger:visible');
        await expect(triggers.first()).toBeVisible();
        const openLabel = await page
          .locator('[data-td-image-zoom-dialog]')
          .getAttribute('data-td-open-label');
        for (const trigger of await triggers.all()) {
          const alt = await trigger.locator('img').getAttribute('alt');
          await expect(trigger).toHaveAccessibleName(`${alt} ${openLabel}`);
        }

        // Copy the real rendered article, including plain images, figures,
        // Gallery items, decorative images, and linked images. Inspect both
        // clipboard formats: rich editors can discard all OINK styling.
        const expected = await page.locator('#td-main-content').evaluate((main) => {
          const range = document.createRange();
          range.selectNodeContents(main);
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          return {
            images: Array.from(main.querySelectorAll('img'))
              .filter((image) => image.checkVisibility())
              .map((image) => ({ src: image.src, alt: image.alt })),
            captions: Array.from(main.querySelectorAll('figcaption'))
              .filter((caption) => caption.checkVisibility())
              .map((caption) => caption.textContent.trim()),
          };
        });
        await page.keyboard.press('ControlOrMeta+c');
        const copied = await page.evaluate(async () => {
          const items = await navigator.clipboard.read();
          const item = items.find((entry) => entry.types.includes('text/html'));
          const html = await (await item.getType('text/html')).text();
          const document = new DOMParser().parseFromString(html, 'text/html');
          return {
            plain: await navigator.clipboard.readText(),
            // textContent models an editor retaining the text but removing
            // class/style attributes or unwrapping unknown elements.
            richText: document.body.textContent,
            images: Array.from(document.querySelectorAll('img'), (image) => ({
              src: image.src,
              alt: image.alt,
            })),
          };
        });
        expect(copied.plain).not.toContain(openLabel);
        expect(copied.richText).not.toContain(openLabel);
        expect(copied.images).toEqual(expected.images);
        // Chromium may serialize spaces between inline caption spans as NBSP.
        const normalize = (text) => text.replace(/\s+/g, ' ').trim();
        for (const caption of expected.captions) {
          expect(normalize(copied.plain)).toContain(normalize(caption));
          expect(normalize(copied.richText)).toContain(normalize(caption));
        }
      });
    }
  }

  test('content remains complete without JavaScript', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    try {
      await page.goto(galleryPath, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('.td-image-zoom__trigger')).toHaveCount(0);
      const firstList = page.locator('#td-main-content ul.td-gallery').first();
      await expect(firstList.locator('> li')).toHaveCount(2);
      await expect(firstList.locator('img')).toHaveCount(2);
      await expect(firstList.locator('> li').first()).toBeVisible();
      await expect(
        page.locator('#td-main-content ul.td-gallery').nth(1),
      ).toContainText(
        'The default shell: sidebar, article, table of contents',
      );
    } finally {
      await context.close();
    }
  });

  test('content remains complete when native dialog is unavailable', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'HTMLDialogElement', {
        configurable: true,
        value: undefined,
      });
    });
    await page.goto(imageZoomPath, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.td-image-zoom__trigger')).toHaveCount(0);
    await expect(page.locator('.td-figure img')).toHaveCount(6);
    await expect(page.locator('.td-figure figcaption')).toHaveCount(6);
  });

  test('folded callouts keep a balanced summary row', async ({ page }) => {
    await page.goto(layoutPath, { waitUntil: 'domcontentloaded' });
    const folded = page.locator(
      '#td-main-content details.td-callout--collapsible:not([open])',
    );
    await expect(folded).toHaveCount(3);

    // The <summary> shares the td-callout__title class with the static title
    // element; the print-only title padding must not leak onto it and squash
    // the bottom of the closed row (regression: 0px bottom padding).
    const metrics = await folded.first().evaluate((details) => {
      const summary = details.querySelector(':scope > summary');
      const label = summary.querySelector('.td-callout__label');
      const box = details.getBoundingClientRect();
      const labelBox = label.getBoundingClientRect();
      const style = getComputedStyle(summary);
      return {
        paddingTop: parseFloat(style.paddingTop),
        paddingBottom: parseFloat(style.paddingBottom),
        gapTop: labelBox.top - box.top,
        gapBottom: box.bottom - labelBox.bottom,
      };
    });
    expect(metrics.paddingBottom).toBeGreaterThan(8);
    expect(metrics.paddingBottom).toBeCloseTo(metrics.paddingTop, 1);
    expect(Math.abs(metrics.gapTop - metrics.gapBottom)).toBeLessThan(1);

    // Opening a folded callout must not resize its summary row.
    const summary = folded.first().locator(':scope > summary');
    const rowHeight = (element) => element.getBoundingClientRect().height;
    const closedHeight = await summary.evaluate(rowHeight);
    await summary.click();
    await expect(folded).toHaveCount(2);
    expect(await summary.evaluate(rowHeight)).toBeCloseTo(closedHeight, 1);
  });
});

test('Asciinema waits for its web font before measuring terminal cells', async ({
  page,
}) => {
  let releaseFont;
  const fontReleased = new Promise((resolve) => {
    releaseFont = resolve;
  });
  let markFontRequested;
  const fontRequested = new Promise((resolve) => {
    markFontRequested = resolve;
  });

  await page.route(
    '**/webfonts/brand/ibm-plex-mono-latin-400-normal.woff2',
    async (route) => {
      markFontRequested();
      await fontReleased;
      await route.continue();
    },
  );

  await page.goto(asciinemaPath, {
    waitUntil: 'domcontentloaded',
  });
  await fontRequested;

  const player = page.locator('[data-td-asciinema] .ap-player');
  await expect(player).toHaveCount(0);

  releaseFont();
  // The guide embeds several recordings; none may mount before the font lands.
  await expect(player.first()).toBeAttached();
  await expect
    .poll(() =>
      page.evaluate(() => document.fonts.check('15px "IBM Plex Mono"')),
    )
    .toBe(true);
});

test('Asciinema chapter markers reach the player with their labels', async ({
  page,
}) => {
  await page.goto(asciinemaPath);
  const root = page.locator('[data-td-asciinema]', {
    has: page.locator('.td-asciinema__title', { hasText: 'in chapters' }),
  });
  await root.scrollIntoViewIfNeeded();
  // A flat marker list makes the player throw and fall back to its link.
  await expect(root.locator('.ap-player')).toBeAttached();
  await expect(root.locator('[data-td-asciinema-player] > a')).toHaveCount(0);
  await expect(root.locator('.ap-marker-container .ap-tooltip')).toHaveText([
    /Download$/,
    /Deploy playbook$/,
    /Infrastructure$/,
    /PostgreSQL$/,
    /Recap$/,
  ]);
});

test('ECharts registers a site theme before the chart draws', async ({ page }) => {
  await page.goto(`${componentsPath}echarts/`);
  const root = page.locator('[data-td-echarts][data-theme="brand"]');
  await root.scrollIntoViewIfNeeded();
  await expect(root.locator('[data-td-echarts-canvas] canvas')).toBeVisible();
  const option = await root.evaluate((node) => {
    const chart = window.echarts.getInstanceByDom(
      node.querySelector('[data-td-echarts-canvas]'),
    );
    const { color, backgroundColor } = chart.getOption();
    return { first: color[0], backgroundColor };
  });
  expect(option).toEqual({ first: '#0b5394', backgroundColor: '#f7f9fc' });
});

const mediaInteractionPath = '/tests/runtime/media/';

for (const zoom of ['image', 'diagram']) {
  test(`${zoom} modal owns Ctrl/Cmd+K and closes on the first Escape`, async ({ page }) => {
    await page.goto(mediaInteractionPath, { waitUntil: 'domcontentloaded' });
    const opener = zoom === 'image'
      ? page.locator('.td-image-zoom__trigger').first()
      : page.locator('[data-td-diagram-expand]').first();
    const modal = page.locator(`[data-td-${zoom}-zoom-dialog]`);
    const close = modal.locator(`[data-td-${zoom}-zoom-close]`);
    for (const shortcut of ['Control+k', 'Meta+k']) {
      await opener.click();
      await expect(modal).toHaveAttribute('open', '');
      await expect(close).toBeFocused();
      await page.keyboard.press(shortcut);
      await expect(page.locator('#td-shell-search')).toBeHidden();
      await expect(page.locator('html')).not.toHaveAttribute('data-td-shell-lock');
      await expect(close).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(modal).not.toHaveAttribute('open');
      await expect(opener).toBeFocused();
    }
  });
}

test('a link containing editable images keeps its own destination and separate editors', async ({ page }) => {
  await page.route('https://embed.diagrams.net/**', route => route.fulfill({ contentType: 'text/html', body: '<title>Editor</title>' }));
  await page.goto(mediaInteractionPath);
  const link = page.getByRole('link', { name: /Vector pipeline.*Raster pipeline/ });
  const group = link.locator('..');
  await expect(link.getByRole('button')).toHaveCount(0);
  for (const alt of ['Vector pipeline', 'Raster pipeline']) {
    const edit = group.getByRole('button', { name: `Edit in Draw.io · ${alt}` });
    await edit.click();
    await expect(page.locator('dialog.drawioframe:modal')).toBeVisible();
    expect(new URL(page.url()).hash).toBe('');
    await page.keyboard.press('Escape');
    await expect(edit).toBeFocused();
  }
  await link.press('Enter');
  await expect(page).toHaveURL(/#linked-diagrams$/);
});

for (const failure of ['unsupported', 'throws']) {
  test(`Draw.io keeps the author's image usable when the editor dialog is ${failure}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(mode => {
      HTMLDialogElement.prototype.showModal = mode === 'throws' ? () => { throw new Error('Unavailable'); } : undefined;
    }, failure);
    await page.goto('/docs/components/drawio/');
    const selector = 'img[src*="pipeline.drawio.svg"]';
    const image = page.locator('main').locator(selector).first();
    if (failure === 'throws') {
      await page.locator('.drawio').filter({ has: page.locator(selector) }).first().getByRole('button', { name: /Edit in Draw.io/ }).click();
      expect(await image.evaluate(el => el.closest('.drawio') === null)).toBe(true);
    } else {
      await expect(page.locator('.drawiobtn')).toHaveCount(0);
    }
    await expect(image).toBeVisible();
    await expect(page.locator('dialog.drawioframe')).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}

for (const zoomEnabled of [false, true]) {
  test(`Draw.io is keyboard reachable and independent of Image Zoom (${zoomEnabled})`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('https://embed.diagrams.net/**', route => route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><title>Local editor fixture</title><button>Editor ready</button>',
    }));
    await page.goto(zoomEnabled ? mediaInteractionPath : '/docs/components/drawio/', {
      waitUntil: 'domcontentloaded',
    });
    const edit = page.locator('.drawiobtn').first();
    await expect(edit).toHaveCount(1);
    expect(await page.locator('.drawio button button, .drawio a button').count()).toBe(0);
    // Start at the article and advance with actual Tab keys, without hover or
    // programmatically focusing the previously display:none Edit control.
    await page.locator('#td-main-content').focus();
    for (let index = 0; index < 40; index += 1) {
      if (await edit.evaluate(node => node === document.activeElement)) break;
      await page.keyboard.press('Tab');
    }
    await expect(edit).toBeFocused();
    await expect(edit).toHaveCSS('opacity', '1');
    await page.keyboard.press('Enter');
    await expect(page.locator('.drawioframe iframe')).toBeVisible();
    await expect(page.locator('dialog.drawioframe:modal')).toBeVisible();
    await expect(page.frameLocator('.drawioframe iframe').getByRole('button')).toHaveText('Editor ready');
    const editor = page.frames().find(frame => frame.url().startsWith('https://embed.diagrams.net/'));
    const editorURL = new URL(editor.url());
    expect(editorURL.searchParams.get('lang')).toBe('en');
    expect(editorURL.searchParams.get('embed')).toBe('1');
    expect(editorURL.searchParams.get('proto')).toBe('json');
    expect(editorURL.hash).toBe('#editor');
    await page.evaluate(() => window.postMessage(null, '*'));
    await editor.evaluate(() => {
      for (const message of [null, {}, 'not JSON', 'null']) parent.postMessage(message, '*');
    });
    const loaded = await editor.evaluate(() => new Promise(resolve => {
      window.addEventListener('message', function onLoad(event) {
        const message = JSON.parse(event.data);
        if (message.action !== 'load') return;
        window.removeEventListener('message', onLoad);
        resolve(message.xml.startsWith('data:image/'));
      });
      parent.postMessage(JSON.stringify({ event: 'init' }), '*');
    }));
    expect(loaded).toBe(true);
    expect(errors).toEqual([]);
    // Match the documented editor exit message and its real Window source.
    await editor.evaluate(() => parent.postMessage(JSON.stringify({ event: 'exit' }), '*'));
    await expect(page.locator('.drawioframe')).toHaveCount(0);
    if (zoomEnabled) {
      await page.locator('.td-image-zoom__trigger').first().click();
      await expect(page.locator('[data-td-image-zoom-dialog]')).toHaveAttribute('open', '');
      await expect(page.locator('.drawioframe')).toHaveCount(0);
      await page.keyboard.press('Escape');
    }
    await page.emulateMedia({ forcedColors: 'active' });
    await page.locator('#td-main-content').focus();
    await expect(edit).toHaveCSS('opacity', '1');
  });
}

for (const [prefix, width] of [['', 1440], ['/zh', 390]]) {
  test(`${prefix || 'en'} Draw.io has a host close path after cross-origin iframe focus`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.addInitScript(() => {
      const add = window.addEventListener;
      const remove = window.removeEventListener;
      const tracked = new Set();
      window.addEventListener = function (type, callback, options) {
        if (type === 'message') tracked.add(callback);
        return add.call(this, type, callback, options);
      };
      window.removeEventListener = function (type, callback, options) {
        if (type === 'message') tracked.delete(callback);
        return remove.call(this, type, callback, options);
      };
      window.testMessageListeners = () => tracked.size;
    });
    await page.route('https://embed.diagrams.net/**', route => route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><title>Cross-origin editor</title><button>Editor action</button>',
    }));
    await page.goto(`${prefix}/docs/components/drawio/`);
    const edit = page.locator('.drawiobtn').first();
    await expect(edit).toBeAttached();
    const initial = await page.evaluate(() => window.testMessageListeners());
    for (const dismissal of ['keyboard', 'backdrop', 'escape']) {
      await edit.click();
      const dialog = page.locator('dialog.drawioframe');
      const close = dialog.locator('.drawioframe__close');
      await expect(dialog).toBeVisible();
      await expect(close).toHaveText(prefix ? '关闭' : 'Close');
      await expect(close).toBeFocused();
      await page.frameLocator('.drawioframe iframe').getByRole('button').click();
      if (dismissal !== 'backdrop') {
        // iframe key events cannot bubble to the host. Tab exits this fixture
        // and reaches the host control without editor protocol cooperation.
        // Firefox can visit the iframe document before leaving its context.
        for (let step = 0; step < 3; step += 1) {
          await page.keyboard.press('Tab');
          if (await close.evaluate(node => node === document.activeElement)) break;
        }
        await expect(close).toBeFocused();
        await page.keyboard.press(dismissal === 'keyboard' ? 'Enter' : 'Escape');
      } else {
        await dialog.click({ position: { x: 2, y: 2 } });
      }
      await expect(dialog).toHaveCount(0);
      await expect(edit).toBeFocused();
      expect(await page.evaluate(() => window.testMessageListeners())).toBe(initial);
    }
  });
}
