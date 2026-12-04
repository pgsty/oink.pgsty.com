# oink.pgsty.com

This repository contains the source for
[oink.pgsty.com](https://oink.pgsty.com), the documentation and regression site
for the [Oink Hugo theme](https://github.com/pgsty/oink).

The bilingual maintainer contracts under `content/docs/design/` are the
canonical prose source for OINK architecture, components, reading shells,
Landing pages, and migration boundaries.

The current manual documents the upcoming OINK v1.9. The published theme pin is `v1.8.0`. The bilingual release notes cover the six
visual presets with distinct dark modes, Appearance trigger and menu layout
updates, unified single-bar audio and video controls, `> [!SOCIAL]` quoted-post
callouts, and upgrade steps. Local theme development uses a sibling `../oink`
checkout, while `make build` and `make serve` use the published version pinned
in `go.mod`. `content/docs/cli{,.zh}.md` introduces the separate, unreleased
OINK CLI.

## Preview Design as a Space

Run `make spec` with the sibling theme checkout. The preview uses Chinese as
its default language. Open `/spec/` for the Design working copy, or
`/spec/architecture/` for its architecture contract. The SPEC mount selects
the Chinese manuscripts from `content/docs/design/`; it has one language
and one edition. Bookmarks under `/spec/zh/` and the old Design section
forward to the corresponding Chinese page.

Docs has three bilingual editions. Open `/docs/start/from-scratch/` or
`/en/docs/start/from-scratch/`. The version menu opens the same guide in
v1.7 or v1.6, and **V** compares editions side by side. Both archives use the
official manuscripts recorded in `manuals/sources.tsv`. The public manual and
full archive builds keep their own language defaults.

Run `make spec-check` for the static output in `tmp/spaces/public/`, and
`make spec-browser` for desktop and mobile interaction checks.

## OINK 1.8.0

[OINK v1.8.0](https://github.com/pgsty/oink/releases/tag/v1.8.0) is dated
2026-11-28. It restores Paper to its classic warm-paper and link-blue look,
introduces the GitHub and News presets, redesigns Ink as a brush-written page
and calibrates Dark Terminal as a restrained phosphor screen, updates the
Appearance menu to a 3×2 style grid with a color-mode trigger icon, unifies
local audio and video players on one themed control bar with a three-color
progress track, formats quoted social posts as native `> [!SOCIAL]` Markdown
callouts, and removes the Hugo minimum-version floor.

- Release notes: [English](https://oink.pgsty.com/release/1.8.0/) /
  [简体中文](https://oink.pgsty.com/zh/release/1.8.0/)
- Contribution guide: [English](https://oink.pgsty.com/docs/about/contributing/) /
  [简体中文](https://oink.pgsty.com/zh/docs/about/contributing/)
- [Upgrade and migration](https://oink.pgsty.com/docs/admin/upgrade/)

OINK `v1.8.0` uses plain CSS and is tested on Hugo `0.170+` (no Sass compiler or
Extended edition required). Go is only used to resolve Hugo Modules. Historical
release notes retain the toolchain facts of their own versions.

## Starting a new OINK site

Start new sites from the [`pgsty/oink-starter`](https://github.com/pgsty/oink-starter)
template repository and follow the [Get started guide](https://oink.pgsty.com/docs/start/).
The starter pins a published release and includes neutral Docs, Blog, Book,
language profiles, and GitHub Pages / Cloudflare Pages workflows without this
repository's regression test suite.

## Building with an AI agent

The **Oink 建站** agent skill packages the site-building workflow and review
standards in one file: [English](https://oink.pgsty.com/skill.md) /
[简体中文](https://oink.pgsty.com/skill.zh.md). Its sources are
`static/skill.md` and `static/skill.zh.md`; keep them free of local paths and
private repositories. Installation is described in
[Build with an AI agent](https://oink.pgsty.com/docs/start/#agent-skill).

## Local development

Use your installed Hugo (tested on `0.170+`) and Go for both published-pin
builds and sibling theme development. No Sass compiler is required. Do not
enable `--panicOnWarning` or `HUGO_PANICONWARNING`. Keep warnings visible. See
the [architecture contract](content/docs/design/architecture.md#hugo-toolchain).

For theme development, clone both repositories as siblings:

```text
~/pgsty/
├── oink/
└── oink.pgsty.com/
```

Run the following targets from the site checkout:

```sh
make build    # Build production output with the version pinned in go.mod
make check    # Test the sibling theme with the non-browser regression suite
make browser  # Run the browser regression suite with the sibling theme
make dev      # Preview all 18 manual editions with the sibling theme
make dev EDITION=v1.4 # Preview the English and Chinese v1.4 manual at /v1.4/docs/ and /v1.4/zh/docs/
make dev EDITION=v1.9 # Edit the current site at /docs/ and /zh/docs/
make serve    # Preview the pinned theme in the production environment
make manuals-build    # Build all editions into tmp/manuals/public/ with the sibling theme
make manuals-build EDITION=v1.4 # Build only v1.4 into tmp/manuals/edition/
make manuals-check    # Build and check archived pages, local links and edition boundaries
make manuals-browser  # Build and exercise the real edition menus, search and comparison
```

`build` and `serve` invoke Hugo directly and resolve the published version of
`github.com/pgsty/oink` pinned in `go.mod`. `dev`, `check`, and `browser` set a
one-command module replacement to `../oink`; they do not create a `go.work`
file or modify `go.mod`. `dev` renders to memory. An all-editions preview keeps
Hugo's fast render. A one-edition preview refreshes the selected edition's exports on save.
`serve` uses the production environment, minifies the output, performs full
renders after changes, and does not inject live reload. Node and npm are needed
for the regression tests, not to build the OINK theme or site.

### Versioned manuals

Open `/docs/editions/` or `/zh/docs/editions/` in the full preview. The v1.9 development
manual lives at `/docs/` and `/zh/docs/`. Each older minor series has one
bilingual homepage and manual. Its menu label and URL use the same name, for example
`v1.3` and `/v1.3/zh/docs/`. The version menu keeps the page and language when
possible and falls back to the selected homepage. Blog posts, cases, books,
release notes and Design records live on the current site. Each archived guide
links to its source at the original Git revision.

`make dev EDITION=v1.4` renders one edition in both languages. To compare two
editions, use `make dev EDITION=v1.3,v1.4`. The same selector works with
`make manuals-build`. Use `make dev` to browse all 18 editions.
For a live review of all full-text exports,
use `make dev HUGO_SERVER_FLAGS=--disableFastRender` to rebuild them after edits.
`make manuals-build EDITION=v1.4` writes a separate static preview to
`tmp/manuals/edition/`. The full build ships `_redirects` for hosts
that support Cloudflare Pages rules. For example, `/v1.3.2/zh/docs/start/`
redirects to `/v1.3/zh/docs/start/`. Preview these HTTP redirects locally with
`python3 tests/manuals/serve.py tmp/manuals/public` after `make manuals-build`.

`make dev` and the `manuals-*` targets load `hugo.yml,manuals/hugo.yml` with
the sibling theme HEAD. The edition configuration mounts the current site's
content once and the reviewed historical pages from `manuals/editions/`.
Source directories carry the precise manuscript version. A directory named
with two versions contains files shared byte-for-byte by that range.
The historical authoring examples retain their release syntax.
Live previews of retired components use the current theme. The installation
instructions and downloadable skills keep their
edition-specific pins and contents. The historical v0.4.2 manual uses theme
commit `a83891051a9d7338a66c41ca2f6af02ac5ec34e0`. The published module
used by `make build` and `make serve` is v1.8.0. The native edition renderer
is part of the proposed v1.9.0 release. To reproduce the versioned production
output today, use `make manuals-build`. Once the published site pin includes
native editions, the production Hugo command can use the same
`--config hugo.yml,manuals/hugo.yml` without a module replacement.

The import used the reviewed `OINK-manuals-v0.1-to-v1.7.tar.gz` handoff
(SHA-256 `8f12a814df9c7583c8fec3e67106fde83fa0abf96e66ffcb1d45dfa1869c26b7`).
The archive and its verification evidence are stored separately from the site.
All inputs needed to build the site are in this checkout and the theme.
Edit the active v1.9 manual in `content/docs/`. The v1.8 and earlier manuals
are preserved under `manuals/editions/`.
`manuals/sources.tsv` records the 17 source revisions, install references,
page-pair counts and digests of the original route-to-source mappings.
The v1.8 user guides and page assets come byte-for-byte from the last documentation commit on release day, `b1d2cb9`. The archived homepages use the original bilingual home data and hero artwork. Their case cards use the current case library.
Run `make manuals-check` and `make manuals-browser` after changes.

The component and case cards in the theme's GitHub README are images served
from `static/readme/`. They are drawn from `data/home/en.yaml` and the featured
cases under `content/case/`, so regenerate them after changing either, with the
sibling theme checkout supplying fonts and icons (needs PyYAML, Pillow, and
fontTools):

```sh
python3 scripts/readme-cards.py --readme ../oink/README.md
```

The README cards load from the deployed site, so deploy before pushing a README
that references new cards.

## Contributing and acknowledgements

Read [CONTRIBUTING.md](CONTRIBUTING.md) for repository ownership, bilingual
content rules, and validation. Public behavior changes belong with their owning
checker and the English/Chinese Design contract.

Thank you to [@imbajin](https://github.com/imbajin) for the reading repairs,
fixtures, tests, and bilingual documentation delivered in 1.3.1 and retained in
1.8.0. [Acknowledgements](https://oink.pgsty.com/docs/about/license/#community-contributors)
link each contribution to its pull request. OINK preserves Docsy's history and
notices; bundled runtimes, fonts, and icons keep their own licences, recorded in
the theme's [VENDOR.json](https://github.com/pgsty/oink/blob/main/VENDOR.json).

## License

Site code, build tooling, and material derived from the Docsy project site are
licensed under the [Apache License 2.0](LICENSE).

Unless otherwise noted, original Oink documentation content is licensed under
the [Creative Commons Attribution 4.0 International License](LICENSE-CC-BY-4.0).
