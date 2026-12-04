---
title: Authoring
linkTitle: Authoring
description: Write documentation pages, blog posts, books, image albums, release pages and API references, and arrange them into a sidebar.
weight: 30
icon: fa-solid fa-pen-nib
search_keywords: [authoring, writing, content, front matter, page, blog, book, release, OpenAPI]
cascade:
  categories: [Authoring]
aliases:
  - /docs/content/
  - /docs/scenarios/
# The body's task map links every child page; the generated card list
# would repeat it. The Markdown output still lists the children.
no_list: true
---

Everything a reader sees comes from Markdown files under `content/`, and this
section shows how to write them: a documentation page, the folder tree that
becomes the sidebar, and the content types that bring their own layout, such
as blog posts, books, image albums, release pages and API references. They all
share one Markdown dialect and one set of front matter keys, so what you learn
in [Writing pages](/docs/write/pages/) carries over to every other type.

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
