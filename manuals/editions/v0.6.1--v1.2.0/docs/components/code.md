---
title: Code Blocks
linkTitle: Code Blocks
description: "Show commands, configuration and source code in a Markdown fence with a filename, exact copying, line numbers, highlighting, wrapping, folding and linkable lines."
weight: 30
search_keywords: [Code Block, fence, copy, lineNos, hl-lines, collapse, wrap, Chroma, syntax highlighting]
aliases:
  - /docs/components/code-blocks/
---

Commands, configuration files and source code go in an ordinary Markdown
fence. Hugo's built-in Chroma highlighter colors it while the site builds, so
the page ships highlighted HTML and the browser runs no highlighter. Attributes
on the fence's opening line add what readers of technical docs rely on: a
filename above the code, a copy button that copies exactly the right text, line
numbers, folding for long files, and links to individual lines. Fences for
diagrams and data, such as `mermaid`, `echarts` and `filetree`, are separate
components with their own pages.

## Shortest form {#minimal}

````markdown {title="Source"}
```sql
SELECT datname, numbackends FROM pg_stat_database ORDER BY numbackends DESC;
```
````

```sql
SELECT datname, numbackends FROM pg_stat_database ORDER BY numbackends DESC;
```

Every fence gets the full frame and a copy button, even without attributes; a
block without a title simply has no title bar. The copy button sits at the top
right and appears when the pointer is over the block or focus is inside it, and
on touch screens it is always visible. The language is not displayed, but site
CSS can read it from the block's `data-td-language` attribute.

The language tag is a Chroma lexer name, and Chroma has a lexer for most
languages and file formats. A `diff` fence, for example, shows added and
removed lines in their own colors, with no extra component:

````markdown {title="Source"}
```diff {title="a change to hugo.yml"}
 params:
   ui:
-    sidebar_menu_compact: true
+    sidebar_menu_compact: false
     sidebar_menu_foldable: true
```
````

```diff {title="a change to hugo.yml"}
 params:
   ui:
-    sidebar_menu_compact: true
+    sidebar_menu_compact: false
     sidebar_menu_foldable: true
```

## Filename titles {#title}

`title` adds a title bar above the code, usually the file's name or path, so
readers know where the snippet belongs. It also becomes the block's accessible
name.

````markdown {title="Source"}
```yaml {title="hugo.yml"}
markup:
  goldmark:
    parser:
      attribute:
        block: true
    renderer:
      unsafe: true
```
````

```yaml {title="hugo.yml"}
markup:
  goldmark:
    parser:
      attribute:
        block: true
    renderer:
      unsafe: true
```

`filename` is an alias for `title`. If a fence has both, the build warns and
uses `filename`.

## Line numbers, start line and highlighting {#line-numbers}

`lineNos="inline"` puts line numbers in the code column, and `lineNoStart`
sets the first number, which helps when the snippet is an excerpt of a longer
file. `hl_lines` highlights the lines you want the reader to look at. It counts
the lines inside the fence from 1, whatever `lineNoStart` says.

````markdown {title="Source"}
```ini {title="postgresql.conf" lineNos="inline" lineNoStart=120 hl_lines="2 4-5"}
shared_buffers = 8GB
max_connections = 200
work_mem = 64MB
wal_level = replica
max_wal_senders = 10
```
````

```ini {title="postgresql.conf" lineNos="inline" lineNoStart=120 hl_lines="2 4-5"}
shared_buffers = 8GB
max_connections = 200
work_mem = 64MB
wal_level = replica
max_wal_senders = 10
```

`lineNos="table"` puts the numbers in a column of their own, so a reader who
selects the code by hand does not pick up the numbers. The copy button leaves
them out in both modes.

````markdown {title="Source"}
```bash {title="deployment in three commands" lineNos="table"}
./configure -c rich
./install.yml
pig ext install pg_duckdb
```
````

```bash {title="deployment in three commands" lineNos="table"}
./configure -c rich
./install.yml
pig ext install pg_duckdb
```

Hugo's other highlighting options, such as `tabWidth` for the number of
spaces a tab expands to, pass straight through to Chroma. `style` has no
effect by default: OINK highlights with CSS classes so that code colors follow
light and dark mode, and a Chroma style applies only after you switch to
inline styles with `params.highlight_classes: false`.

