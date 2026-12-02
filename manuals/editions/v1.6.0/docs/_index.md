---
# LLMSFULL publishes the whole section as llms-full.txt per language; front
# matter outputs replace the site list, so the ordinary formats repeat here.
outputs: [HTML, RSS, print, markdown, LLMSFULL]
title: OINK Documentation
linkTitle: Docs
description: Build a technical content site. Use shared navigation, multilingual support, and search for documentation, blogs, books, and API references.
search_keywords:
  [
    OINK,
    Hugo theme,
    technical documentation,
    documentation site,
    Docsy,
    Markdown native,
  ]
type: docs
icon: fa-solid fa-book
sidebar_expanded: true
sidebar_root_for: self
sidebar_root_link_self: true
# The section root is a table of contents, not a destination: backlinks
# belong on the pages it leads to, so it opts out of the site-wide default.
backlinks: false
# Docs pins the title bar: a reference tree is read by jumping between pages,
# so the global menu has to stay where the pointer left it.
navbar_autohide: false
# Section identity: Docs keeps the brand blue, and names it rather than
# inheriting it silently so the sidebar root switcher can draw all four
# marks in their own color instead of leaving one of them uncolored.
cascade:
  theme_color: '#245f94'
  theme_color_dark: '#5da2dd'
  type: docs
  navbar_autohide: false
  footer_style: fat
  comments: true
  feedback: false
  search_boost: 1.35
---

For a new OINK site, [Start with the Starter](/docs/start/). Preview the working site,
then replace its sample content. Write in Markdown and build with Hugo; the
theme's stylesheet is plain CSS, and only OINK 1.5.1 and older need Hugo's
Extended edition. Hugo Modules also require Go to resolve the theme. Bundled theme assets require
no CDN or npm build step.

See the [1.6.0 release notes](/blog/release/1.6.0/) or the
[upgrade guide](/docs/admin/upgrade/#preparing-1-6) for an existing site.

## Where to start {#five-entries}

- [Get started](/docs/start/) — Clone the Starter, preview it, replace its content, deploy it.
- [Components](/docs/components/) — Callouts, tabs, diagrams, cards and more, each with its source beside the result.
- [Write Beautiful Docs](/book/) — A six-chapter course that takes one site from an empty repository to a published bilingual release.
- [Case studies](/case/) — How production sites solved navigation, migration and landing-page design.
{.cards}

## Find it by task {#where-to-go}

| I want to…                                   | Read                                           |
| -------------------------------------------- | ---------------------------------------------- |
| Decide whether OINK fits my project          | [What is OINK](/docs/about/)                   |
| Write a documentation page                   | [Writing pages](/docs/write/pages/)            |
| Turn a folder tree into the sidebar          | [Organizing content](/docs/write/organize/)    |
| Look up a component's syntax                 | [Components](/docs/components/)                |
| Publish a blog, a book or an image album     | [Blog posts](/docs/write/blog/) · [Books](/docs/write/book/) · [Expo albums](/docs/write/expo/) |
| Change the name, logo, colors and fonts      | [Brand and appearance](/docs/customize/brand/) |
| Look up a configuration key and its default  | [Configuration](/docs/customize/config/)       |
| Publish in two or more languages             | [Languages](/docs/customize/i18n/)             |
| Deploy to GitHub Pages, Cloudflare or my own server | [Deploy](/docs/admin/deploy/)           |
| Upgrade OINK or migrate from Docsy           | [Upgrade](/docs/admin/upgrade/)                |
| Fix a build error or a missing feature       | [Troubleshooting](/docs/admin/troubleshooting/) |

**Design** and **CLI**, at the bottom of the sidebar, document how OINK itself
is built and maintained. You do not need them to build a site.

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/_index.md)
