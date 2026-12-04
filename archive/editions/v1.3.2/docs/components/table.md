---
title: Tables
linkTitle: Tables
description: A plain GFM table plus one attribute line becomes a captioned table, a compatibility matrix, a field list, a numbered table or a tab set; wide tables scroll on their own.
weight: 50
search_keywords: [Table, matrix, full-width, caption, numbered table, horizontal scroll, GFM]
aliases:
  - /docs/components/tables/
---

Tables are ordinary GFM pipe tables, so they read the same on GitHub and in any
editor. OINK adds what long technical tables need: a wide table scrolls inside
its own box instead of stretching the page, and one attribute line under the
table turns it into a captioned table, a support matrix, a field list, a
numbered book table or one panel of a tab set.

GFM has no merged cells, sorting or filtering, and OINK does not add them. Data
that needs merged headers usually reads better as two tables or a matrix, and a
cell that needs paragraphs or a list belongs in a [field list](/docs/components/fields/).

## Shortest form {#minimal}

A table without an attribute line renders as an ordinary table. The delimiter
row sets each column's alignment, and header cells become `th scope="col"`.

```markdown {title="Source"}
| Component | Port | Purpose |
| --- | :---: | --- |
| PostgreSQL | 5432 | Database |
| Pgbouncer | 6432 | Connection pool |
| Patroni | 8008 | High-availability orchestration |
```

| Component | Port | Purpose |
| --- | :---: | --- |
| PostgreSQL | 5432 | Database |
| Pgbouncer | 6432 | Connection pool |
| Patroni | 8008 | High-availability orchestration |

## Wide tables scroll themselves {#scroll}

A table wider than the reading column scrolls sideways inside its own region,
so the rest of the page keeps its width on a phone. Keyboard users reach the
region with Tab and scroll it with the arrow keys; screen readers announce it as
"Scrollable table" in the page's language.

```markdown {title="Source"}
| Cluster | Role | Version | State | Lag | Connections | Size | Backup |
| --- | --- | --- | --- | --- | --- | --- | --- |
| pg-meta | primary | 18.1 | running | — | 42 | 12 GB | 2026-08-17 |
| pg-test | replica | 18.1 | streaming | 12 ms | 8 | 12 GB | 2026-08-17 |
```

| Cluster | Role | Version | State | Lag | Connections | Size | Backup |
| --- | --- | --- | --- | --- | --- | --- | --- |
| pg-meta | primary | 18.1 | running | — | 42 | 12 GB | 2026-08-17 |
| pg-test | replica | 18.1 | streaming | 12 ms | 8 | 12 GB | 2026-08-17 |


For a technical table with long identifiers, put `{.td-table--wide}` immediately after its last row. The table sizes columns to their contents and scrolls inside its frame.

## Captions {#caption}

