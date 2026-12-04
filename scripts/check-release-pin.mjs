import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

function fail(message) {
  console.error(`Release pin check failed: ${message}`);
  process.exitCode = 1;
}

function hasThemeReplacement(goMod) {
  let replaceBlock = false;
  for (const sourceLine of goMod.split(/\r?\n/)) {
    const line = sourceLine.replace(/\s*\/\/.*$/, '').trim();
    if (!line) continue;
    if (replaceBlock) {
      if (line === ')') {
        replaceBlock = false;
      } else if (/^github\.com\/pgsty\/oink(?:\s|$)/.test(line)) {
        return true;
      }
      continue;
    }
    if (/^replace\s*\($/.test(line)) {
      replaceBlock = true;
    } else if (/^replace\s+github\.com\/pgsty\/oink(?:\s|$)/.test(line)) {
      return true;
    }
  }
  return false;
}

try {
  const config = readFileSync(new URL('../hugo.yml', import.meta.url), 'utf8');
  const goMod = readFileSync(new URL('../go.mod', import.meta.url), 'utf8');
  const siteVersion = config.match(/^  version: (v\d+\.\d+(?:\.\d+)?(?:-dev)?)$/m)?.[1];
  const versionMenu = config.match(/^  version_menu: (\S+)$/m)?.[1];
  // Native versions: the release's own manual, such as v1.8 for v1.8.0.
  const editions = [
    ...(config.match(/^versions:\r?\n((?:[ \t]+.*\r?\n?)*)/m)?.[1] ?? '').matchAll(/^  (v\d+\.\d+):/gm),
  ].map((match) => match[1]);
  const latestVersion = config.match(
    /^    latest: [^\r\n]*?\b(v\d+\.\d+\.\d+)\b[^\r\n]*$/m,
  )?.[1];
  const pinnedTheme = goMod.match(
    /^\s*(?:require\s+)?github\.com\/pgsty\/oink\s+(\S+)(?:\s+\/\/.*)?$/m,
  )?.[1];

  assert.ok(siteVersion, 'hugo.yml has no manual version');
  assert.ok(latestVersion, 'hugo.yml has no published installation tag');
  // The current manual either documents the published release or runs ahead
  // of it, in which case the release keeps its own archived manual.
  const series = latestVersion.split('.').slice(0, 2).join('.');
  if (!siteVersion.endsWith('-dev') && ![latestVersion, series].includes(siteVersion)) {
    assert.ok(
      editions.includes(series),
      `tdVersion.latest ${latestVersion} differs from ${siteVersion}, and versions has no ${series} manual`,
    );
  }
  if (versionMenu) {
    assert.equal(
      versionMenu,
      siteVersion,
      `version_menu ${versionMenu} differs from ${siteVersion}`,
    );
  }
  assert.equal(
    pinnedTheme,
    latestVersion,
    `go.mod pins ${pinnedTheme ?? '(missing)'} while the site advertises ${latestVersion}`,
  );
  assert.equal(
    hasThemeReplacement(goMod),
    false,
    'go.mod must not replace the published OINK module in a release build',
  );
  console.log(
    `Release pin check passed: ${siteVersion} manual, ${latestVersion} published theme`,
  );
} catch (error) {
  fail(error.message);
}
