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

Docs keeps the site's two bilingual versions. Open `/docs/start/from-scratch/`
or `/en/docs/start/from-scratch/`. The version menu opens the same guide in
v1.8, and **V** compares the versions side by side. The public site keeps
English as its default language.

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
make dev      # Preview the site, with the v1.8 archive, using the sibling theme
make serve    # Preview the pinned theme in the production environment
```

`build` and `serve` invoke Hugo directly and resolve the published version of
`github.com/pgsty/oink` pinned in `go.mod`. `dev`, `check`, and `browser` set a
one-command module replacement to `../oink`; they do not create a `go.work`
file or modify `go.mod`. `dev` renders to memory; pass
`HUGO_SERVER_FLAGS=--disableFastRender` to rebuild the full-text exports on
every save. `serve` uses the production environment, minifies the output, performs full
renders after changes, and does not inject live reload. Node and npm are needed
for the regression tests, not to build the OINK theme or site.

### Versions

The site uses Hugo's native versions, declared in `hugo.yml`:

```text
content/          v1.9: the current manual (docs/) and the shared site
content/v1.8/     v1.8: the v1.8.0 manual and its home page, frozen
data/home/v1.8/   v1.8: the home page's landing data, frozen
archive/          v0.1–v1.7 manuals, kept in Git but not built
```

Edit the current manual in `content/docs/`. It publishes at `/docs/` and
`/zh/docs/`; the archive publishes at `/v1.8/docs/` and `/v1.8/zh/docs/` with
an archive notice, no edit links and a search index of its own. Blog posts,
cases, books, release notes and Design records exist once, in the current site.

`content/v1.8/` and `data/home/v1.8/` are byte-for-byte the last documentation
commit on release day, `b1d2cb9`, which `hugo.yml` names as the edition's
`manuscript`. `scripts/check-versions.py` runs in `make check` and fails if any
file there changes. Fix mistakes in the current manual instead.

The published v1.8.0 module that `make build` and `make serve` resolve predates
the native version menu and archive notice. Until the site pins v1.9.0, that
build publishes `/v1.8/` without them; `make dev` and the regression suites use
the sibling theme, which has both.

To archive the current manual when a release ships:

1. Copy `content/docs/` without `design/`, and `content/_index{,.zh}.md`, to
   `content/vX.Y/`; copy `data/home/{en,zh}.yaml` to `data/home/vX.Y/`.
2. In `hugo.yml`, add the version, exclude `vX.Y/**` from the `content` mount,
   mount `content/vX.Y` for it, and give it a cascade entry with its
   `manuscript` commit. Move `defaultContentVersion` and `params.version` on.
3. Repeat the two content mounts in `spaces/hugo.yml` and the
   `tests/fixtures/*.yml` overlays, which replace the mount list.

`archive/` holds the reviewed v0.1–v1.7 bilingual manuals as they were
published until this layout replaced them, with their source manifest; see
`archive/README.md`. Hugo does not read it.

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
