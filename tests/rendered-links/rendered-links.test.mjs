import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const checker = path.join(root, 'scripts/check-rendered-links.mjs');

function writeHtml(publicRoot, relative, body) {
  const target = path.join(publicRoot, relative);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, `<!doctype html><html><body>${body}</body></html>`);
}

function fixture(run) {
  const temporary = mkdtempSync(path.join(tmpdir(), 'oink-rendered-links-'));
  try {
    run(temporary);
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}

function check(publicRoot) {
  return spawnSync(process.execPath, [checker, publicRoot], {
    cwd: root,
    encoding: 'utf8',
  });
}

test('valid Book and Case links pass in both languages', () => {
  fixture((publicRoot) => {
    writeHtml(publicRoot, 'target/index.html', '<h2 id="present">Target</h2>');
    for (const source of [
      'book/page/index.html',
      'case/page/index.html',
      'zh/book/page/index.html',
      'zh/case/page/index.html',
    ]) {
      writeHtml(publicRoot, source, '<a href="/target/#present">Valid</a>');
    }

    const result = check(publicRoot);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /5 pages; 4 internal links; 4 fragments/);
  });
});

test('broken Book and Case targets and fragments fail in both languages', () => {
  fixture((publicRoot) => {
    writeHtml(publicRoot, 'target/index.html', '<h2 id="present">Target</h2>');
    const sources = [
      ['book', 'book/broken/index.html'],
      ['case', 'case/broken/index.html'],
      ['zh-book', 'zh/book/broken/index.html'],
      ['zh-case', 'zh/case/broken/index.html'],
    ];
    for (const [name, source] of sources) {
      writeHtml(
        publicRoot,
        source,
        `<a href="/missing-${name}/">Missing</a>` +
          `<a href="/target/#missing-${name}">Missing fragment</a>`,
      );
    }

    const result = check(publicRoot);
    assert.equal(result.status, 1, result.stdout);
    for (const [name, source] of sources) {
      const route = `/${source.replace(/index\.html$/, '')}`;
      assert.match(result.stderr, new RegExp(`missing target: /missing-${name}/`));
      assert.match(result.stderr, new RegExp(`missing fragment: /target/#missing-${name}`));
      assert.match(result.stderr, new RegExp(`from ${route.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
    }
  });
});

test('repeated targets keep every source page and their own base path', () => {
  fixture((publicRoot) => {
    writeHtml(publicRoot, 'one/peer/index.html', '<h2 id="present">Peer</h2>');
    for (const source of ['one/index.html', 'two/index.html']) {
      writeHtml(
        publicRoot,
        source,
        '<a href="/gone/">Shared</a><a href="/gone/#part">Shared fragment</a>' +
          '<a href="/one/peer/#present">Valid</a><a href="/one/peer/#absent">Fragment</a>' +
          '<a href="peer/">Relative</a>',
      );
    }

    const result = check(publicRoot);
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stdout, /3 pages; 10 internal links; 4 fragments/);
    assert.deepEqual(result.stderr.trim().split('\n').sort(), [
      'missing fragment: /one/peer/#absent (from /one/, /two/)',
      'missing target: /gone/ (from /one/, /two/)',
      'missing target: /gone/#part (from /one/, /two/)',
      'missing target: /two/peer/ (from /two/)',
    ]);
  });
});

test('queries, encoded paths and redirects keep one diagnostic per address', () => {
  fixture((publicRoot) => {
    writeHtml(publicRoot, '中文/index.html', '<h2 id="部分">Encoded</h2>');
    writeHtml(publicRoot, 'a b/index.html', '<h2 id="part">Space</h2>');
    writeHtml(publicRoot, 'old/index.html', '<meta http-equiv="refresh" content="0; url=/a%20b/">');
    const links =
      '<a href="/%E4%B8%AD%E6%96%87/#%E9%83%A8%E5%88%86">Encoded</a><a href="/中文/">Literal</a>' +
      '<a href="/a%20b/?q=1#part">Query</a><a href="/a%20b/?q=2#gone">Fragment</a>' +
      '<a href="/old/">Redirect</a><a href="/old/#part">Redirect fragment</a>' +
      '<a href="/%ZZ/">Invalid</a><a href="/gone/?q=1">Missing</a><a href="/gone/?q=2">Again</a>';
    // Five pages share every address; the report names three and counts the rest.
    const sources = ['p1', 'p2', 'p3', 'p4', 'p5'];
    for (const source of sources) writeHtml(publicRoot, `${source}/index.html`, links);

    const result = check(publicRoot);
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stdout, /7 pages; 45 internal links; 20 fragments/);
    const from = '(from /p1/, /p2/, /p3/, +2 more)';
    assert.deepEqual(result.stderr.trim().split('\n'), [
      `missing fragment: /a%20b/#gone ${from}`,
      `missing fragment: /old/#part ${from}`,
      `missing target: /%ZZ/ ${from}`,
      `missing target: /gone/ ${from}`,
    ]);
  });
});

test('intentional opt-outs and generated HTML sources remain excluded', () => {
  fixture((publicRoot) => {
    writeHtml(
      publicRoot,
      'index.html',
      '<div data-proofer-ignore><a href="/ignored/">Ignored subtree</a></div>' +
        '<a href="/ignored-too/?link-check=no">Ignored link</a>',
    );
    writeHtml(publicRoot, '_print/book/index.html', '<a href="/missing-print/">Print</a>');
    writeHtml(publicRoot, 'zh/_print/case/index.html', '<a href="/missing-print-zh/">Print</a>');
    writeHtml(publicRoot, '404.html', '<a href="/missing-404/">404</a>');
    writeHtml(
      publicRoot,
      'old/index.html',
      '<meta http-equiv="refresh" content="0; url=/"><a href="/missing-alias/">Alias</a>',
    );

    const result = check(publicRoot);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /1 pages; 0 internal links; 0 fragments/);
  });
});