## Wrapping long lines {#wrap}

`wrap=true` changes display only: the source is unchanged and so is the text you
copy. Without it, long lines scroll horizontally.

````markdown {title="Source"}
```text {title="config/artifacts.env" wrap=true}
ARTIFACT_URL=https://repo.pigsty.io/pkg/infra/v3.6.0/infra-pkg-v3.6.0.el9.x86_64.tgz
CHECKSUM=sha256:6d3dce4f7acb18f586469adcb80ab35f3e859f9837786e151cfbc2b3c0f587b2
```
````

```text {title="config/artifacts.env" wrap=true}
ARTIFACT_URL=https://repo.pigsty.io/pkg/infra/v3.6.0/infra-pkg-v3.6.0.el9.x86_64.tgz
CHECKSUM=sha256:6d3dce4f7acb18f586469adcb80ab35f3e859f9837786e151cfbc2b3c0f587b2
```

`wrap=true` cannot coexist with table line numbers: the number column and the
code column are two table cells, and wrapping puts them out of step. Writing
both warns and disables wrapping, suggesting `lineNos="inline"` or dropping the
wrap. Strict publishing rejects the warning.

## Folding long code {#collapse}

`collapse=N` shows the first N lines with a "Show all M lines" button under
them, where M is the block's total line count, so a complete configuration file does not push the explanation off the
screen.

````markdown {title="Source"}
```yaml {title="hugo.yml" collapse=8}
baseURL: https://oink.pgsty.com/
title: OINK
defaultContentLanguage: en
languages:
  en:
    languageName: English
    weight: 1
  zh:
    languageName: 简体中文
    weight: 2
params:
  offline_search: true
  ui:
    sidebar_menu_foldable: true
```
````

```yaml {title="hugo.yml" collapse=8}
baseURL: https://oink.pgsty.com/
title: OINK
defaultContentLanguage: en
languages:
  en:
    languageName: English
    weight: 1
  zh:
    languageName: 简体中文
    weight: 2
params:
  offline_search: true
  ui:
    sidebar_menu_foldable: true
```

Folding only hides lines on screen. The page contains the whole file, so it
is complete without JavaScript, for screen readers and on paper. A block no
longer than N lines gets no button. Folding works together with wrapping and
never cuts a wrapped line in half.

## What gets copied {#copy}

By default the whole source is copied. Terminal sessions — the `console` and
`shell-session` lexers — copy the commands only: prompted lines survive, the
prompts themselves and the output lines are dropped. Copying the block below
gives two commands, with no `$` and no output.

````markdown {title="Source"}
```console
$ pig ext list duckdb
name       version  category
pg_duckdb  1.0.0    OLAP
$ pig ext install pg_duckdb
INFO installing pg_duckdb
```
````

```console
$ pig ext list duckdb
name       version  category
pg_duckdb  1.0.0    OLAP
$ pig ext install pg_duckdb
INFO installing pg_duckdb
```

To copy prompts and output too, write `copy="all"`. Using `copy="command"` on an
ordinary lexer such as `bash` or `sh` warns and uses `copy="all"`, because those
cannot tell prompt, command and output apart. Strict publishing rejects the
warning. For multi-line commands, write the
continuation prompt (usually `>`) on the continuation lines, or they are treated
as output and excluded.

When a session-lexer block contains no prompt at all, the copy button reports
failure: the icon turns to its error state, an error is logged to the console,
and the clipboard is untouched. It never falls back to copying everything.

`copy=false` removes the copy button from one block — useful for a
counter-example nobody should paste:

````markdown {title="Source"}
```yaml {title="counter-example: an invalid boolean" copy=false}
params:
  ui:
    image_zoom: sometimes   # wrong: use true or false
```
````

```yaml {title="counter-example: an invalid boolean" copy=false}
params:
  ui:
    image_zoom: sometimes   # wrong: use true or false
```

To turn copying off by default, use `params.ui.code_copy: false`. An explicit
`copy` attribute on a fence overrides that default (see
[Configuration](/docs/customize/config/)). The copy button
is icon-only; success and failure swap the icon and announce a localized status.
What is copied keeps indentation, blank lines and Unicode, drops line numbers,
and ends with exactly one newline.

