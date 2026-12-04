---
title: What is OINK
linkTitle: Introduction
description: "Decide whether OINK fits your project, what you get with it, how it differs from Docsy and MDX-based tools, and where it falls short."
weight: 10
icon: fa-solid fa-circle-info
search_keywords: [OINK, Hugo theme, Docsy, technical documentation, documentation site, local-first, Markdown native]
cascade:
  categories: [Introduction]
---

OINK is a standalone [Hugo](https://gohugo.io/) theme for medium and large
technical documentation sites. It evolved from
[Docsy](https://github.com/google/docsy), retaining the content model and
multilingual behavior while replacing the shell, navigation, search, and
content components.

The current release is **OINK v1.6.0**, built with **Hugo 0.169.0** or newer in
any edition (plain CSS with no Sass compiler), plus **Go 1.27.4** when resolving
the theme as a Hugo Module.
No Node.js, npm, PostCSS, or CDN requests are needed: Bootstrap, Font Awesome,
fonts, local search, diagram runtimes, and API reference runtimes all ship in
the theme repository and load only on pages that use them.

Components are written in clean Markdown rather than a custom template
language: `> [!NOTE]` creates a callout, a table followed by `{.fields}`
renders as a parameter list, and an image followed by `{caption="..."}` becomes
a captioned figure. [Fifteen production sites](/docs/about/showcase/) run on
OINK today, including this one.

![OINK turns Markdown content, configuration and local assets into one static documentation site](/images/hero-light.webp)
{width="900" height="600" caption="One Hugo build produces a static site ready to host"}

## What you get {#what-oink-provides}

- **A build that needs only Hugo.** Any edition of Hugo builds the site, and Go
  is needed only to download the theme as a Hugo Module. The stylesheet is
  plain CSS, so your repository has no Sass compiler, PostCSS step or
  `package.json`. [Get started](/docs/start/#tools) lists the versions.
- **Components that stay Markdown.** `> [!NOTE]` is a callout, a table followed
  by `{.fields}` is a parameter list, and an image followed by
  `{caption="…"}` is a captioned figure. On GitHub or in any editor the same
  source still reads as a quote, a table and an image.
- **A complete reading shell.** Sidebar tree, table of contents, breadcrumbs,
  pager, a `Cmd/Ctrl + K` command palette, keyboard navigation, light and dark
  modes and four visual presets.
- **Search without a service.** A BM25 engine in the browser queries an index
  Hugo builds for each language, and it finds Chinese, Japanese and Korean
  text typed without spaces.
- **Real multilingual sites.** Hugo's own translation model, an interface
  translated into 32 locales, right-to-left scripts, and an optional view that
  puts a page beside its translation.
- **More than documentation.** Books with numbered figures and
  cross-references, release and download pages generated from YAML, landing
  pages assembled from 22 section types, and OpenAPI references rendered by
  bundled Swagger UI and Redoc.
- **Output for people and machines.** Print a whole section at once, read any
  page as plain Markdown, or point an AI agent at `llms.txt`.

[Highlights](/docs/about/features/) describes each capability and links to its
guide.

The theme stops at the static site. Your source can live on GitHub, GitLab or a
private Git server, and Hugo's output deploys to any static host. Content,
brand and components specific to your product stay in your site; the theme
supplies the shell and the reusable parts.

## Is OINK for me {#is-oink-for-me}

| OINK fits when | Look elsewhere when |
| --- | --- |
| The site has many pages and mixes documentation, a blog, a book, release pages and an API reference | The site has one or two pages and needs no navigation; a README or a lighter Hugo theme is simpler |
| You publish full translations, not an English site with a translate link | The site is mostly application UI; OINK can carry its documentation, but product components stay in your site |
| Builds must be reproducible, and the build machine may have no network access | You want interactive React components inside your prose (MDX) |
| Several sites should share one shell without copying layouts and shortcodes | You want a completely different look from one switch; beyond the four presets, appearance changes go through CSS tokens and partial overrides |
| Nobody on the team is a front-end engineer or wants to maintain a Node toolchain | You need a CMS or a WYSIWYG editor |

Weigh two more things. Most features are off until you configure them,
including search, dark mode, image zoom, comments, feedback and the Markdown
and agent outputs; the [Starter](/docs/start/) turns the common ones on for
you. And OINK is young and moves quickly: 1.0.0 shipped in August 2026 and
1.6.0 three months later. Each site pins an exact release, so nothing changes
until you raise the pin, and the [upgrade guide](/docs/admin/upgrade/) has a
section for every release that asks you to change something.

## How it differs from other documentation systems {#comparison}

The usual alternatives are Docsy, which OINK forked, and Node-based systems
built on MDX, such as Docusaurus. These are the differences that tend to decide
the choice:

| | OINK | Docsy | Docusaurus and other MDX systems |
| --- | --- | --- | --- |
| Build tools | Hugo in any edition, plus Go to fetch the theme module | Hugo Extended to compile Sass, plus npm for PostCSS and Autoprefixer | Node.js and npm |
| Callouts and tabs | Markdown that GitHub also renders: `> [!NOTE]`, fences with `{tab="…"}` | Shortcodes such as `alert` and `tabpane` | MDX, with React components inside the prose |
| Search | Bundled BM25 engine, one index per language, unspaced CJK included | Lunr offline search, or a hosted service | Algolia DocSearch, or a community plugin for local search |
| Fonts and scripts | Bundled and served from your own domain; no jQuery | Google Fonts unless switched off; jQuery on every page | Scripts bundled by the Node build |
| Home page | Sections listed in `data/home/<lang>.yaml` | `blocks/*` shortcodes in a Markdown page | A React page |

If you already run Docsy, your content and most front matter carry over;
[Migrating from Docsy](/docs/admin/upgrade/#from-docsy) lists what to delete
and convert. If you are comparing Hugo themes such as Docsy and Hextra, build
a copy of your own content tree with each before you decide, because overrides
and language needs show differences no feature list does.

OINK is a hard fork rather than a skin over Docsy, and it keeps Docsy's source
history, Apache-2.0 obligations and attribution; see
[License and acknowledgements](/docs/about/license/).

## Start here {#start-here}
- [Get started](/docs/start/) — Use the official Starter. Customize one part at a time, then publish it.
- [Components](/docs/components/) — Each component has one page. The source appears first, followed by the rendered result.
- [Showcase](/docs/about/showcase/) — See fifteen production sites and the OINK features each site uses.
{.cards}

[Highlights](/docs/about/features/) lists each theme capability. Each entry
links to its guide.

To report a problem or submit a correction, follow the
[contribution guide](/docs/about/contributing/). The
[1.6.0 release notes](/blog/release/1.6.0/) cover the plain CSS architecture,
Bootstrap JS and Lunr removal, scanning BM25 search, dependency upgrades, and
upgrade steps.

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/about/_index.md)
