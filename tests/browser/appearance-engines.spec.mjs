import { chromium, firefox, webkit, expect, test } from '@playwright/test';

// Optional engine gate: install Playwright's Firefox/WebKit before running
// `npm run test:appearance:engines`. The normal make browser suite stays on
// its established Chromium dependency.
for (const engine of [chromium, firefox, webkit]) {
  for (const width of [390, 1440]) {
    test(`${engine.name()} ${width}: pre-CSS restoration and native Appearance interaction`, async ({ baseURL }, info) => {
      const browser = await engine.launch();
      const context = await browser.newContext({ baseURL, viewport: { width, height: 900 } });
      try {
        await context.route('https://giscus.app/**', route => route.abort());
        const page = await context.newPage();
        // The desktop Chromium leg also checks state initialization under
        // throttled CPU. This tests ordering, not a filmstrip/paint guarantee.
        if (engine === chromium && width === 1440) {
          const session = await context.newCDPSession(page);
          await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
        }
        await page.addInitScript(() => {
          if (!sessionStorage.getItem('preset-seeded')) {
            localStorage.setItem('td-preset', 'slate');
            localStorage.setItem('td-color-theme', 'dark');
            sessionStorage.setItem('preset-seeded', 'yes');
          }
        });
        let release;
        const gate = new Promise(resolve => { release = resolve; });
        await page.route('**/*.css*', async route => { await gate; await route.continue(); });
        const loaded = page.goto('/docs/customize/config/');
        try {
          await expect(page.locator('html')).toHaveAttribute('data-td-preset', 'slate');
          await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'dark');
          await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#0b1119');
        } finally { release(); }
        await loaded;
        await expect(page.locator('link[rel="preload"][as="font"]')).toHaveAttribute('href', /inter-latin-wght-normal[.]woff2$/);
        const trigger = page.locator('[data-td-appearance-trigger]:visible').first();
        await expect(trigger.locator('.td-shell-icon--moon')).toBeVisible();
        await expect(trigger.locator('.td-shell-icon--sun')).toBeHidden();
        await trigger.focus();
        await page.keyboard.press('Enter');
        const panel = page.locator('dialog.td-appearance__panel[open]');
        await expect(panel).toBeVisible();
        await expect(panel.locator('[data-td-preset-value="slate"]')).toBeFocused();
        // Reopening before the queued native close event must retain the new
        // open state in every engine, including the mobile modal variant.
        await trigger.evaluate(button => { button.click(); button.click(); });
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        await expect(panel).toBeVisible();
        await expect(trigger).toHaveAttribute('aria-expanded', 'true');
        await expect(trigger.locator('..')).toHaveClass(/td-is-open/);
        await page.keyboard.press('ArrowLeft');
        await expect(page.locator('html')).toHaveAttribute('data-td-preset', 'paper');
        await expect(panel.locator('[data-td-preset-value="paper"]')).toBeChecked();
        await panel.locator('[data-bs-theme-value="light"]').check();
        await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'light');
        await page.keyboard.press('Escape');
        await expect(trigger).toBeFocused();
        await expect(trigger.locator('.td-shell-icon--sun')).toBeVisible();
        await expect(trigger.locator('.td-shell-icon--moon')).toBeHidden();
        await page.goto('/zh/docs/customize/config/');
        await expect(page.locator('html')).toHaveAttribute('data-td-preset', 'paper');
        await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'light');
        for (const preset of ['ink', 'terminal']) {
          await page.locator('[data-td-appearance-trigger]:visible').first().click();
          // The menu reads Paper, Slate, GitHub over Ink, News, Terminal:
          // Ink is three steps from Paper, and Terminal two steps from Ink.
          await page.keyboard.press('ArrowRight');
          await page.keyboard.press('ArrowRight');
          if (preset === 'ink') await page.keyboard.press('ArrowRight');
          await expect(page.locator('html')).toHaveAttribute('data-td-preset', preset);
          await page.keyboard.press('Escape');
          await page.reload();
          await expect(page.locator('html')).toHaveAttribute('data-td-preset', preset);
          await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'light');
        }
        await page.screenshot({ path: info.outputPath('actual-output.png') });
        await info.attach('engine-version', { body: browser.version(), contentType: 'text/plain' });
      } finally {
        await context.close();
        await browser.close();
      }
    });
  }
}

