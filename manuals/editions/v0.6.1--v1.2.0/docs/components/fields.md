---
title: Fields
linkTitle: Fields
description: "Add `{.fields}` to a table to document configuration keys, command flags, and API fields. Entries adapt to narrow screens and have individual anchors."
weight: 60
search_keywords: [Fields, field, configuration key, parameter, API field, meta, type, required, default, definition list, anchor]
---

A field list documents named settings: configuration keys, command-line flags,
API fields. Each name sits on its own line with small chips for its type,
whether it is required and its default, and the description runs underneath at
full width, so a long description never gets squeezed into a narrow table
column on a phone. Every entry also gets its own anchor, which you can paste
into an issue or a chat to point at one setting.

A field list suits reference material. When readers compare many rows across
the same columns, keep a plain table; when the content is a sequence of
actions, use [Steps](/docs/components/steps/).

## Shortest form {#minimal}

Write a pipe table with at least two columns and put `{.fields}` on the line
right after it. The first column is the name, the last column is the
description, and every column in between is metadata.

```markdown {title="Source"}
| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `offline_search` | boolean | `false` | Build the local search index and enable the command palette |
| `offline_search_max_results` | integer | `10` | Maximum number of search results |
| `page_width` | string | `normal` | Reading column width: `normal` `wide` `full` |
{.fields}
```

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `offline_search` | boolean | `false` | Build the local search index and enable the command palette |
| `offline_search_max_results` | integer | `10` | Maximum number of search results |
| `page_width` | string | `normal` | Reading column width: `normal` `wide` `full` |
{.fields}

Each metadata cell is shown as "Header: value". The theme does not read
meaning into header text, so `Type` here is only a label; to get the standard
chips, assign roles with `meta` as described in the next section. Cells accept
inline Markdown such as code, emphasis and links, and an empty metadata cell is
left out.

## Semantic columns with `meta=` {#meta}

`meta` says, in order, what each middle column means: `type`, `required`,
`default`, or `-` to keep the header as a plain label. With it, the table form
renders the same chips as the shortcode form.

```markdown {title="Source"}
| Parameter | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `baseURL` | string | yes | | Site address, subpath included |
| `title` | string | yes | | Site name, shown in the navbar and the tab |
| `defaultContentLanguage` | string | | `en` | Default language; decides which language unprefixed paths belong to |
{.fields meta="type required default"}
```

| Parameter | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `baseURL` | string | yes | | Site address, subpath included |
| `title` | string | yes | | Site name, shown in the navbar and the tab |
| `defaultContentLanguage` | string | | `en` | Default language; decides which language unprefixed paths belong to |
{.fields meta="type required default"}

The rules:

- `meta` should name a role for every middle column — exactly the column count
  minus two. Too many or too few warns and ignores `meta`; strict publishing
  rejects the warning.
- A `required` column is "non-empty means true": "yes", "是" or "✔" all read the
  same, and the rendered chip is the untranslated `required`. An empty cell
  shows nothing. Leave optional fields empty: `no` and `否` are non-empty too.
- `type` and `default` cells with no inline markup of their own are wrapped in
  code formatting, matching the shortcode form.
- The three semantic chips always display in the order `type`, `required`,
  `default`, whatever order the columns are in; `-` columns follow, in column
  order.

`-` mixes with semantic roles, which is how you keep one custom label:

```markdown {title="Source"}
| Environment variable | Type | Scope | Description |
| --- | --- | --- | --- |
| `HUGO_MODULE_WORKSPACE` | string | build | Points at `go.work` so the theme resolves from a local checkout |
| `HUGO_ENV` | string | build | Selects production mode; OINK fingerprints CSS/JS assets. Use `--minify` to minify HTML |
{.fields meta="type -"}
```

| Environment variable | Type | Scope | Description |
| --- | --- | --- | --- |
| `HUGO_MODULE_WORKSPACE` | string | build | Points at `go.work` so the theme resolves from a local checkout |
| `HUGO_ENV` | string | build | Selects production mode; OINK fingerprints CSS/JS assets. Use `--minify` to minify HTML |
{.fields meta="type -"}

## Labels and container IDs {#caption-id}

`caption` puts a visible label above the list and also names it for screen
readers. `id` sets the ID of the outer container, so you can link to the whole
list or style it from site CSS.

```markdown {title="Source"}
| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `image_zoom` | boolean | `false` | Turn image zoom on |
| `featured_image` | string | `none` | Article image mode: `none`, `banner`, `wash` or `hero` |
{.fields caption="params.ui" id="zoom-params" meta="type default"}
```

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `image_zoom` | boolean | `false` | Turn image zoom on |
| `featured_image` | string | `none` | Article image mode: `none`, `banner`, `wash` or `hero` |
{.fields caption="params.ui" id="zoom-params" meta="type default"}

## Every entry is linkable {#anchors}

