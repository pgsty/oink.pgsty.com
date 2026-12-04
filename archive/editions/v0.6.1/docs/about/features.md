---
title: Highlights
linkTitle: Highlights
description: "Look up what OINK adds to an ordinary Hugo theme, one capability at a time, with the setting that turns it on and a link to its guide."
weight: 10
search_keywords: [features, highlights, Markdown native components, local-first, four outputs, bilingual, command palette, keyboard navigation, llms.txt]
aliases:
  - /docs/about/local-first/
---

Everything here ships in the theme. Some of it works as soon as a page uses
it; the rest waits for one configuration key, named in its section next to the
guide that explains it. If you are still deciding whether OINK suits your
project, read [What is OINK](/docs/about/) first.

## Components are written in Markdown {#native-components}

A callout is a `> [!NOTE]` blockquote (ten semantic types plus one neutral
disclosure). A field list is a table with a `{.fields}` line. Steps and cards
are lists with `{.steps}` / `{.cards}`. A caption is a `{caption="…"}` line
under an image. Tabs use adjacent fences, each with a `{tab="…"}` attribute. File
trees, galleries, Mermaid, and ECharts use data fences named after their
language. On GitHub or in a plain Markdown reader, these appear as
blockquotes, tables, lists, and code blocks. They retain all content.

29 shortcodes provide forms that native Markdown cannot express. These include
cards with icons and images, and field entries with several Markdown paragraphs.

→ [Components](/docs/components/)

## One Hugo binary is enough {#hugo-only}

A consuming site's entire build dependency is Hugo Extended 0.160.1 or newer.
SCSS is compiled by Hugo's embedded Sass transpiler; the theme never invokes
`postCSS`. There is no npm, no webpack and no build-time download. Installing
the theme as a Hugo Module needs Go on the machine to resolve the module; an
offline archive or a submodule does not.

"Hugo only" refers to the build dependency. The interface still runs JavaScript
in the browser: search, the command palette, diagrams and tabs are page
scripts. The difference is that those scripts ship with the theme and are
delivered per page according to what that page actually uses.

→ [Quick start](/docs/start/)

## Local-first {#local-first}

Everything the browser needs is committed to the theme repository: Bootstrap,
Font Awesome, four fonts, Lunr, Mermaid, KaTeX, Markmap, Swagger UI, Redoc,
Asciinema, ECharts, Infographic. `VENDOR.json` records the version, source,
licence file and SHA-256 checksum of each of the 28 dependencies; updating a
runtime means updating artifact, licence and checksum together.

Where a feature could cause a network request, the theme leaves it off rather
than reaching out silently: PlantUML without `params.plantuml.svg_image_url`,
Diagrams.net without `params.drawio.drawio_server`, and Algolia without
`appId` / `apiKey` / `indexName` each warn and stay disabled, and a publishing
gate built with `--panicOnWarning` turns that warning into a failure.

Local-first does not extend to what an author adds. All of these are explicit
network choices: external links, remote images and video, iframes, remote API
specifications; hosted search such as Algolia or Google Programmable Search;
analytics, comments and other SaaS integrations; and PlantUML or Diagrams.net
once the author configures a remote renderer. Pages using them are still valid
pages, but a site should stop claiming those pages work fully offline.

→ [License and acknowledgements](/docs/about/license/) · [Configuration](/docs/customize/config/)

## One source, four outputs {#four-outputs}

Every component has a defined form in each of four outputs, so a page reads
correctly wherever it ends up: interactive HTML; a print view with the zoom and
copy controls removed and every disclosure expanded; plain Markdown; and RSS.
The print view covers a whole section at once (this section's is
`/_print/docs/about/`), and a page's Markdown version is its address plus
`index.md`.

The site lists the outputs it publishes under `outputs`; the theme adds none
on its own.

→ [Print](/docs/customize/print/) · [AI-agent support](/docs/customize/agents/)

## Two languages and 32 interface locales {#multilingual}

