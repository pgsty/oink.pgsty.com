---
title: License and acknowledgements
linkTitle: License
description: "The theme uses Apache-2.0. The documentation uses CC BY 4.0. Each bundled third-party runtime keeps its own license terms."
weight: 30
search_keywords: [license, Apache-2.0, CC BY 4.0, acknowledgements, VENDOR.json, third-party dependencies, Docsy, font licence, Font Awesome]
---

OINK consists of three kinds of material, each under its own license: the
theme source, this site's documentation, and the third-party assets the theme
ships. They are not relicensed as one combined work. Every table here links to
the authoritative file in the repository, and
**where a summary disagrees with the license text, the file is authoritative**.

## Which licence covers what {#license-map}

| Scope                                                                     | Licence                                        | Authoritative file                                                                                                                                |
|---------------------------------------------------------------------------|------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------|
| OINK theme source (layouts, partials, shortcodes, SCSS, JS, i18n)         | Apache License 2.0                             | Theme [`LICENSE`](https://github.com/pgsty/oink/blob/817c4a5c5b168314cd73df10ffe22247b32528e2/LICENSE), [`NOTICE`](https://github.com/pgsty/oink/blob/817c4a5c5b168314cd73df10ffe22247b32528e2/NOTICE)                    |
| This site's own code, build scripts and material derived from Docsy       | Apache License 2.0                             | Site [`LICENSE`](https://github.com/pgsty/oink.pgsty.com/blob/d9b13d8809951786283af210451b4ae3f0eb6396/LICENSE), [`NOTICE`](https://github.com/pgsty/oink.pgsty.com/blob/d9b13d8809951786283af210451b4ae3f0eb6396/NOTICE) |
| This site's original documentation content, except where stated otherwise | Creative Commons Attribution 4.0 International | Site [`LICENSE-CC-BY-4.0`](https://github.com/pgsty/oink.pgsty.com/blob/d9b13d8809951786283af210451b4ae3f0eb6396/LICENSE-CC-BY-4.0)                                                   |
| Browser libraries, fonts and icons shipped with the theme                 | Each component's own licence                   | Theme [`VENDOR.json`](https://github.com/pgsty/oink/blob/560dc6703748a58c8cdcd7aa767714da5c6df9e4/VENDOR.json) and the licence files beside each asset                                |

CC BY 4.0 covers only the original documentation content. It does not cover
theme code, trademarks, screenshots, or third-party assets. The theme's
Apache-2.0 license does not change the licenses of its bundled dependencies.

## Upstream: Docsy {#upstream-docsy}

The theme's `NOTICE` records:

- OINK is derived from [Docsy](https://github.com/google/docsy), Copyright 2018 Google LLC and Docsy contributors.
- OINK's own theme work is Copyright 2026 PGSTY contributors.
- The project and its upstream both use Apache License 2.0. `VENDOR.json` records each third-party browser dependency's license, source, version, and checksum. Each required NOTICE file accompanies its asset.
- The Docsy name and Google's trademarks belong to their respective holders. These names identify the upstream project and **imply no endorsement**.

This site also derives from the Docsy project website, as the site's own
`NOTICE` records. Docsy is OINK's only code upstream: OINK keeps Docsy's source
history, Apache-2.0 obligations and copyright notices, and modified files carry
a modification notice as Apache-2.0 requires.

## Third-party runtimes shipped with the theme {#vendored-runtimes}

The theme commits everything the browser needs to the repository
(`assets/third_party/`, `assets/js/third_party/`, `static/webfonts/`), so a
consuming site needs no npm and downloads nothing at build time. `VENDOR.json`
is the machine-readable manifest for that material: for each entry it records
the name, the pinned version, the source URL, the licence file path and the
SHA-256 of every selected artifact, plus an aggregate checksum for each of the
three asset trees.

The table below is a snapshot of that manifest (`VENDOR.json` generated
2026-08-17, schema 1, 26 entries). Versions change with each theme release, so
**the `VENDOR.json` in the repository is authoritative**. Every source is the
npm registry (`https://registry.npmjs.org/…`).

| Package | Version | Licence | What it does in the theme |
| --- | --- | --- | --- |
| bootstrap | 5.3.8 | MIT | Grid, components and the RTL stylesheet |
| @popperjs/core | 2.11.8 | MIT | Overlay positioning for Bootstrap |
| @fortawesome/fontawesome-free | 7.3.1 | CC-BY-4.0 AND OFL-1.1 AND MIT | Icons throughout the site |
| @fontsource-variable/inter | 5.3.0 | OFL-1.1 | Interface and body font |
| @fontsource/chakra-petch | 5.3.0 | OFL-1.1 | Brand display font |
| @fontsource/ibm-plex-mono | 5.3.0 | OFL-1.1 | Code font |
| lunr | 2.3.9 | MIT | Local full-text search |
| @docsearch/js | 5.0.4 | MIT | The optional Algolia DocSearch front end |
| @docsearch/css | 5.0.4 | MIT | Its stylesheet |
| mermaid | 11.17.2 | MIT | Mermaid diagrams |
| katex | 0.18.4 | MIT | Mathematics |
| markmap-autoloader | 0.18.12 | MIT | Mind maps |
| markmap-lib | 0.18.12 | MIT | Mind maps |
| markmap-view | 0.18.12 | MIT | Mind maps |
| markmap-toolbar | 0.18.12 | MIT | Mind map toolbar |
| d3 | 7.9.0 | ISC | Markmap dependency |
| @highlightjs/cdn-assets | 11.12.0 | BSD-3-Clause | Markmap dependency |
| webfontloader | 1.6.28 | Apache-2.0 | Markmap dependency |
| swagger-ui-dist | 5.32.14 | Apache-2.0 | OpenAPI reference pages |
| redoc | 2.5.3 | MIT | OpenAPI reference pages |
| asciinema-player | 3.17.0 | Apache-2.0 | Terminal recording playback |
| echarts | 6.1.0 | Apache-2.0 | Charts |
| @antv/infographic | 0.2.19 | MIT | Infographics |
| pako | 3.0.1 | MIT AND Zlib | Decompression (diagram data) |
| external-svg-loader | 1.7.1 | MIT | Inlining external SVG |
| idb-keyval | 6.2.0 | Apache-2.0 | Browser-side caching |

Licence texts sit beside the asset they belong to — for example
`assets/third_party/bootstrap/LICENSE` and
`assets/third_party/katex/LICENSE` — and Swagger UI, Redoc and ECharts also ship
their own `NOTICE` or bundled-declaration files. Lunr is the one exception: its
code is in `assets/js/third_party/` while its licence is at
`assets/third_party/lunr/LICENSE`.

Redistributing the theme means carrying all of this licence and notice material
with it. Updating a runtime means updating the artifact, the licence file, the
source and the checksum in the same change.

## Fonts and icons {#fonts-and-icons}

All three fonts (Inter, Chakra Petch, IBM Plex Mono) are under the SIL Open Font
License 1.1, and the font files are committed to `static/webfonts/`: fourteen
Inter subset files, four brand-font files, and Font Awesome's three, twenty-one
in all. Font Awesome Free 7.3.1 carries a composite licence — CC BY 4.0 for the
icon artwork, SIL OFL 1.1 for the font files, MIT for the code — with the text
in `assets/third_party/Font-Awesome/LICENSE.txt`.

The theme makes no request to a remote font service: there is no Google Fonts
link in the repository, and fonts are always served from the site's own
`baseURL`. To change fonts or switch to the platform stack, see
[Brand and appearance](/docs/customize/brand/).

## Design references {#design-references}

Docsy is the only code upstream. The projects below influenced the design
language only: OINK has ported no code from them and depends on none of them at
runtime.

| Project                                    | What was learned from it                                                                                                                                         |
|--------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| [Fumadocs](https://www.fumadocs.dev/)      | Content-first presentation, information hierarchy, and writing components such as file trees and field lists (the theme's `NOTICE` records this acknowledgement) |
| [Nextra](https://nextra.site/)             | A simple documentation shell, filename labels and copy controls on code blocks, and per-page layout switches                                                     |
| [Hextra](https://imfing.github.io/hextra/) | A Hugo-native approach to implementation, file trees, badges, tabs                                                                                               |
| [Mintlify](https://mintlify.com/)          | Layered navigation structure, synchronized code groups, the reading experience of an API reference                                                               |

[Hugo](https://gohugo.io/) is the build platform, and Go resolves modules when
the theme is installed as a Hugo Module. Both are prerequisites; the theme
redistributes neither binary.

These names describe origin, dependency or design influence and
**imply no endorsement by these projects**. Project and product names belong
to their respective holders.

## Reusing this documentation {#reusing-the-docs}

CC BY 4.0 lets you share and adapt this documentation for any purpose,
provided you give attribution, link to the license, state whether you made
changes, and do not imply endorsement by OINK, PGSTY or any upstream project.
This attribution is sufficient:

> Adapted from the OINK documentation by PGSTY contributors, licensed under
> [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), with modifications.

Images and quotations credited separately keep their own credit and license.
Removing the page footer does not remove the attribution obligation.

## Reusing the theme {#reusing-the-theme}

Apache-2.0 lets you use, modify and distribute the theme source and build
output on its terms: keep the license, copyright and attribution notices and
the contents of `NOTICE`, and state which files you changed when you
distribute modified source. A theme distribution should include `LICENSE`,
`NOTICE`, `VENDOR.json` and every third-party licence file the manifest
references.

Apache-2.0 grants no trademark rights, and it does not turn third-party assets
into Apache-licensed works.

## Related {#related}

- [What is OINK](/docs/about/) — what the project is and where it came from
- [Highlights](/docs/about/features/) — what local-first means in practice
- [Configuration](/docs/customize/config/) — which features bring in an external service
- [Brand and appearance](/docs/customize/brand/) — changing fonts and icons

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/about/license.md)
