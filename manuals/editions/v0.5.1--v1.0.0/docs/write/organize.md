---
title: Organizing content
linkTitle: Organizing content
description: The directory structure is the sidebar tree — `_index.md` and weight, section index styles, icons and folding, hiding pages, and putting documentation at any path.
weight: 20
search_keywords: [organizing content, directory structure, sidebar, weight, _index, section, type, cascade, sidebar_root_for]
aliases:
  - /docs/content/organize/
---

The folders under `content/` are your navigation. Each folder becomes a group
in the sidebar, each Markdown file a page, and `weight` sets the order, so you
shape the sidebar by arranging files instead of maintaining a separate menu.
The same tree drives the breadcrumbs, the previous/next pager and the child
list on every section page, which keeps all of them in agreement.

## Directories are the sidebar {#tree-is-sidebar}

Hugo calls a folder a section; the Markdown files in it are its pages, and
nested folders are subsections. The sidebar renders that tree level by level,
labels each entry with `linkTitle` (or `title` when there is none), and orders
siblings by `weight`. A product's documentation might look like this:

```filetree {title="content/docs/"}
- content/
  - docs/
    - _index.md                      # the Docs root: type: docs + cascade
    - install/                       # weight: 10
      - _index.md
      - requirements.md              # weight: 10
      - linux.md                     # weight: 20
      - kubernetes.md                # weight: 30
    - operate/                       # weight: 20
      - _index.md
      - backup.md                    # weight: 10
      - upgrade/                     # weight: 20, a page bundle
        - index.md
        - upgrade-dialog.webp
    - reference/                     # weight: 90
      - _index.md
      - configuration.md
```

`upgrade/` is a page bundle: a folder holding `index.md` and the files that
page uses. It appears in the sidebar and gets its URL exactly like a single
file would; see [Creating a page](/docs/write/pages/#new-page).

## Every directory needs an `_index.md` {#index-pages}

A section's own page is the `_index.md` in its folder (`_index.zh.md` for
Chinese). Without it, Hugo still creates the section, but with no title,
description, icon or `weight`: the sidebar shows the bare folder name and you
cannot control its position.

```yaml {title="content/docs/deploy/_index.md"}
---
title: Deploy
linkTitle: Deploy
description: Publish the site to GitHub Pages, Cloudflare Pages or your own Nginx.
weight: 50
icon: fa-solid fa-cloud-arrow-up
---
```

A section's `_index.md` can also carry `cascade`, which applies front matter to
every page below it, so a setting shared by a whole subtree is written once:

```yaml {title="content/docs/reference/_index.md"}
---
title: Reference
weight: 90
cascade:
  pager: false        # no previous / next on any page in this subtree
  search_boost: 0.8   # reference pages rank slightly lower in search
---
```

## Ordering: use multiples of 10 for weight {#weight}

Siblings sort by ascending `weight`; only pages with equal weights fall back to
date and then `linkTitle`. Number in steps of 10 (10, 20, 30) so you can later
insert a page between two others without renumbering them. A section's own
`weight`, set in its `_index.md`, places it among its siblings.

A page without `weight` counts as 0, and Hugo puts such pages after every page
that has one, ordered among themselves by date and title. That order shifts as
content changes, so give every page a `weight`.

## Single file or page bundle {#bundles}