Multilingual support uses Hugo's own mechanism: translation routing, a language
picker ordered by weight, fallback for untranslated pages, RTL, and canonical
and alternate metadata. Interface strings come in 32 language packs sharing one
key schema. English, Simplified Chinese (`zh-cn` and the generic `zh`) and
Traditional Chinese (`zh-tw`) are human-reviewed; the other locales keep the
translations inherited from Docsy, with English fallbacks for the keys OINK
added.

→ [Languages](/docs/customize/i18n/)

## Full-text search that stays on the site {#search}

With `params.offline_search` on, Hugo generates one index per language. The
browser searches Latin text with a local Lunr index and falls back to substring
matching for CJK text. It sends no query to a third party. A page can adjust its
weight with `search_boost` and add synonyms with `search_keywords`.

→ [Search](/docs/customize/search/)

## Command palette {#command-palette}

`Cmd/Ctrl + K` opens one box for pages, commands and page actions such as
switching language or theme and copying the page as Markdown, so finding
something and doing something share an entry point. A bare `/` opens it ready
to search, and a query that starts with `>` lists only commands.

→ [Command palette](/docs/customize/panel/)

## Keyboard navigation {#keyboard}

Keyboard navigation is on by default. You can turn it off per site or section.
`w` and `s` move up and down the sidebar tree. `a` and `d` collapse and expand
it. `q` and `e` go to the previous and next page. `j` and `k` move through the
page's table of contents. `t` toggles light and dark mode. `l` switches
language. `h` hides the reading shell. Single-key shortcuts are inactive while
an input or textarea has focus, or while an input method is composing. The question-mark button in the
footer's bottom bar opens the cheatsheet.

→ [Keyboard navigation](/docs/customize/keyboard/)

## Four content types beyond documentation {#content-types}

Four kinds of page need more structure than a documentation page, and the
theme provides it:

- Books number their chapters. `{#id num=}` numbers figures, tables, equations and examples, `xref` cross-references them, `book-toc`, `book-figures` and related shortcodes generate indexes, and a whole book prints as one document.
- Release and download pages are generated from `data/download/*.yaml`: release cards, asset tables and checksums, with the data deciding what is published.
- Landing pages assemble home-page sections from `data/home/<lang>.yaml`, and any page with `layout: landing` can use data under `data/landing/`.
- API references render with the bundled Swagger UI and Redoc, and the specification can live on the site itself.

→ [Books](/docs/write/book/) · [Releases and downloads](/docs/write/releases/) · [Home and landing pages](/docs/customize/home/) · [API reference pages](/docs/write/openapi/)

## Output for AI assistants {#agent-output}

Add `markdown` to `outputs` and every page gains a `.md` twin, the HTML `<head>`
gains a `rel="alternate"` pointing at it, and the page actions gain "Copy
Markdown" and "View source". The `LLMS` output format writes an `llms.txt`
inventory at the site root (this site's is
[https://oink.pgsty.com/llms.txt](https://oink.pgsty.com/llms.txt)).

"Open in ChatGPT / Claude" is off by default: clicking it hands the current URL
to a third party, so the site must turn on
`params.ui.page_context_menu.assistant_links` explicitly.

→ [AI-agent support](/docs/customize/agents/)

## Versions {#versions}

Configure `params.versions` to add a version menu to the navbar. An archived
version shows a banner that links to the current one, and the site decides
whether the menu jumps to the matching page or to each version's home. Each
version is a separately built and deployed static site, so no runtime service
is involved.

→ [Versions](/docs/customize/versions/)

## See for yourself {#verify}

This site has most of the above enabled. Three checks:

1. Press `Cmd/Ctrl + K` on any page and type `postgres` to see local search results; press `\` for command-only mode.
2. Append `index.md` to the current page address to get this page's Markdown version.
3. Open [https://oink.pgsty.com/llms.txt](https://oink.pgsty.com/llms.txt), the site inventory written for AI assistants.

## Related {#related}

- [What is OINK](/docs/about/) — scope, fit and comparisons
- [Showcase](/docs/about/showcase/) — how production sites use these features
- [Get started](/docs/start/) — from clone to deploy
- [Configuration](/docs/customize/config/) — where to look up the parameters named above

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/about/features.md)
