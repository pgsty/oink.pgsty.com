import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';

const output = new URL('../../public/', import.meta.url);

for (const prefix of ['', 'zh/']) {
  const read = path => readFileSync(new URL(prefix + path, output), 'utf8');
  test(`${prefix || 'en/'}PG.CENTER keeps project and edition links in Markdown and print`, () => {
    const html = new JSDOM(read('case/doc-pg-center/index.html')).window.document;
    const printPage = read('_print/case/index.html');
    const print = new JSDOM(printPage).window.document;
    const markdown = read('case/doc-pg-center/index.md');
    const links = doc => [...doc.querySelectorAll('[data-pgcenter-directory] li a')].map(a => a.href);
    const expected = links(html);
    assert.equal(expected.length, 33 + 35);
    assert.deepEqual(links(print), expected);
    const markdownLinks = markdown.split('\n')
      .filter(line => line.startsWith('- ['))
      .flatMap(line => [...line.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(match => match[1]));
    assert.deepEqual(markdownLinks, expected);
    assert.doesNotMatch(markdown, /pgcenter-directory|pgcenter-filter|td-pgcenter/);
    assert.doesNotMatch(printPage, /pgcenter-filter/);
    assert.doesNotMatch(read('case/index.xml'), /pgcenter-filter|td-pgcenter/);
  });
}