## Line links and stable IDs {#line-links}

To link to "line 4" from your text, give the fence an `id` and set
`anchorLineNos=true`. Each line number then becomes a link to `#<id>-<line>`:

````markdown {title="Source"}
```sql {id="ex-explain" title="explain.sql" lineNos="table" anchorLineNos=true}
EXPLAIN (ANALYZE, BUFFERS)
SELECT relname, n_live_tup
FROM pg_stat_user_tables
WHERE n_live_tup > 1000
ORDER BY n_live_tup DESC;
```

Jump to [line 4](#ex-explain-4).
````

```sql {id="ex-explain" title="explain.sql" lineNos="table" anchorLineNos=true}
EXPLAIN (ANALYZE, BUFFERS)
SELECT relname, n_live_tup
FROM pg_stat_user_tables
WHERE n_live_tup > 1000
ORDER BY n_live_tup DESC;
```

Jump to [line 4](#ex-explain-4).

Without an `id` the theme still generates one that is unique on the page, but it
depends on where the fence sits in the page — insert another fence above it and
the ID changes. Only an author-written `id` is a permanent link. IDs must not
contain whitespace or control characters, and must not collide with any other
viewport, tab, panel, title or line-anchor ID on the page. Invalid or duplicate
IDs warn, and strict publishing rejects the warning.

## Numbered examples {#numbered}

In a book or a long manual, number the snippets: `num` plus `caption` turns the
fence into a Book "example" target that `xref` can reference and that appears in
the book-wide list of examples. The number is written by the author — the theme
never counts — and `id` defaults to `eg-<num>`.

````markdown {title="Source"}
```sql {num="4-1" caption="Bloat ratio per table" #eg-bloat}
SELECT schemaname, relname, n_dead_tup, n_live_tup
FROM pg_stat_user_tables
WHERE n_dead_tup > n_live_tup * 0.2;
```

See {{</* xref eg="4-1" anchor="eg-bloat" */>}}.
````

```sql {num="4-1" caption="Bloat ratio per table" #eg-bloat}
SELECT schemaname, relname, n_dead_tup, n_live_tup
FROM pg_stat_user_tables
WHERE n_dead_tup > n_live_tup * 0.2;
```

See {{< xref eg="4-1" anchor="eg-bloat" />}}.

`num` and `caption` must appear together. A lone caption is ignored and a lone
number is dropped with a warning; strict publishing rejects the warning.
`num` is mutually exclusive with the tab attribute `tab`. For numbering and
indexing figures, tables and equations, see
[publishing books](/docs/write/book/).

## A set of fences as tabs {#tabs}

Consecutive fences that each have a `tab` attribute become one tab set, which
suits the same command for different package managers. A `group` on the first
fence lets readers share a link to a tab, keeps groups with the same name in
sync, and remembers the reader's choice.

````markdown {title="Source"}
```bash {tab="Homebrew" group="oink-install" value="brew"}
brew install hugo
```
```bash {tab="APT" value="apt"}
sudo apt install hugo
```
````

```bash {tab="Homebrew" group="oink-install" value="brew"}
brew install hugo
```
```bash {tab="APT" value="apt"}
sudo apt install hugo
```

[Tabs](/docs/components/tabs/) has the group syntax, URL hashes,
synchronization and tabs that hold prose.

## Things that bite {#pitfalls}

- Showing a shortcode in the docs: a fence does not stop Hugo from parsing, so a
  `{{</* tabs */>}}` written inside a code block still executes. To display it
  verbatim, add a comment marker inside each delimiter —
  <code>&#123;&#123;&lt;/&#42; tabs &#42;/&gt;&#125;&#125;</code>, and
  <code>&#123;&#123;%/&#42; steps &#42;/%&#125;&#125;</code> for the percent
  form. Every shortcode shown on this page is written that way.
- Fences inside fences: four backticks outside, three inside — every "Source"
  block on this page does it. Add another backtick when the inner block has
  fences of its own.
- Attributes go on the info line: a fence's attributes follow the language on
  the opening line. Only tables and images take their attributes on the line
  below. Put them on the next line and you get a visible line of braces.
- Unknown, unsafe, and theme-reserved attributes warn and are ignored in
  ordinary preview; the message lists the allowed names. Strict publishing
  rejects every such warning.
- Fences in list items: indent them to line up with the item's content (three
  spaces after `1.`), or the fence leaves the list.

## Output {#outputs}

The copy and fold buttons appear only once the page script is running, and a
page with no copy or fold control does not load that script at all. Print
shows every block in full, without buttons and with its title bar, and long
blocks may break across pages. The page's Markdown output keeps each fence as
written, attributes included.

## Parameter reference {#reference}

Inside the `{…}` after the language on the opening line, OINK's own attributes:

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | non-empty string | none | The visible title bar (usually a filename) and the accessible name |
| `filename` | non-empty string | none | Historical alias of `title`; both together warn and use `filename` |
| `copy` | `all` `command` `true` `false` | `command` for session lexers, `all` otherwise | `true` is `all`; `command` is allowed only on `console`/`shell-session` |
| `wrap` | boolean | `false` | Visual wrapping, source unchanged; mutually exclusive with table line numbers |
| `collapse` | positive integer | none | Lines shown initially; ignored when the block is shorter |
| `label` | non-empty string | derived from the title | Accessible name, not displayed; mutually exclusive with `aria-label` |
| `id` | non-empty token | generated | Stable block ID and line-anchor prefix; no whitespace |
| `tab` | non-empty string | none | Tab label, see [Tabs](/docs/components/tabs/); mutually exclusive with `num` |
| `group` | `^[a-z][a-z0-9_-]*$` | none | On the first fence of a set; enables hash / sync / persistence; requires `tab` |
| `value` | `^[a-z0-9][a-z0-9_-]*$` | none | Required on every fence of a group, forbidden without one; requires `tab` |
| `num` | `[0-9A-Za-z.-]+` | none | Numbered example (Book `eg`); must appear with `caption` |
| `caption` | plain text | none | The numbered example's caption; must appear with `num` |
| `class` | class list | none | Appended to the `.td-code` root element |
| `data-*` / `aria-*` / `role` | string | none | Passed through to the root element |
{.fields meta="type default"}

`title`, `filename` and `label` already give the block an accessible name and
`role="group"`. Any of them together with `aria-label`, `aria-labelledby` or
`role` warns and ignores the conflicting attribute; strict publishing rejects
the warning. Those three attributes pass through only when the block has
neither a title nor a `label`.

The same line also takes Chroma options, which the theme hands to Hugo unchanged:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `lineNos` | `false` `inline` `table` | `false` | Line-number style; `table` is mutually exclusive with `wrap=true` |
| `lineNoStart` | positive integer | `1` | First displayed number; does not affect how `hl_lines` counts |
| `hl_lines` | lines and ranges | none | For example `"2 4-5"`, counted over the source lines in the fence |
| `anchorLineNos` | boolean | `false` | Line numbers become anchor links prefixed with the block's `id` |
| `tabWidth` | positive integer | Hugo's default | Spaces a tab expands to |
{.fields meta="type default"}

## Limits {#limits}

- No swapping the highlighter: there is no Shiki, no Twoslash, no
  browser-side highlighting and no runnable playground. For patches use a `diff`
  fence — Chroma's `.gi`/`.gd` are the added / removed line styles.
- `copy="command"` recognizes session lexers only: on any other language it
  warns and falls back to copying everything; strict publishing rejects the
  warning.
- A generated ID is not a permanent link: write `id` when you intend to share
  one.
- `mermaid`, `math`, `chem`, `markmap`, `plantuml`, `echarts`, `infographic`,
  `checksums`, `filetree` and `gallery` are not code blocks: each has its own
  render hook, no shell around it and no copy button.

## Related {#related}

- [Tabs](/docs/components/tabs/) — the full rules for assembling adjacent fences
- [Include](/docs/components/include/) — pull a real file from the repository in as a code block
- [Publishing books](/docs/write/book/) — numbered examples, cross references, the list of examples
- [Print](/docs/customize/print/) — what long code looks like on paper

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/components/code.md)
