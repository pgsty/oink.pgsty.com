---
title: Authoring
linkTitle: Authoring
description: "Write documentation pages, blog posts, books, image albums, release pages and API references, and arrange them into a sidebar."
weight: 30
icon: fa-solid fa-pen-nib
search_keywords: [authoring, writing, content, front matter, page, blog, book, release, OpenAPI]
cascade:
  categories: [Authoring]
aliases:
  - /docs/content/
  - /docs/scenarios/
---

Everything a reader sees comes from Markdown files under `content/`, and this
section shows how to write them: a documentation page, the folder tree that
becomes the sidebar, and the content types that bring their own layout, such
as blog posts, books, image albums, release pages and API references. They all
share one Markdown dialect and one set of front matter keys, so what you learn
in [Writing pages](/docs/write/pages/) carries over to every other type.

## What a documentation page is made of {#anatomy}

Every documentation page is a single Markdown file. YAML front matter between
the opening `---` lines sets the page metadata (`title`, `linkTitle`,
`description`, and `weight`), followed by standard Markdown and OINK's native
components:

```markdown {title="content/docs/install.md"}
---
title: Install Pigsty
linkTitle: Install
description: Get a working PostgreSQL cluster onto a clean EL 9 machine.
weight: 20
---

## Prerequisites {#prerequisites}

A Linux machine you can reach over SSH, passwordless `sudo`, and Python 3.11 or
newer.

> [!IMPORTANT]
> The installer rewrites `/etc/yum.repos.d/`. Back it up first.
```

Save the file as `content/docs/install.md` and run `hugo server`. The page is
served at `/docs/install/` with an **Install** entry in the left sidebar.

## Common Markdown patterns {#quick-syntax}

Most everyday components use standard Markdown plus a Goldmark attribute block
rather than custom shortcodes:

| Pattern | Syntax | Guide |
| --- | --- | --- |
| Explicit heading anchor | `## Prerequisites {#prerequisites}` | [Writing pages](/docs/write/pages/#headings) |
| Callout / admonition | `> [!NOTE]` (`TIP`, `IMPORTANT`, `WARNING`, `CAUTION`, `DETAILS`) | [Callouts](/docs/components/callout/) |
| Code tabs | Adjacent code fences with ```` ```bash {tab="macOS"} ```` | [Tabs](/docs/components/tabs/) |
| Numbered steps | An ordered list followed by `{.steps}` on the next line | [Steps](/docs/components/steps/) |
| Navigation cards | A bullet list of links followed by `{.cards}` on the next line | [Cards](/docs/components/cards/) |
| Parameter / field table | A Markdown table followed by `{.fields}` on the next line | [Fields](/docs/components/fields/) |
| Captioned or sized image | `![alt](/img.webp)` followed by `{width="800" caption="..."}` | [Images](/docs/components/image/) |
| File tree | A ```` ```filetree ```` fenced block using a YAML-like list | [FileTree](/docs/components/filetree/) |

## Find it by task {#map}

| I want to… | Read |
| --- | --- |
| Write a documentation page: front matter, heading anchors, links, images, drafts | [Writing pages](/docs/write/pages/) |
| Add callouts, tabs, steps, cards or field tables with plain Markdown | [OINK's Markdown extensions](/docs/write/pages/#extensions) |
| Shape the tree and the sidebar: `_index.md`, `weight`, icons, folding, several sidebar roots | [Organizing content](/docs/write/organize/) |
| Look up what a front matter key does | [Page parameters](/docs/write/frontmatter/) |
| Publish a blog post or a release announcement, with RSS | [Blog posts](/docs/write/blog/) |
| Publish a book: chapter numbers, figures and tables, cross-references, whole-book print | [Books](/docs/write/book/) |
| Publish an image album: folder structure, metadata, layouts, the image viewer | [Expo albums](/docs/write/expo/) |
| Build a release and download page: version cards, asset tables, checksums | [Releases and downloads](/docs/write/releases/) |
| Publish an OpenAPI reference | [API reference pages](/docs/write/openapi/) |
| Write in two languages: paired files, aligned anchors, untranslated pages | [Languages](/docs/customize/i18n/) |
| Look up a component's syntax and parameters | [Components](/docs/components/) |

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/write/_index.md)