`{caption="…"}` adds a visible `<caption>` in plain text. It does not number
the table; for "Table 9-1" use [`num`](#numbered).

```markdown {title="Source"}
| Setting | Value |
| --- | --- |
| Port | 5432 |
| Data directory | `/var/lib/pgsql/18/data` |
| License | PostgreSQL License |
{caption="PostgreSQL defaults on a fresh EL 9 node"}
```

| Setting | Value |
| --- | --- |
| Port | 5432 |
| Data directory | `/var/lib/pgsql/18/data` |
| License | PostgreSQL License |
{caption="PostgreSQL defaults on a fresh EL 9 node"}

## Compatibility matrices {#matrix}

`{.matrix}` is for "what supports what" grids. The first column becomes a row
header (`th scope="row"`), and the header row and first column stay pinned while
the reader scrolls in either direction, so a cell deep in a large matrix still
shows its row and column. Cells are centered unless the delimiter row sets
another alignment. The ✅ and ❌ are ordinary characters you type; the theme
gives them no meaning.

```markdown {title="Source"}
| OS / PG | PG18 | PG17 | PG16 | PG15 | PG14 |
| --- | :---: | :---: | :---: | :---: | :---: |
| EL 9 | ✅ | ✅ | ✅ | ✅ | ✅ |
| EL 8 | ✅ | ✅ | ✅ | ✅ | ✅ |
| Debian 13 | ✅ | ✅ | ✅ | ❌ | ❌ |
| Ubuntu 24.04 | ✅ | ✅ | ✅ | ✅ | ❌ |
{.matrix}
```

| OS / PG | PG18 | PG17 | PG16 | PG15 | PG14 |
| --- | :---: | :---: | :---: | :---: | :---: |
| EL 9 | ✅ | ✅ | ✅ | ✅ | ✅ |
| EL 8 | ✅ | ✅ | ✅ | ✅ | ✅ |
| Debian 13 | ✅ | ✅ | ✅ | ❌ | ❌ |
| Ubuntu 24.04 | ✅ | ✅ | ✅ | ✅ | ❌ |
{.matrix}

## Using the whole canvas {#full-width}

`{.full-width}` lets the table leave the reading column and take the article's
full width. Use it for many short columns that would otherwise scroll.

```markdown {title="Source"}
| Language | Code | Sidebar | Search | TOC | Print | Status |
| --- | --- | --- | --- | --- | --- | --- |
| 简体中文 | `zh` | ✅ | ✅ | ✅ | ✅ | Reviewed |
| English | `en` | ✅ | ✅ | ✅ | ✅ | Reviewed |
{.full-width}
```

| Language | Code | Sidebar | Search | TOC | Print | Status |
| --- | --- | --- | --- | --- | --- | --- |
| 简体中文 | `zh` | ✅ | ✅ | ✅ | ✅ | Reviewed |
| English | `en` | ✅ | ✅ | ✅ | ✅ | Reviewed |
{.full-width}

## Field lists {#fields}

`{.fields}` renders the table as a definition list: the first column is the
name, the last is the description, and the columns between are metadata. It is
the form for configuration keys, command flags and API fields. See
[Fields](/docs/components/fields/) for everything it can do.

```markdown {title="Source"}
| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `offline_search` | boolean | `false` | Build the local search index |
| `page_width` | string | `normal` | Width of the reading column |
{.fields meta="type default"}
```

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `offline_search` | boolean | `false` | Build the local search index |
| `page_width` | string | `normal` | Width of the reading column |
{.fields meta="type default"}

## Numbered tables {#numbered}

Books and long manuals refer to tables by number. Add `num`, with an optional
`#id` and `caption`: the table is wrapped in a `<figure>` labeled "Table N." in
the page's language, `xref` can link to it, and it appears in the book's list
of tables. You choose the numbers; the theme does not count. The `id` defaults
to `tbl-<num>`.

```markdown {title="Source"}
| Isolation level | Dirty read | Non-repeatable read | Phantom read |
| --- | --- | --- | --- |
| Read committed | no | yes | yes |
| Repeatable read | no | no | yes |
| Serializable | no | no | no |
{#tbl-iso num="9-1" caption="Anomalies each PostgreSQL isolation level permits"}

See {{</* xref tbl="9-1" anchor="tbl-iso" */>}}.
```

| Isolation level | Dirty read | Non-repeatable read | Phantom read |
| --- | --- | --- | --- |
| Read committed | no | yes | yes |
| Repeatable read | no | no | yes |
| Serializable | no | no | no |
{#tbl-iso num="9-1" caption="Anomalies each PostgreSQL isolation level permits"}

See {{< xref tbl="9-1" anchor="tbl-iso" />}}.

## Tables as tabs {#tabs}

Adjacent tables with `{tab="…"}` form a tab set, using the same rules as adjacent fences.
`group` on the first table enables URL hashes, synchronization, and saved selections. Each later table needs `value`.
See [Tabs](/docs/components/tabs/) for the complete rules.

```markdown {title="Source"}
| Directory | Contents |
| --- | --- |
| `content/` | Pages |
| `data/` | Landing and release data |
{tab="Content" group="repo-layout" value="content"}

| Directory | Contents |
| --- | --- |
| `assets/` | SSCSS and image resources |
| `static/` | Files copied verbatim |
{tab="Assets" value="assets"}
```

| Directory | Contents |
| --- | --- |
| `content/` | Pages |
| `data/` | Landing and release data |
{tab="Content" group="repo-layout" value="content"}

| Directory | Contents |
| --- | --- |
| `assets/` | SSCSS and image resources |
| `static/` | Files copied verbatim |
{tab="Assets" value="assets"}

## Output {#outputs}

| Output | Shape |
| --- | --- |
| HTML | A focusable `<div class="td-table-scroll">` around the `<table>`; matrix and full-width are modifier classes on that wrapper |
| Print | Complete static content with a keyboard-scrollable region in the browser preview; print-media CSS expands the region for paper output |
| Markdown | The source table and its attribute line, emitted as written |
| RSS | The complete static table |

Tables load no script.

## Parameter reference {#reference}

The attribute line on the row below the table:

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `.full-width` | marker | none | Exceed the reading column and use the article canvas |
| `.matrix` | marker | none | First column as row header, header and first column pinned, other cells centred |
| `.fields` | marker | none | Render as a definition list, see [Fields](/docs/components/fields/) |
| `caption` | plain text | none | Visible table caption; on `.fields` it labels the list |
| `meta` | role list | none | Names the meaning of the middle `.fields` columns: `type` `required` `default` `-`; requires `.fields` |
| `#id` | identifier | `tbl-<num>` when `num` is set | `[A-Za-z][A-Za-z0-9_.:-]*`; lands on the `<table>`, or on the `<figure>` for a numbered table |
| `num` | string | none | `[0-9A-Za-z.-]+`; registers a Book table target and prefixes the caption with "Table N." |
| `tab` / `group` / `value` | see [Tabs](/docs/components/tabs/) | none | Adjacent tables become a tab set |
| `class` | class list | none | Left on the `<table>` for site CSS |
| `data-*` / `aria-*` | string | none | Passed through |
{.fields meta="type default"}

Hugo removes `on*` before rendering. A `style` attribute or an unknown key on the attribute line warns and is ignored.

## Limits {#limits}

- `.fields` cannot be combined with `.matrix`, `.full-width`, or `num`.
  `num` and `tab` are mutually exclusive. `group`/`value` require `tab`, and `meta` requires `.fields`.
- The attribute line must immediately follow the table. A blank line makes the braces appear as text.
  To prevent formatters moving the line, wrap it in `<!-- prettier-ignore-start -->` / `<!-- prettier-ignore-end -->`.
- GFM tables do not support merged cells, sorting, or filtering. Split complex tables with merged headers into two tables or use a matrix.
- Cells cannot contain block content. Use `fields`/`field` shortcodes for multiple paragraphs, lists, or fences.
- `.matrix` centering uses CSS. Explicit delimiter-row alignment takes precedence.

## Related {#related}

- [Fields](/docs/components/fields/) — everything `{.fields}` can do
- [Tabs](/docs/components/tabs/) — adjacent tables as a tab set
- [Publishing books](/docs/write/book/) — numbered tables, cross references, the list of tables
- [Code blocks](/docs/components/code/) — where attributes go on the info line instead of the next line

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/components/table.md)
