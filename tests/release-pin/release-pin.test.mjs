import assert from 'node:assert/strict';
import {
  chmodSync,
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const scriptSource = new URL(
  '../../scripts/check-release-pin.mjs',
  import.meta.url,
);
const siteDir = new URL('../../', import.meta.url);

function runCheck(goMod, config = null) {
  const fixture = mkdtempSync(join(tmpdir(), 'oink-release-pin-'));
  try {
    mkdirSync(join(fixture, 'scripts'));
    copyFileSync(scriptSource, join(fixture, 'scripts/check-release-pin.mjs'));
    writeFileSync(
      join(fixture, 'hugo.yml'),
      config ||
        [
          'params:',
          '  version: v0.3.0',
          '  tdVersion:',
          '    latest: Current (v0.3.0)',
          '',
        ].join('\n'),
    );
    writeFileSync(join(fixture, 'go.mod'), goMod);
    return spawnSync(process.execPath, ['scripts/check-release-pin.mjs'], {
      cwd: fixture,
      encoding: 'utf8',
    });
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
}

test('accepts an exact stable theme tag in either go.mod require form', () => {
  for (const goMod of [
    'module example.test/site\n\nrequire github.com/pgsty/oink v0.3.0\n',
    [
      'module example.test/site',
      '',
      'require (',
      '  github.com/pgsty/oink v0.3.0',
      ')',
      '',
    ].join('\n'),
  ]) {
    const result = runCheck(goMod);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /v0\.3\.0 manual, v0\.3\.0 published theme/);
  }
});

test('rejects a pseudo-version when the site advertises a stable release', () => {
  const result = runCheck(
    'module example.test/site\n\nrequire github.com/pgsty/oink v0.2.2-0.20260812083702-9fc1d5ea50c8\n',
  );
  assert.equal(result.status, 1);
  assert.match(
    result.stderr,
    /go\.mod pins .* while the site advertises v0\.3\.0/,
  );
});

test('rejects a local replacement even when the exact tag is required', () => {
  const result = runCheck(
    [
      'module example.test/site',
      '',
      'require github.com/pgsty/oink v0.3.0',
      'replace github.com/pgsty/oink => ../oink',
      '',
    ].join('\n'),
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /must not replace the published OINK module/);
});

test('rejects a local replacement inside a replace block', () => {
  const result = runCheck(
    [
      'module example.test/site',
      '',
      'require github.com/pgsty/oink v0.3.0',
      'replace (',
      '  // Release builds must not use this local checkout.',
      '  github.com/pgsty/oink => ../oink',
      ')',
      '',
    ].join('\n'),
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /must not replace the published OINK module/);
});

test('a development manual still requires the exact published installation pin', () => {
  const config = 'params:\n  version: v1.9-dev\n  version_menu: v1.9-dev\n  tdVersion:\n    latest: v1.8.0\n';
  assert.equal(runCheck('require github.com/pgsty/oink v1.8.0\n', config).status, 0);
  assert.equal(runCheck('require github.com/pgsty/oink v1.9.0\n', config).status, 1);
});

test('a native manual may run ahead only while the release keeps its own edition', () => {
  const config = (editions) => [
    'defaultContentVersion: v1.9',
    'versions:',
    ...editions.map((edition, index) => `  ${edition}: {weight: ${index + 1}}`),
    'params:',
    '  version: v1.9',
    '  tdVersion:',
    '    latest: v1.8.0',
    '',
  ].join('\n');
  const passed = runCheck('require github.com/pgsty/oink v1.8.0\n', config(['v1.9', 'v1.8']));
  assert.equal(passed.status, 0, passed.stderr);
  assert.match(passed.stdout, /v1\.9 manual, v1\.8\.0 published theme/);
  assert.equal(runCheck('require github.com/pgsty/oink v1.9.0\n', config(['v1.9', 'v1.8'])).status, 1);
  const missing = runCheck('require github.com/pgsty/oink v1.8.0\n', config(['v1.9', 'v1.7']));
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /versions has no v1\.8 manual/);
});

test('rejects disagreement between the advertised current and latest versions', () => {
  const result = runCheck(
    'module example.test/site\n\nrequire github.com/pgsty/oink v0.3.0\n',
    [
      'params:',
      '  version: v0.3.0',
      '  tdVersion:',
      '    latest: Current (v0.2.1)',
      '',
    ].join('\n'),
  );
  assert.equal(result.status, 1);
  assert.match(
    result.stderr,
    /tdVersion\.latest v0\.2\.1 differs from v0\.3\.0/,
  );
});

