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
    assert.equal(expected.length, 33 + 37);
    assert.match(html.body.textContent, /319/);
    for (const [label, target] of [
      ['Cloudberry v2.2.0-incubating', 'cloudberry/{lang}v2.2/'],
      ['pgEdge Spock v6.0.0-beta.2', 'pgedge/{lang}v6.0/'],
      ['pgEdge Spock v5.0.15', 'pgedge/{lang}v5.0/'],
      ['Patroni v5.0.0', 'patroni/{lang}v5.0/'],
      ['pgBackRest v2.60.2', 'pgbackrest/{lang}v2.60/'],
      ['HAProxy v3.4.11 LTS', 'haproxy/{lang}v3.4/'],
      ['HAProxy v3.5.2', 'haproxy/{lang}v3.5/'],
      ['pg_search v0.28.4', 'pg_search/{lang}v0.28/'],
      ['DocumentDB v1.3.0', 'documentdb/{lang}v1.3/'],
      ['Citus v15.0.0', 'citus/{lang}v15/'],
    ]) {
      const link = html.querySelector('[data-pgcenter-directory] a[aria-label="' + label + '"]');
      assert.equal(link?.href, 'https://doc.pg.center/' + target.replace('{lang}', prefix), label);
    }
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
