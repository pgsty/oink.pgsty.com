---
title: Search
linkTitle: Search
description: Enable local search. Control index size and result ranking, and configure useful CJK query matches.
weight: 60
search_keywords: [offline_search, full-text search, search, local search, index, Lunr, CJK, search_boost, search_keywords, search_exclude, Algolia, DocSearch, Google CSE]
aliases:
  - /docs/advanced/search/
---

OINK's search runs entirely in the reader's browser. Hugo writes one JSON index
per language at build time, the browser downloads it on the first search, and
every query is answered locally, so there is no crawler, account, CDN or search
service to set up, and queries never leave the page. Search is off by default;
one line turns it on.

Readers search from the command palette;
[Command palette](/docs/customize/panel/) covers how they open it and what else
it offers.

## Turning on local search {#enable}

```yaml {title="hugo.yml"}
params:
  offline_search: true
```

This key controls the page's index reference, Lunr runtime, and search dialog.
All three conditions must hold:

- `params.offline_search` is true;
- The page is the home page, or uses a shell layout (`docs` / `book` / `blog` / `swagger` — see [Layouts and page types](/docs/customize/layout/)), or is a landing page with `params.ui.landing_search` on;
- The current output is not print.

If any condition fails, the build includes no dialog, index reference, or
Lunr runtime on that page. The resources are not hidden. They are not generated.

By default, `hugo server` **also** generates the index, so preview matches
production. On a very large site, rebuilding the complete index can noticeably
slow each preview change. To disable preview index generation, use:

```yaml {title="hugo.yml"}
params:
  offline_search: true
  # skip index building during preview; only needed on very large sites
  offline_search_on_serve: false
```

## Controlling index size {#index-scope}

The `offline_search_index` key sets how much page content the index contains.
It determines whether readers can find body text and the download size for
their first search.

```yaml {title="hugo.yml"}
params:
  offline_search: true
  offline_search_index: summary
  offline_search_summary_length: 70
  offline_search_max_results: 10
```

| Value | What is indexed | When to use it |
| --- | --- | --- |
| `title` | Title, tags, categories, `search_keywords` | A very large site where titles alone locate a page |
| `heading` | The above plus every heading in the page | When headings are specific enough |
| `summary` | The above plus description and summary | Sites with thousands of pages. This site uses it |
| `content` | The above plus the full plain text | The default, suitable up to a few hundred pages |

Any other value warns with `invalid params.offline_search_index` and uses
`content`.

The `offline_search_summary_length` key limits result excerpts (default 70).
The `offline_search_max_results` key limits result count (default 10).
The full definitions are in [Configuration](/docs/customize/config/).

> [!IMPORTANT] One index per language, budgeted at 2 MiB raw and 512 KiB gzipped.
> The browser downloads the complete index before the first search. If it
> exceeds this budget, reduce `offline_search_index` from `content` to `summary`.

## Adjusting ranking {#ranking}

A page influences its own ranking from front matter:

```yaml {title="content/docs/reference/pgsql.md"}
---
title: PostgreSQL parameters
search_keywords: [postgres, postgresql, pg, database parameters, GUC]
search_boost: 1.5
---
```

The `search_keywords` key adds matching terms as a string or array. It is more
useful than the boost setting. Readers searching `pg` or `GUC` can find a page
titled only "PostgreSQL parameters". Keywords have less ranking weight than
the title and more than the body.

The `search_boost` key is a positive multiplier applied to the text match score.
Its default is `1.0`. A value of `1.5` does not guarantee first place. In
OINK 1.4.0, it raises rank within the same term-coverage and phrase tier. Zero, negative numbers,
and non-numbers warn and use `1.0`.

Set a section-wide default once with a cascade:

```yaml {title="content/docs/_index.md"}
---
title: Docs
cascade:
  search_boost: 1.25
---
```

A page's own value overrides its inherited value. Pages under this site's
`docs/` use `search_keywords` for Chinese phrasing, English terms, and
configuration key names.

## Keeping a page out of the index {#exclude}

```yaml {title="content/internal/draft-plan.md"}
---
title: Internal plan
search_exclude: true
---
```

The index also leaves out pages with an empty body. Only `search_exclude`
works: the retired `exclude_search` and `excludeSearch` keys are ignored, so a
page that still uses them stays searchable; the migration checker reports
them.

> [!WARNING] The index is a static JSON file anyone can download; it is not access control.
> Do not put content that should stay private on the site, and do not use
> `search_exclude` to protect it.

## Chinese, mixed queries, and identifiers {#cjk}

> [!NOTE] OINK 1.4.0 local search
> The behavior below is included in the current release.

Search splits whitespace and Latin/CJK boundaries: `PostgreSQL 备份` and
`PostgreSQL备份` both search for `postgresql` and `备份`. A contiguous CJK run
remains a literal substring, without a dictionary: `主从复制` does not imply
`复制主从`. Use spaces to separate concepts, for example `连接池 超时`.
`search_keywords` remains useful for synonyms and abbreviations.

