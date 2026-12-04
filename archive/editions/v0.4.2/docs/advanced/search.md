---
title: Search and Command Palette
linkTitle: Search and Command Palette
weight: 10
description:
  The local index, ranking, the Palette's three modes, and optional hosted
  search.
---

Enable **local search** for the site. Hugo generates a separate
index per language, and Lunr plus the CJK fallback are served from same-origin
assets. A site builds and searches without a public crawler, an external
account, a CDN, or a network connection.

Google Custom Search and Algolia DocSearch remain as compatible integrations and
are off by default. Choose one search service.

## Enable local search {#enable-local-search}

```yaml {title="hugo.yaml"}
params:
  offlineSearch: true
  offlineSearchIndex: summary # title | heading | summary | content
  offlineSearchSummaryLength: 120
  offlineSearchMaxResults: 12
```

{{< fields >}}
{{< field name="offlineSearch" type="boolean" default=false required=true >}}
Enables the local index and the Command Palette. Do not also configure
`gcs_engine_id` or `params.search.algolia`. {{< /field >}}
{{< field name="offlineSearchIndex" type="string" default="content" >}}
Set `offlineSearchIndex` to `title`, `heading`, `summary` or `content`. Each level includes the preceding one. The default, `content`, includes the page body. An unrecognized value stops the build.
{{< /field >}}
{{< field name="offlineSearchSummaryLength" type="integer" default=70 >}} The
length of a result summary. {{< /field >}}
{{< field name="offlineSearchMaxResults" type="integer" default=10 >}} How
many results to show. Keep it low enough that the dialog stays usable on mobile.
{{< /field >}} {{< /fields >}}

The build produces one index per language:

```text {copy=false}
public/offline-search-index.en.<hash>.json
public/offline-search-index.zh.<hash>.json
```

Production inserts a content hash in each filename. A development build omits the hash.

> [!IMPORTANT] Under a subpath deployment, confirm the browser requests the
> index from the configured `baseURL` rather than the domain root. This is the
> most common cause of "search returns nothing" — and the pages themselves look
> fine.

## Command Palette {#command-palette}

Local search is reached through the Command Palette, which has **three modes**:

| Mode         | Trigger                                 | Contents                               |
| ------------ | --------------------------------------- | -------------------------------------- |
| Empty query  | `Cmd/Ctrl-K`, `/`, or `f` with no input | Quick links, page actions, preferences |
| Text query   | Start typing                            | Page results grouped by section        |
| Command mode | `\`, `c`, or a `>` prefix               | Commands only, no page results         |

`/` opens the full search surface; `\` opens commands only. Both are bare
single-character shortcuts, so they apply **only outside editable controls** —
typing either character inside an input, textarea, select, or contenteditable
region still types that character. Modifier combinations such as `Ctrl-/` do not
trigger them either.

Pressing `/` or `\` while the Palette is already open does not clear the current
query. The keyboard-navigation aliases `f` and `c` have the same two modes; see
[Keyboard navigation](../keyboard/).

### What the Palette contains {#palette-contents}

- **Quick links**: the top-level menu entries named by `params.ui.quick_links`
- **Page actions**: Copy Markdown, Open in ChatGPT/Claude, View markdown, View
  edit history, Edit this page, Create child page, Create docs issue, Create
  project issue, Print entire section
- **Preferences**: switch version, language, or color theme
- **Commands**: open the project repository, followed by site-configured
  commands

Browsing lists mirror the navbar control order — version, language, theme, then
GitHub — and keep site-configured commands after the built-ins. Text queries
still sort by relevance.

Page actions and Palette commands run through **one shared registry**, so an
action behaves identically whether it is invoked from the
[breadcrumb split button](/docs/configure/navigation/#page-actions) or the
Palette.

> [!NOTE] The page-level `print` action is retired. Printing one page is what
> the browser's `Cmd/Ctrl+P` already does; `print_section` remains, because
> rendering a whole section as one printable document is not something the
> browser can do on its own.

### Custom commands {#custom-commands}

A site can add its own commands:

```yaml {title="hugo.yaml"}
languages:
  en:
    params:
      ui:
        command_palette:
          commands:
            - id: status
              title: Service status
              description: Current service health
              url: https://status.example.com/
              icon: fa-solid fa-signal
              keywords: [uptime, incident]
```

Only a **URL** or a **built-in action ID** is accepted; arbitrary JavaScript
callbacks are not.

> [!WARNING] Do not use `action:` to alias a built-in action. Built-ins are
> already in the Palette, and wrapping one only makes the same capability appear
> twice under two different names. This site made that mistake.

On a multilingual site, define commands under `languages.<lang>.params` so
titles and keywords are localized.

## Search ranking {#search-ranking}

Pages influence ranking through front matter:

```yaml
---
title: PostgreSQL configuration
search_keywords: [postgres, postgresql, pg]
search_boost: 1.5
search_exclude: false
---
```

{{< fields >}} {{< field name="search_keywords" type="string or array" >}} Extra
matching terms, used on both the Latin and CJK paths — a reader searching `pg`
reaches a page whose title only says "PostgreSQL". {{< /field >}}
{{< field name="search_boost" type="number" default="1.0" >}} A positive
multiplier. Invalid values — zero, negative, non-numeric — warn and fall back to
`1.0`. {{< /field >}}
{{< field name="search_exclude" type="boolean" default=false >}} Excludes the
page from the index. The older `exclude_search` and `excludeSearch` remain
accepted. {{< /field >}} {{< /fields >}}

`search_boost` can be set for a whole section through cascade, with page-level
values winning:

```yaml
---
title: Documentation
cascade:
  search_boost: 1.25
---
```

Exclusion uses **any-true-wins** precedence: if the canonical field or any
compatibility alias is true, the page is excluded. `search_exclude: false`
cannot override a true legacy alias.

> [!NOTE] A local index is downloadable by every visitor and **is not an
> access-control mechanism**. Keep content that should not be public out of the
> index, and do not rely on search exclusion to protect it.

## Chinese and CJK {#cjk}

Lunr cannot tokenize Chinese reliably, so the Palette switches to **substring
matching** when it detects CJK characters. Both paths apply the same
`search_boost`, so ranking stays consistent.

When a Chinese search returns nothing, first confirm the Chinese content
actually reached the Chinese index before changing tokenization.

## Optional hosted search {#hosted-search}

### Google Custom Search {#google-search}

```yaml {title="hugo.yaml"}
params:
  gcs_engine_id: YOUR_ENGINE_ID
```

### Algolia DocSearch {#algolia-docsearch}

With local search off, enabling both hosted services reports a warning and shows both inputs. With local search on and a complete Algolia configuration, the sidebar opens local search. The page loads the DocSearch script without a backend-conflict warning.

```yaml {title="hugo.yaml"}
params:
  search:
    algolia:
      appId: YOUR_APP_ID
      apiKey: YOUR_SEARCH_ONLY_KEY
      indexName: YOUR_INDEX
```

All three values **must be provided explicitly**; a missing one fails the build,
because OINK will not fall back to another project's public index.

Enabling hosted search means accepting its external requests, indexing model,
availability, and privacy boundary. That is an explicit product decision and
belongs in the site's privacy statement.

## Next steps {#next-steps}

- [Languages](/docs/configure/language/): per-language index details
- [Keyboard navigation](../keyboard/): single-key aliases and focus guards
- [AI and agent support](../agent-support/): Markdown output and `llms.txt`

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/advanced/search.md)