test('rejects disagreement between the advertised version and version_menu', () => {
  const result = runCheck(
    'module example.test/site\n\nrequire github.com/pgsty/oink v0.3.0\n',
    [
      'params:',
      '  version: v0.3.0',
      '  version_menu: v0.2.1',
      '  tdVersion:',
      '    latest: v0.3.0',
      '',
    ].join('\n'),
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /version_menu v0\.2\.1 differs from v0\.3\.0/);
});

test('CI resolves the public module with pinned Hugo and visible warnings', () => {
  // These steps lived in the GitHub Pages deploy workflow until that second,
  // unused publication target was removed -- Cloudflare Pages serves the site.
  const workflow = readFileSync(
    new URL('../../.github/workflows/site-checks.yml', import.meta.url),
    'utf8',
  );
  const hugoConfig = readFileSync(new URL('../../hugo.yml', import.meta.url), 'utf8');
  assert.doesNotMatch(hugoConfig, /^\s+extended:\s*true\b/m);
  assert.match(workflow, /^  GOWORK: off$/m);
  assert.match(workflow, /^  HUGO_MODULE_WORKSPACE: off$/m);
  assert.match(workflow, /go mod download github\.com\/pgsty\/oink/);
  assert.match(workflow, /node scripts\/check-release-pin\.mjs/);
  const browser = readFileSync(
    new URL('.github/workflows/browser-quality.yml', siteDir),
    'utf8',
  );
  // The 1.9.1 templates use file metadata removed in Hugo 0.173.
  // Keep the site, public module, and browser builds on the same tested version.
  const hugoPins = (source) =>
    Array.from(source.matchAll(/^\s*hugo-version:\s*(\S+)/gm), (m) => m[1]);
  const pinnedHugo = "'0.172.1'";
  assert.deepEqual(hugoPins(workflow), [pinnedHugo, pinnedHugo]);
  assert.deepEqual(hugoPins(browser), [pinnedHugo]);
  assert.doesNotMatch(workflow, /extended:\s*true/);
  assert.match(workflow, /--printPathWarnings/);
  assert.doesNotMatch(workflow, /--panicOnWarning|HUGO_PANICONWARNING/);
  assert.ok(
    workflow.indexOf('go mod download github.com/pgsty/oink') <
      workflow.indexOf('node scripts/check-release-pin.mjs') &&
      workflow.indexOf('node scripts/check-release-pin.mjs') <
        workflow.indexOf('hugo --cleanDestinationDir'),
    'CI must resolve the public module and verify its pin before building',
  );
});

test('non-browser tests never discover a stray go.work', () => {
  for (const relative of [
    'tests/alt-site/offline-search.test.mjs',
    'tests/alt-site/prd4-navigation.test.mjs',
    'tests/alt-site/prd4-runtime.test.mjs',
    'tests/hugo-build/blog-rss.test.mjs',
    'tests/hugo-build/content-primitives.test.mjs',
    'tests/hugo-build/no-deprecations.test.mjs',
  ]) {
    const source = readFileSync(new URL(relative, siteDir), 'utf8');
    assert.doesNotMatch(source, /go\.work|HUGO_MODULE_WORKSPACE/, relative);
  }
});

test('local Make targets isolate inherited workspaces and select the sibling theme', () => {
  const fixture = mkdtempSync(join(tmpdir(), 'oink-make-env-'));
  try {
    const bin = join(fixture, 'bin');
    mkdirSync(bin);
    const probe = `#!/usr/bin/env node
console.log(JSON.stringify({
  go: process.env.GOWORK,
  hugo: process.env.HUGO_MODULE_WORKSPACE,
  replacement: process.env.HUGO_MODULE_REPLACEMENTS,
}));
`;
    for (const command of ['npm', 'hugo']) {
      writeFileSync(join(bin, command), probe);
      chmodSync(join(bin, command), 0o755);
    }
    for (const target of ['check', 'browser', 'dev']) {
      const result = spawnSync(
        'make',
        ['-s', '-f', fileURLToPath(new URL('Makefile', siteDir)), target],
        {
          cwd: fixture,
          encoding: 'utf8',
          env: {
            ...process.env,
            PATH: `${bin}:${process.env.PATH}`,
            GOWORK: join(fixture, 'missing-go.work'),
            HUGO_MODULE_WORKSPACE: join(fixture, 'missing-hugo.work'),
            HUGO_MODULE_REPLACEMENTS: 'example.invalid/theme -> missing',
          },
        },
      );
      assert.equal(result.status, 0, `${target}: ${result.stderr}`);
      assert.deepEqual(JSON.parse(result.stdout.trim()), {
        go: 'off',
        hugo: 'off',
        replacement: `github.com/pgsty/oink -> ${join(realpathSync(fixture), '../oink')}`,
      }, target);
    }
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
});
