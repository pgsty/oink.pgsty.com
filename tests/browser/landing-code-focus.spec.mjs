import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const regions = [
  ['#capability-code', 'h3 a'],
  ['#syntax-code', 'h3 a'],
  ['#plain-lines', 'h2 a'],
  ['#highlighted-code', 'h2 a'],
];

for (const width of [360, 1440]) {
  for (const colorScheme of ['light', 'dark']) {
    test.describe(`${width}px ${colorScheme}`, () => {
      test.use({ viewport: { width, height: 900 }, colorScheme, reducedMotion: 'reduce' });
      for (const language of ['', '/zh']) {
        test(`${language || '/en'} Landing code accepts Tab and arrow scrolling`, async ({ page }) => {
          await page.goto(`${language}/tests/landing-code-focus/`);
          await page.evaluate(() => document.fonts.ready);
          for (const [selector, beforeSelector] of regions) {
            const region = page.locator(selector);
            const pre = region.locator('pre');
            await expect(pre).toHaveAttribute('tabindex', '0');
            await expect.poll(() => pre.evaluate(node => node.scrollWidth - node.clientWidth)).toBeGreaterThan(0);
            await region.locator(beforeSelector).focus();
            await page.keyboard.press('Tab');
            await expect(pre).toBeFocused();
            await pre.evaluate(node => { node.scrollLeft = 0; });
            // Repeated native key events also cover WebKit's scroll scheduling.
            await expect(async () => {
              await page.keyboard.press('ArrowRight');
              expect(await pre.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
            }).toPass({ intervals: [100], timeout: 3000 });
          }
          const scan = await new AxeBuilder({ page })
            .include('.td-landing-codeplate')
            .withRules(['scrollable-region-focusable'])
            .analyze();
          expect(scan.violations).toEqual([]);
        });
      }
    });
  }
}

for (const language of ['', '/zh']) {
  test(`${language || '/en'} Print code panels remain static`, async ({ page }) => {
    await page.goto(`${language}/_print/tests/landing-code-focus/`);
    for (const [selector] of regions) {
      const pre = page.locator(selector).locator('pre');
      await expect(pre).toHaveCount(1);
      await expect(pre).not.toHaveAttribute('tabindex');
    }
    await expect(page.locator('#syntax-code pre code')).toContainText('import pystac\ncatalog =');
    await page.emulateMedia({ media: 'print' });
    const ink = await page.locator('#syntax-code pre code').evaluate(el => ({
      text: getComputedStyle(el).color,
      paper: getComputedStyle(el.closest('.td-landing-codeplate')).backgroundColor,
      fits: el.parentElement.scrollWidth <= el.parentElement.clientWidth + 1,
    }));
    expect(contrastRatio(ink.text, ink.paper)).toBeGreaterThanOrEqual(4.5);
    expect(ink.fits).toBe(true);
  });
}

for (const route of ['landing-code-focus', 'landing-code-shell']) {
  test(`${route} keeps syntax colours distinct and readable`, async ({ page }) => {
    await page.goto(`/tests/${route}/`);
    if (route === 'landing-code-shell') {
      const styles = await page.locator('link[rel="stylesheet"]').evaluateAll(links =>
        links.map(link => new URL(link.href).pathname));
      expect(styles).toEqual(['/css/chrome.css', '/css/landing.css']);
    }
    const plate = page.locator('#syntax-code .td-landing-codeplate');
    await expect(plate.locator('.kn')).toHaveText('import');
    for (const preset of ['paper', 'slate', 'github', 'ink', 'news', 'terminal']) {
      for (const mode of ['light', 'dark']) {
        const { keyword, name, string, background } = await plate.evaluate((el, appearance) => {
          document.documentElement.dataset.tdPreset = appearance.preset;
          document.documentElement.dataset.bsTheme = appearance.mode;
          const colour = selector => getComputedStyle(el.querySelector(selector)).color;
          return {
            keyword: colour('.kn'), name: colour('.n'), string: colour('.s2'),
            background: getComputedStyle(el).backgroundColor,
          };
        }, { preset, mode });
        const context = `${preset}/${mode}`;
        expect(new Set([keyword, name, string]).size, context).toBe(3);
        for (const ink of [keyword, name, string]) {
          expect(contrastRatio(ink, background), `${context} ${ink} on ${background}`).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });
}

function contrastRatio(foreground, background) {
  function luminance(rgb) {
    const [, red, green, blue] = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(rgb);
    const linear = channel => {
      const value = Number(channel) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue);
  }
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
