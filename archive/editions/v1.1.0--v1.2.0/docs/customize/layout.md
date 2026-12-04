---
title: Layouts and page types
linkTitle: Layouts and page types
description: "Choose which shell a page renders in, and tune its sidebar, table of contents, section index and page width."
weight: 50
search_keywords:
  [layout, page type, shell, sidebar, table of contents, TOC, section index, page width, type]
---

Every page renders in a shell: the reading shell, with a sidebar on the left
and an outline on the right, or a plain single column. The page's `type`
chooses the shell, not the folder it lives in, so documentation can sit
anywhere under `content/`. To give an operations handbook in
`content/handbook/` the documentation shell, set the type on its section and
cascade it to every page below:

```yaml {title="content/handbook/_index.md"}
---
title: Operations handbook
type: docs
cascade:
  type: docs
---
```

Where content goes and how the sidebar tree follows the folders is covered in
[Organizing content](/docs/write/organize/); this page covers the shell around
it.

## Shell types {#shell-types}

`params.ui.shell_types` lists the types that use the reading shell with a
sidebar:

```yaml {title="hugo.yml"}
params:
  ui:
    shell_types: [docs, book, blog, swagger]
```

| type | Shell |
| --- | --- |
| `docs` | The documentation shell: left sidebar (section switcher + tree) + body + right-hand outline |
| `book` | The documentation shell, plus numbered targets, the `reading_width` measure and the draft banner |
| `blog` | The documentation shell, with the sidebar expanded by default and RSS as the left half of the title row |
| `swagger` | The documentation shell, with the body handed to Swagger UI or Redoc — see [API reference pages](/docs/write/openapi/) |
| Any other type | An ordinary page: navbar + single-column body + footer, with no sidebar |

Taxonomy and term pages are not in this table but use the same shell.

Assigning a type to a subtree uses a cascade, which is how documentation ends up
at an arbitrary path:

```yaml {title="content/handbook/_index.md"}
---
title: Operations handbook
type: docs
cascade:
  type: docs
---
```

### Section roots are only navigation starting points {#sections}

```yaml {title="hugo.yml"}
params:
  ui:
    docs_section: docs
    blog_section: blog
```

These two keys **do not decide the shell**. They tell the theme where the
documentation and blog trees are rooted, for resolving the sidebar root, quick
links and default icons. The `content/handbook/` example above still has the
documentation shell, and leaving `docs_section` at `docs` does not affect it.

To make a docs page's sidebar root the site home rather than the documentation
section:

```yaml {title="hugo.yml"}
params:
  ui:
    docs_sidebar_root: home # home | section
```

Those are the only two values. Anything else warns and uses `section` in
ordinary preview; `--panicOnWarning` rejects the warning during publishing.

### Documentation at the site root {#docs-at-root}

A site that is mostly documentation can serve it from the URL root, as
`/install/` rather than `/docs/install/`, while the source stays in
`content/docs/`. It takes three changes, made together.

First, drop the `docs/` segment from URLs with Hugo's own `permalinks`:

```yaml {title="hugo.yml"}
permalinks:
  page:
    docs: /:sections[1:]/:slug/
  section:
    docs: /:sections[1:]
```

Second, stop each language's site root index (`content/_index.md`,
`content/_index.zh.md`, …) from rendering, so it no longer competes with the
docs section for the same output path while remaining a valid link target:

```yaml {title="content/_index.md"}
---
title: Product Docs
build: { render: link }
---
```

Third, root the sidebar at the site home, so the sidebar and the
previous/next links walk one tree:

```yaml {title="hugo.yml"}
params:
  ui:
    sidebar_root_enabled: true
    docs_sidebar_root: home
```

With `docs_sidebar_root: home`, every top-level section joins that tree. Take
out the ones that are not part of the reading order, such as the blog, a
community page or downloads, with `toc_root: true` in their `_index.md`; they
then appear neither in the tree nor in the paging order:

```yaml {title="content/blog/_index.md"}
---
title: Blog
toc_root: true
---
```

The documentation now shares the URL root with every other section, so build
with `--printPathWarnings` and resolve any duplicate target before you
publish.

### Landing pages {#landing}

