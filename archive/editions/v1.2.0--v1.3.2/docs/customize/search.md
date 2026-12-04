---
title: Search
linkTitle: Search
description: Turn on local search, control index size and result ranking, and make CJK queries land.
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

This one key decides whether the index, the Lunr runtime and the search dialog
reach a page. Three conditions must hold together:

- `params.offline_search` is true;
- The page is the home page, or uses a shell layout (`docs` / `book` / `blog` / `swagger` — see [Layouts and page types](/docs/customize/layout/)), or is a landing page with `params.ui.landing_search` on;
- The current output is not print.

If any one fails, the build puts no dialog, no index reference and no Lunr into
that page. Those resources are not hidden; they are never generated.

Under `hugo server` the index is generated **as well** by default, so the
preview behaves like production. On a very large site, where rebuilding the
whole index on every change slows the preview noticeably, turn it off:

```yaml {title="hugo.yml"}
params:
  offline_search: true
  # skip index building during preview; only needed on very large sites
  offline_search_on_serve: false
```

## Controlling index size {#index-scope}

`offline_search_index` decides how much of each page goes into the index, and so
decides two things at once: whether a reader can find words from the body, and
how large the first search's download is.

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
| `summary` | The above plus description and summary | Sites in the thousands of pages; this site uses it |
| `content` | The above plus the full plain text | The default, suitable up to a few hundred pages |

An unknown scope warns and falls back to `content`.
`offline_search_summary_length` is where a result row's excerpt is cut (default
70), and `offline_search_max_results` caps the number of results (default 10).
The full definitions are in [Configuration](/docs/customize/config/).

> [!IMPORTANT] One index per language, budgeted at 2 MiB raw and 512 KiB gzipped.
> The reader downloads the whole index before searching for a first word. Past
> that size, step `offline_search_index` down from `content` to `summary`.

## Adjusting ranking {#ranking}

A page influences its own ranking from front matter:

```yaml {title="content/docs/reference/pgsql.md"}
---
title: PostgreSQL parameters
search_keywords: [postgres, postgresql, pg, database parameters, GUC]
search_boost: 1.5
---
```

`search_keywords` adds matching terms and takes either a string or an array. It
is the more useful of the two: a reader searching `pg` or `GUC` reaches a page
whose title only says "PostgreSQL parameters". In ranking, keywords weigh less
than the title and more than the body.

`search_boost` is a positive multiplier on the final score, defaulting to `1.0`
and applied on top of the text match score. `1.5` does not pin a page to first
place; it moves the page up among results it already matched. Zero, a negative
number and a non-number all warn and are treated as `1.0`.

Set a section-wide default once with a cascade:

```yaml {title="content/docs/_index.md"}
---
title: Docs
cascade:
  search_boost: 1.25
---
```

A page's own value overrides the inherited one. Pages under this site's `docs/`
use `search_keywords` in exactly this way: each lists the Chinese phrasing, the
English term and the configuration key name.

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

## Chinese and CJK {#cjk}

Latin queries go through Lunr, including wildcard and fuzzy term matches. When the query contains a Han character or Japanese kana, the palette looks for the entire query as one consecutive substring in the title, keywords, headings, description and body. It multiplies the combined field score by the page’s `search_boost`.

A page containing only 主从复制 matches 主从复制 and misses 复制主从. Add a synonym to `search_keywords` when readers use another phrasing. During IME composition the palette waits for the text to be committed.


A keyword-only hit shows the page description or excerpt.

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