A page with no resources of its own is a single `slug.md`. For a page with
images, cast files, or example files, use a directory. Put `index.md` and the
resources in that directory. The two shapes look identical in the sidebar and
produce the same URL. See
[Writing pages](/docs/write/pages/#new-page).

## List or cards on a section index {#section-index}

Below the body of an `_index.md`, the theme lists the section's children, so a
section page needs no hand-written table of contents. The site chooses the
style:

```yaml {title="hugo.yml: the site-wide default"}
params:
  ui:
    section_index: cards # list | cards
```

`list`, the theme default, shows one line per child with its title and
description. `cards` lays out a grid of link cards built from each child's
`icon`, `linkTitle` and `description`; this section's own index page is an
example. In the card style, `description` is the card's text, so keep it to
one sentence that fits on a line. A section that needs the other style
overrides it in its front matter:

```yaml {title="content/docs/reference/_index.md"}
section_index: list
cascade:
  section_index: list   # and its descendant sections too
```

Two page switches work with either style: `simple_list: true` renders a compact
bulleted list of titles, and `no_list: true` leaves the list out for a page
whose body already provides its own navigation. Site-wide settings such as the
number of card columns are in
[Section index style](/docs/customize/layout/#section-index).

## Hiding from the sidebar {#hiding}

| Front matter | Effect |
| --- | --- |
| `toc_hide: true` | The page is absent from the sidebar tree and from the previous/next sequence. It is still published, and links to it still work |
| `hide_summary: true` | The page is absent from its section's child list |
| `sidebar_divider: true` | The entry stops being a link and becomes a group heading in the sidebar |
| `manual_link: https://…` | The sidebar row points elsewhere. Pair it with `manual_link_title` and `manual_link_target: _blank` |

`toc_hide` and `hide_summary` control two different places, so set both only
when the page should appear in neither.

## Sidebar icons {#icons}

Give a page or a section an icon with one Font Awesome class pair in its front
matter:

```yaml {title="content/docs/deploy/_index.md"}
icon: fa-solid fa-cloud-arrow-up
```

An icon on every leaf page makes a long sidebar hard to scan, so a site-wide
policy decides which entries show theirs:

```yaml {title="hugo.yml"}
params:
  ui:
    sidebar_icon_policy: groups # all | groups | none
```

| Value | Effect |
| --- | --- |
| `all` | Every entry that declares an `icon` shows it. This is the default when the key is unset |
| `groups` | Only the root and entries with children show icons; ordinary leaf pages do not |
| `none` | No entry icons in the sidebar |

For a new site, set `groups` explicitly: sections keep the icons that identify
them, and leaf pages stay plain. This site uses `groups`, which is why only
its sections carry icons in the sidebar.

## Expanding and folding {#folding}

A section with children carries a fold arrow in the sidebar, and the reader's
expansion state is kept locally. The default behaviour: the path containing the
current page is expanded and everything else is collapsed; blog-type sections
are expanded by default.

```yaml {title="content/docs/reference/_index.md"}
sidebar_expanded: true   # this section is always expanded by default
```

Site-level folding, compact mode, initial expansion depth, width and truncation
are configured in [Layouts and page types](/docs/customize/layout/); the full
key definitions are in [Configuration](/docs/customize/config/).

## The shell follows `type`, not the path {#type-and-shell}

The documentation shell (sidebar, table of contents, breadcrumbs, pager) does
not depend on the folder name. It comes with the page's `type`: the four
built-in types below have it, and they are the default of
`params.ui.shell_types` (see [Layouts and page types](/docs/customize/layout/#shell-types)
before changing that list).

```yaml {title="hugo.yml: the theme default"}
params:
  ui:
    shell_types: [docs, book, blog, swagger]
```

Documentation can therefore live at any path, with a cascade assigning
`type: docs`. To put a handbook at `content/handbook/`, its section root reads:

```yaml {title="content/handbook/_index.md"}
---
title: Operations handbook
type: docs
sidebar_root_for: self      # the sidebar tree roots here rather than falling back to /docs
cascade:
  type: docs                # the whole subtree uses the documentation shell
---
```

> [!IMPORTANT]
> When the documentation directory is not called `docs`, `sidebar_root_for: self`
> is needed alongside `type: docs`. Otherwise the sidebar looks for its root at
> `params.ui.docs_section` (default `docs`), and a reader under `/handbook/`
> sees the `/docs/` tree.

## Multiple sidebar roots {#sidebar-roots}

By default the sidebar tree roots at the top-level section the reader is in, and
a row above the tree names the current root. A large subtree can become a root
of its own — a versioned API reference, say, or a self-contained handbook:

```yaml {title="content/docs/api/v2/_index.md"}
---
title: API reference v2
sidebar_root_for: self   # self | children
---
```

| Value | Meaning |
| --- | --- |
| `self` | The section's index page and all its descendants take it as their sidebar root |
| `children` | The index page stays in the parent tree; only the descendants root here |

The switcher above the root is site-wide: it lists every top-level section plus
every section anywhere that declares `sidebar_root_for: self`. With only one
entry it degrades to a plain link; two or more make it a dropdown. To keep a
top-level section out of the switcher, write `sidebar_root_menu: false` in its
`_index.md`.

Below the switcher, the section index remains the first link in the tree: the
switcher picks a tree and the root link points at a document.
`sidebar_root_link_self: false` makes that row point at the parent section
instead.

## Verify {#verify}

```bash
hugo --printPathWarnings
```

It must reach `Total in …` with no ERROR and no WARN. `--printPathWarnings`
reports two pages resolving to the same output path, which happens most often
while changing the directory structure.

Then confirm each of these in the browser:

1. The sidebar order matches the `weight` values you wrote, and a new section appears where expected;
2. The section index lists every child (a missing one comes from `hide_summary` or a missing `_index.md`);
3. Breadcrumbs and the pager follow the same order as the sidebar, because the pager reads the same tree;
4. The tree has the same shape after switching language (every `_index.md` needs a `.zh.md` counterpart).

When sidebar entries exceed `params.ui.sidebar_menu_truncate`, the build warns
and says what to raise it to. That warning cannot be ignored: truncated entries
never appear in the sidebar.

## Related {#related}

- [Writing pages](/docs/write/pages/) — how to write a single page
- [Page parameters](/docs/write/frontmatter/) — the full definition of every front matter key used here
- [Layouts and page types](/docs/customize/layout/) — site-level shell, sidebar and table-of-contents settings
- [Navigation and menus](/docs/customize/navigation/) — the navbar menu, breadcrumbs and pager
- [Languages](/docs/customize/i18n/) — keeping a bilingual tree consistent

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/write/organize.md)
