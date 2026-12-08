import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const siteDir = fileURLToPath(new URL('../../', import.meta.url));
const publicDir = path.join(siteDir, 'public');

for (const [locale, file] of [
  ['', 'content/docs/cli.md'],
  ['/zh', 'content/docs/cli.zh.md'],
]) {
  test(`${file} stays an unpublished draft without legacy redirect aliases`, () => {
    const source = readFileSync(path.join(siteDir, file), 'utf8');
    const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
    assert.match(frontmatter, /^draft:\s*true\s*$/m, `${file} must stay draft: true`);
    assert.doesNotMatch(frontmatter, /^aliases:/m, `${file} must not declare public aliases`);

    for (const guide of ['cli', 'cli-overview']) {
      const legacy = path.join(publicDir, locale, 'docs', 'start', guide, 'index.html');
      assert.equal(existsSync(legacy), false, `Unexpected legacy redirect at ${legacy}`);
    }
  });
}