Each entry gets a `field-<name>` anchor, and a link icon appears beside the
name on hover. `page_width` in the first list on this page, for example, is
[#field-page_width](#field-page_width). When separate lists on one page reuse a name,
the second anchor gets `-2`, the third `-3` (unlike headings, which Goldmark
suffixes `-1`, `-2`).

Only HTML adds these entry anchors. Print and RSS combine pages and omit the entry IDs.

## The shortcode form {#shortcode}

A table cell cannot hold paragraphs, lists or code blocks. When a description
needs them, write the list with the `fields` and `field` shortcodes instead.

````markdown {title="Source"}
{{</* fields label="Common pig flags" */>}}
{{</* field name="--config" type="path" required=true */>}}
Path to the configuration file. Relative paths resolve against the working
directory.

When `PIG_CONFIG` is also set, the command-line flag wins.
{{</* /field */>}}
{{</* field name="--log-level" type="string" default="info" */>}}
Log level, from low to high:

- `debug`: print every remote call
- `info`: the default
- `error`: output only on failure
{{</* /field */>}}
{{</* field name="--dry-run" type="boolean" default=false */>}}
Print what would happen and change nothing:

```bash
pig ext install pg_duckdb --dry-run
```
{{</* /field */>}}
{{</* /fields */>}}
````

{{< fields label="Common pig flags" >}}
{{< field name="--config" type="path" required=true >}}
Path to the configuration file. Relative paths resolve against the working
directory.

When `PIG_CONFIG` is also set, the command-line flag wins.
{{< /field >}}
{{< field name="--log-level" type="string" default="info" >}}
Log level, from low to high:

- `debug`: print every remote call
- `info`: the default
- `error`: output only on failure
{{< /field >}}
{{< field name="--dry-run" type="boolean" default=false >}}
Print what would happen and change nothing:

```bash
pig ext install pg_duckdb --dry-run
```
{{< /field >}}
{{< /fields >}}

Write `required=true` and `default=false` without quotes, because quoted they
are strings rather than booleans. `default` accepts any scalar and shows
`default=0` and `default=""` as written, the empty string as `""`; without
`default`, no default chip appears. Every `field` needs a non-empty body and
must sit directly inside `fields`.

## Which form to use {#which}

| Situation | Use |
| --- | --- |
| One-sentence descriptions that fit in a table cell | table + `{.fields}` |
| Descriptions with paragraphs, lists or code blocks | the `fields`/`field` shortcode |
| Readers comparing many rows across the same columns | a plain table, not a field list |
| Content that is a sequence of actions | [Steps](/docs/components/steps/) |

Prefer the table form whenever it fits: GitHub still shows it as a readable
table, and the page's Markdown output keeps it as one.

## Output {#outputs}

| Output | Shape |
| --- | --- |
| HTML | `<div class="td-fields">` around a semantic `<dl>`; entries carry `#field-<name>` anchors and self-links |
| Print | The complete definition list, without entry anchors |
| Markdown | The table form keeps the source table; the shortcode form emits a bulleted list of "`name` — type; required; default: value" plus the indented description |
| RSS | The complete static `<dl>`, without entry anchors |

No script is loaded.

## Parameter reference {#reference}

The table attribute line, on the row below the table:

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `.fields` | marker | none | Required; renders the table as a field list |
| `meta` | role list | none | Space-separated `type` `required` `default` `-`; one per middle column; semantic roles cannot repeat |
| `caption` | plain text | none | Visible label and the list's accessible name |
| `id` | identifier | none | ID of the outer container |
| `class` | class list | none | Passed through for site CSS |
| `data-*` / `aria-*` | string | none | Passed through |
{.fields meta="type default"}

The `fields` shortcode:

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `label` | non-empty string | | Visible label; the same thing the table's `caption` does |
| `id` | identifier | | Container ID; no whitespace, quotes, `<`, `>` or `&` |
| `class` / `data-*` / `aria-*` | string | | The same policy as the table attribute line |
{.fields meta="type required"}

The `field` shortcode:

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `name` | non-empty string | yes | The field name |
| `type` | non-empty string | | Type label such as `boolean`, `string[]`, `duration` |
| `required` | boolean | | `true` shows the untranslated `required` chip; defaults to `false` |
| `default` | scalar | | String / boolean / integer / float; `false`, `0` and `""` all display |
{.fields meta="type required"}

## Limits {#limits}

- The first column must be non-empty and unique within one table; a duplicate or
  empty name warns and skips that row, and strict publishing rejects the warning.
- `.fields` cannot combine with `.matrix`, `.full-width` or `num`, and `meta`
  cannot appear on a table without `.fields`.
- Block content does not fit in a table cell: paragraphs, lists and fences need
  the shortcode form.
- `required` and `default` are untranslated API vocabulary and stay in English
  in every language. They are contract words, not interface copy.
- No `kind`, `since`, `deprecated`, `location`, per-field links or nested
  structures, and nothing parses TypeScript or an OpenAPI schema at build time.

## Related {#related}

- [Tables](/docs/components/table/) — the rest of the attribute line and the exclusion rules
- [Configuration](/docs/customize/config/) — the full site parameter table, itself a field list
- [Front matter](/docs/write/frontmatter/) — the full front matter table
- [Steps](/docs/components/steps/) — ordered actions do not belong in a field list

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/components/fields.md)