for (const engine of [chromium, firefox, webkit]) {
  test(`${engine.name()}: Hero hints follow the reader and print expands offscreen sections`, async ({ baseURL }) => {
    const browser = await engine.launch();
    try {
      for (const [mode, width] of [['dark', 1440], ['light', 390]]) {
        const context = await browser.newContext({ baseURL, viewport: { width, height: 900 },
          colorScheme: mode === 'dark' ? 'light' : 'dark', reducedMotion: 'reduce' });
        await context.route('https://giscus.app/**', route => route.abort());
        await context.addInitScript(mode => localStorage.setItem('td-color-theme', mode), mode);
        const page = await context.newPage();
        await page.goto('/');
        const hint = page.locator('head link[rel="preload"][as="image"]');
        const hero = page.locator('.td-landing-hero__media').first();
        await expect(hint).toHaveCount(1);
        const src = await hint.evaluate(el => el.href);
        expect(new URL(src).pathname).toMatch(new RegExp('hero-' + mode + '[.]webp$'));
        await expect(hero).toHaveCSS('background-image', `url("${src}")`);
        await page.emulateMedia({ media: 'print' });
        await expect(page.locator('.td-landing-section').first()).toHaveCSS('content-visibility', 'visible');
        await context.close();
      }
      const context = await browser.newContext({ baseURL, javaScriptEnabled: false, reducedMotion: 'reduce' });
      const page = await context.newPage();
      await page.goto('/docs/customize/config/');
      const branches = page.locator('.td-shell-tree__children');
      expect(await branches.count()).toBeGreaterThan(0);
      expect(await branches.evaluateAll(nodes => nodes.some(el => getComputedStyle(el).contentVisibility === 'hidden'))).toBe(false);
      await page.goto('/_print/docs/customize/');
      await expect(page.locator('head link[rel="preload"][as="image"], head link[rel="preload"][as="font"]')).toHaveCount(0);
      await context.close();
    } finally {
      await browser.close();
    }
  });
}

for (const engine of [chromium, firefox, webkit]) {
  test(`${engine.name()}: readers can expand a contained RTL sidebar with the keyboard`, async ({ baseURL }) => {
    const browser = await engine.launch();
    try {
      for (const width of [390, 1440]) {
        const context = await browser.newContext({
          baseURL, viewport: { width, height: 900 }, reducedMotion: 'reduce', forcedColors: 'active',
        });
        await context.route('https://giscus.app/**', route => route.abort());
        const page = await context.newPage();
        await page.goto('/docs/customize/config/');
        await expect(page.locator('html')).toHaveAttribute('data-td-shell-initialized', /.*/);
        await page.locator('html').evaluate(el => { el.dir = 'rtl'; });
        if (width < 768) await page.locator('[data-td-shell-drawer-open]:visible').first().click();
        const panel = page.locator('.td-shell-sidebar__panel');
        await expect(panel).toHaveCSS('contain', 'layout style');
        if (width >= 1200) await expect(page.locator('.td-shell-toc__panel')).toHaveCSS('contain', 'layout style');
        const closed = panel.locator('[data-td-shell-tree-toggle][aria-expanded="false"]:visible').first();
        const id = await closed.getAttribute('aria-controls');
        const branch = page.locator(`[id="${id}"]`);
        const toggle = panel.locator(`[aria-controls="${id}"]`);
        const canSkip = await page.evaluate(() => CSS.supports('content-visibility', 'hidden') &&
          CSS.supports('transition-behavior', 'allow-discrete'));
        if (canSkip) await expect(branch).toHaveCSS('content-visibility', 'hidden');
        await toggle.focus();
        await page.keyboard.press('Enter');
        await expect(toggle).toBeFocused();
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        await expect(branch.locator('a').first()).toBeVisible();
        if (canSkip) await expect(branch).toHaveCSS('content-visibility', 'visible');
        await context.close();
      }
    } finally {
      await browser.close();
    }
  });
}