test('named anchors, self-ignored links and template content match the DOM rules', () => {
  fixture((publicRoot) => {
    writeHtml(
      publicRoot,
      'target/index.html',
      '<a name="legacy">Legacy anchor</a><template><h2 id="inert">Template only</h2></template>',
    );
    writeHtml(
      publicRoot,
      'index.html',
      '<a href="/target/#legacy">Named anchor</a>' +
        '<a href="/self-ignored/" data-proofer-ignore>Self-ignored link</a>' +
        '<template><a href="/missing-template/">Template link</a></template>' +
        '<a href="/target/#inert">Template fragment</a>',
    );

    const result = check(publicRoot);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /2 pages; 2 internal links; 2 fragments/);
    assert.doesNotMatch(result.stderr, /legacy|self-ignored|missing-template/);
    assert.match(result.stderr, /missing fragment: \/target\/#inert/);
  });
});

function writeDiscovery(root, route, ...hrefs) {
  const file = path.join(root, route, 'index.html');
  mkdirSync(path.dirname(file), { recursive: true });
  const links = hrefs.map(href => `<link rel="describedby" type="text/plain" href="${href}">`).join('');
  writeFileSync(file, `<!doctype html><head>${links}</head><body></body>`);
}

test('check discovery after assembling segments, including the home LLMS output', () => {
  fixture(root => {
    writeDiscovery(root, '', 'llms.txt');
    writeDiscovery(root, 'docs/page', '/llms.txt');
    const partial = check(root);
    assert.equal(partial.status, 1);
    assert.match(partial.stderr, /missing llms.txt: \/llms.txt/);
    writeFileSync(path.join(root, 'llms.txt'), '# Manual');
    const assembled = check(root);
    assert.equal(assembled.status, 0, assembled.stderr);
    assert.match(assembled.stdout, /2 llms.txt links/);
  });
});

test('discovery stays on this origin and in its role, version and language', () => {
  for (const origin of ['http://localhost:1313', 'https://oink.pgsty.com']) {
    fixture(root => {
      writeFileSync(path.join(root, 'index.html'), `<head><link rel="canonical" href="${origin}/"></head>`);
      writeFileSync(path.join(root, 'llms.txt'), '# Default');
      const prefix = 'spec/v1.9/en';
      const route = prefix + '/docs';
      const target = `${origin}/${prefix}/llms.txt`;
      writeDiscovery(root, route, target);
      writeFileSync(path.join(root, prefix, 'llms.txt'), '# Local');
      const valid = check(root);
      assert.equal(valid.status, 0, valid.stderr);
      writeDiscovery(root, route, target, target, '/llms.txt', 'https://other.example/spec/v1.9/en/llms.txt');
      const wrong = check(root);
      assert.equal(wrong.status, 1);
      assert.match(wrong.stderr, /duplicate llms.txt link/);
      assert.match(wrong.stderr, /wrong llms.txt link: \/llms.txt/);
      assert.match(wrong.stderr, /wrong llms.txt link: https:\/\/other.example/);
    });
  }
});
