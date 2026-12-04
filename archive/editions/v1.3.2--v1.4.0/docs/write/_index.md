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

This section covers the content types OINK supports: documentation pages, blog
posts, books, release and download pages, and OpenAPI references. They share one
Markdown dialect and one front matter schema. Each type adds its own conventions.

## What a documentation page is made of {#anatomy}

A documentation page is one Markdown file. Front matter appears between the
two `---` lines at the top. It contains page metadata: title, short sidebar
name, description, and order. The body follows. It uses ordinary Markdown and
OINK's native components. This is a complete page:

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

Save it as `content/docs/install.md`. Run `hugo server`. The page appears at
`/docs/install/` with an "Install" entry in the sidebar.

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