A page with `layout: landing` gets neither shell: it keeps the navbar and
footer and fills the width between them with sections such as a hero, cards
and pricing. See [Home and landing pages](/docs/customize/home/#landing-page).

## Sidebar {#sidebar}

The sidebar tree uses the structure of `content/`. It sorts by `weight` and
uses `linkTitle` labels when present. You can adjust its density and size:

```yaml {title="hugo.yml"}
params:
  ui:
    sidebar_menu_compact: true
    sidebar_menu_foldable: true
    sidebar_menu_truncate: 2000
    sidebar_width_min: 220
    sidebar_width_max: 480
    sidebar_item_overflow: ellipsis # ellipsis | wrap
    sidebar_expand_levels: 2
```

- `sidebar_menu_compact` expands only the current branch and adjacent branches. The value `false` expands the complete tree.
- `sidebar_menu_foldable` lets readers expand and collapse sections manually. Blog sections start expanded. To start one collapsed, set `sidebar_expanded: false` in its `_index.md`.
- `sidebar_expand_levels` is how many levels are expanded by default.
- `sidebar_menu_truncate` limits rendered entries per section. This keeps the HTML usable for a thousand-page tree.
- `sidebar_width_min` / `sidebar_width_max` set desktop drag-resizing limits in pixels. The browser stores the adjusted width locally. Double-click the divider to restore the default.
- `sidebar_item_overflow` defaults to `ellipsis`, which truncates long titles. For many long titles, use `wrap`.

At `sidebar_cache_limit`, pages with the same effective settings may share a
neutral rendered tree. It remains visible and navigable without JavaScript.
The shell runtime only adds the current path and opens its ancestors. Page or
cascade overrides select the matching cached variant. A Book page with
`sidebar_headings` enabled keeps its page-specific tree instead.

Fold state, width and scroll position are stored locally per language. Below
`md` the sidebar becomes a drawer with a backdrop.

To drop the sidebar on one page, use front matter:

```yaml {title="content/docs/fullscreen-report.md"}
---
title: Full-screen report
sidebar_enabled: false
---
```

### An explicit navigation tree, data/docs_nav.json {#docs-nav}

The sidebar tree is derived from `content/` by default. A site may also supply
an explicit navigation manifest, and the theme renders from it when three
conditions hold together:

- The site has a `data/docs_nav.json` containing a `sections` key;
- The page's type is `docs` or `book`;
- The resolved sidebar root is not the site home.

The file is a nested node tree. Each node's `page` points at a content path,
`url` is its link, and `children` are its children; `active_path_by_url` records
the ancestor chain for each URL, used for highlighting the current entry:

```json {title="data/docs_nav.json"}
{
  "sections": [
    {
      "page": "/docs/start",
      "url": "/docs/start/",
      "children": [{ "page": "/docs/start/install", "url": "/docs/start/install/" }]
    }
  ],
  "active_path_by_url": {
    "/docs/start/install/": ["/docs/start/"]
  }
}
```

Write these paths without a language prefix or the deployment subpath from
`baseURL`. Since OINK 1.1, both prefixes are stripped before comparison,
so the same `/docs/start/` key works at `/zh/docs/start/` and
`/handbook/zh/docs/start/`. Rendered links retain the real language and deployment
prefixes.

That tree also decides the paging order, so the sidebar and previous / next
never disagree. An empty `sections` array warns and falls back to the content
tree; a `page` that does not exist warns and skips that entry. Strict publishing
rejects either warning. Placeholder nodes with `manual_link` and
`sidebar_divider` rows stay in the sidebar without becoming paging targets.
In 1.1, a divider section retains its children in this explicit tree too; use
the same [group-only front matter](/docs/write/organize/#group-only) as for the
content-derived tree.

It suits a site whose navigation order is generated by an external tool — a
manual migrated from a Sphinx toctree that has to freeze its existing chapter
order, say. Where order is maintained by `weight` in `content/`, the file is not
needed.

### Sidebar icon density {#sidebar-icons}

A page's `icon` front matter shows in the sidebar. An icon on every leaf makes
a long tree harder to scan, so you can limit them:

```yaml {title="hugo.yml"}
params:
  ui:
    sidebar_icon_policy: groups # all | groups | none
```

| Value | Effect |
| --- | --- |
| `all` (default) | Every entry with an icon shows it |
| `groups` | Only the root and entries with children show icons |
| `none` | No entry icons in the sidebar |

An invalid value warns and uses `all`. This site uses `groups`.

### Expanding headings in the sidebar {#sidebar-headings}

Book pages can expand an h2–h4 branch under the current sidebar row, which helps
navigation inside a long chapter:

```yaml {title="hugo.yml"}
params:
  ui:
    sidebar_headings: 3 # false | true | 2 | 3 | 4
```

An integer sets the deepest level expanded (2–4), `true` means 2 (h2 only), and
`false` turns it off. Out of range warns and disables the branch in ordinary
preview; strict publishing rejects the warning. It applies to `type: book`
pages only, and expands only under the current sidebar row.

## Table of contents {#toc}

The outline on the right lists the page's Markdown headings. Which levels it
collects is Hugo's own setting:

```yaml {title="hugo.yml"}
markup:
  tableOfContents:
    startLevel: 2
    endLevel: 4
    ordered: false
```

The outline always follows the reader: a continuous rail marks the current
section as the page scrolls, with no setting to turn on. Readers can collapse
the right column, and the browser remembers it. Below the `xl` breakpoint the
column hides and the outline moves into the sidebar drawer. An older
configuration may still set `params.ui.scroll_spy` or a page-level
`scroll_spy`; both are accepted and ignored.

To hide the outline on one page, set `notoc: true` in its front matter.

Only headings that reach Hugo's table of contents appear. Headings produced by
Markdown-style shortcodes (`{{%/* … */%}}`) do; headings inside ordinary
shortcodes (`{{</* … */>}}`) usually do not, so write structural headings in
Markdown.

## Section index style {#section-index}

A section with an `_index.md` lists its child pages automatically, in one of two
styles:

```yaml {title="hugo.yml"}
params:
  ui:
    section_index: cards # list | cards
    section_index_columns: 2
```

- `list` (the default): one title plus description paragraph per child page;
- `cards`: a grid of cards reading each child's `title` (or `linkTitle`), `description` and `icon`.

It can be overridden per section. An invalid value warns and falls back during
ordinary preview; `--panicOnWarning` rejects it at the publication gate:

```yaml {title="content/docs/components/_index.md"}
---
title: Components
section_index: cards
section_index_columns: 3
---
```

Related page-level switches: `no_list: true` lists no children;
`simple_list: true` emits a bulleted list with no descriptions; and a child page
with `hide_summary: true` removes itself from the list. **Do not hand-write a
child list**: a hand-written one goes out of step with the sidebar.

## Page width {#page-width}

```yaml {title="hugo.yml"}
params:
  page_width: normal # normal | wide | full
```

`normal` is the usual reading width, `wide` widens the content column, and
`full` fills the viewport. It can be overridden per page or per section; wide
tables, large images and API reference pages often use `wide`:

```yaml {title="content/docs/api/reference.md"}
---
title: API reference
page_width: wide
---
```

Book pages additionally have `reading_width` (`slim` / `normal` / `wide`), which
changes the body's own reading measure without touching the shell. An invalid
value in either key warns and falls back during ordinary preview; strict
publishing rejects the warning.

## Navbar and footer switches {#chrome}

The navbar and footer can be switched per page with top-level front matter
keys, not keys under `ui`. To change a whole section, set them once in its
cascade:

```yaml {title="content/docs/_index.md"}
---
title: Docs
cascade:
  navbar_enabled: false
  footer_style: slim
---
```

What each key does is described in
[Navigation and menus](/docs/customize/navigation/#navbar-disable) and
[Brand and appearance](/docs/customize/brand/#footer); the full list of keys is
in [Page parameters](/docs/write/frontmatter/).

## Verify {#verify}

```bash
hugo --printPathWarnings
```

- The build prints `Total in …` with no ERROR and no WARN;
- A newly created `type: docs` page has a left sidebar. If not, check whether the cascade reaches that page and whether `shell_types` contains the type;
- Drag the sidebar divider, reload and confirm the width persists; double-click restores the default;
- Below `md` the sidebar becomes a closable drawer, and below `xl` the outline moves into the drawer;
- A section index has as many cards as the sidebar has child pages;
- A page with `page_width: wide` is wider than its neighbours;
- With documentation at the site root, `hugo --printPathWarnings` reports no duplicate output paths.

## Related {#related}

- [Configuration](/docs/customize/config/#shell) — defaults of the shell, sidebar and outline settings
- [Organizing content](/docs/write/organize/) — folder structure, `weight` and the sidebar tree
- [Navigation and menus](/docs/customize/navigation/) — navbar, section switcher and pager
- [Home and landing pages](/docs/customize/home/) — data for `layout: landing`
- [Page parameters](/docs/write/frontmatter/) — the front matter keys for per-page overrides

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/customize/layout.md)