The search preserves underscores, hyphens, dots, paths, and command options.
Try `shared_buffers`, `pg_basebackup`, `--baseURL`, or `/pg/data`. These are
literal identifiers, not query operators or spelling corrections. English
words retain Lunr stemming. If no exact/stemmed English term exists, spelling
fallback allows one edit for words of 5–7 characters and two for longer words.
Shorter words and identifiers use literal substring matching. Case and Unicode
width are normalized; at most 24 distinct terms participate in a query.

Terms may match different indexed fields. A title containing `PostgreSQL` and
a description containing `备份` can satisfy both. Ranking follows these rules:

1. If any page covers every term, show only those pages. Otherwise, show partial matches, labeled with matched/total terms, in descending coverage order.
2. Within equal coverage, a contiguous complete phrase ranks first.
3. Apply `search_boost` to field scores within those tiers. Each term uses its strongest field: title, keywords, tags/categories, headings, description, then body. A term repeated in that field ranks the page above one that mentions it once in the same field, but never above a page with a stronger field. Remaining ties use title and URL for stable ordering.

Literal substrings also match while typing. A boost cannot promote a partial
match over a complete one. Results stay grouped in the navbar's content-root
order; ranking applies within those groups after the global result limit.
Keyword-only matches show the description or excerpt, never the synonym list.

Each page occupies one result row, even when several sections match. The row
shows the best matching section title and nearby text, and opens its actual
rendered heading ID. Explicit IDs, duplicate auto-generated headings, Chinese
headings, and deployment subpaths are preserved. A metadata-only hit opens the
page when no section matches. `heading` and `summary` scopes can target heading
matches; body-only queries require `content`. No index setting silently grows
to full text. Matched snippets use up to 160 characters around the hit; the
configured summary length still controls fallback excerpts.

The palette's **Search in** control shows two adjacent choices: all sections and the
current top-level section (such as Docs, Blog, or Book). It defaults to all
sections on each page load and retains the choice while reopening that page's
palette. Home has no current section. Commands and page actions stay available;
command mode hides the scope control. Use Tab to reach the selected scope and
the arrow keys to switch. Press Tab again to return to the query; Shift+Tab
from the query returns to the selected scope.

During input-method composition, result updates and Enter activation pause.
They resume after committed text. Empty, loading, unavailable, result-count,
and partial-match states remain readable and are announced to screen readers.

## Optional: hosted search {#hosted}

Algolia DocSearch and Google Programmable Search are both off by default.
To use one, set `params.offline_search: false` and configure that service only.
Queries go to the provider you select. Describe its data handling in your site's
privacy statement.

If you configure both hosted services, the build warns and the sidebar renders
both inputs. If you leave local search on alongside a complete Algolia
configuration, the sidebar opens local search. Hugo still includes the
DocSearch script and gives no multiple-backend warning in this case.

### Algolia DocSearch {#algolia}

```yaml {title="hugo.yml"}
params:
  search:
    algolia:
      appId: YOUR_APP_ID
      apiKey: YOUR_SEARCH_ONLY_KEY
      indexName: YOUR_INDEX
```

All three values are required, and OINK never falls back to another project's
public index. DocSearch's script and styles ship with the theme, so nothing
loads from a CDN, but every query goes to Algolia. It needs real credentials
and an index, so this page shows no live demo.

If any value is missing, the build issues a warning and leaves DocSearch off.

### Google Programmable Search {#google-cse}

```yaml {title="hugo.yml"}
params:
  gcs_engine_id: YOUR_ENGINE_ID
```

Results also need a page of their own:

```yaml {title="content/search.md"}
---
title: Search results
layout: search
---
```

The search box submits to `<baseURL>/search/?q=…`, where Google's script
renders the results; the reader's browser must be able to reach
`cse.google.com`. Because it depends on that service, this page shows no live
demo.

## Verify {#verify}

1. Build, and confirm there is one index per language:

   ```bash
   hugo --printPathWarnings
   ls public/offline-search-index.*
   ```

   A development build names the file `offline-search-index.zh.<hash>.json`; a
   production build adds a fingerprint, as in
   `offline-search-index.zh.7ab….json`. A missing file means that language's
   pages never reached an index.

2. When Chinese queries find nothing, inspect the index first:

   ```bash
   python3 -c "import glob,json; f=sorted(glob.glob('public/offline-search-index.zh*.json'))[0]; \
     d=json.load(open(f)); print(f, len(d)); print(d[0])"
   ```

   The entry count should be close to the number of Chinese pages, and the
   `keywords` and `boost` fields should show what the front matter set.

3. Open the site and press <kbd>/</kbd>. Search for an English word, then a
   Chinese one. Results are grouped by content root, each group named after
   the first breadcrumb segment.

4. For a subpath deployment such as `https://example.com/docs/`, open the
   browser's network panel and check that the index request includes the
   subpath. An index request to the domain root returns 404 while the page
   itself works, and this is the most common reason search returns nothing.

## Related {#related}

- [Command palette](/docs/customize/panel/) — search's entry point, and the commands and page actions beside it
- [Keyboard navigation](/docs/customize/keyboard/) — the four single keys that open search and commands
- [Languages](/docs/customize/i18n/) — per-language indexes and untranslated fallback
- [Configuration](/docs/customize/config/) — full definitions of the `offline_search*` keys
- [Page parameters](/docs/write/frontmatter/) — `search_keywords` / `search_boost` / `search_exclude`

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/customize/search.md)
