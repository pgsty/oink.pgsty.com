# oink.pgsty.com

This repository contains the source for
[oink.pgsty.com](https://oink.pgsty.com), the documentation and regression site
for the [Oink Hugo theme](https://github.com/pgsty/oink).

The bilingual maintainer contracts under `content/docs/design/` are the
canonical prose source for OINK architecture, components, reading shells,
Landing pages, and migration boundaries.

The current manual and bilingual release notes cover the frozen OINK 1.10.0
changes. Preview them with the sibling theme checkout. The published-pin
build and installation examples stay on v1.9.2 until publication.
The OINK CLI has its own release cycle.

## Preview Design as a Space

Run `make spec` with the sibling theme checkout. The preview uses Chinese as
its default language. Open `/spec/` for the Design working copy, or
`/spec/architecture/` for its architecture contract. The SPEC mount selects
the Chinese manuscripts from `content/docs/design/`; it has one language
and one edition. Bookmarks under `/spec/zh/` and the old Design section
forward to the corresponding Chinese page.

Docs keeps the site's three bilingual versions. Open `/docs/start/from-scratch/`
or `/en/docs/start/from-scratch/`. The version menu opens the same guide in
v1.9 or v1.8, and **V** compares the versions side by side. The public site keeps
English as its default language.

Run `make spec-check` for the static output in `tmp/spaces/public/`, and
`make spec-browser` for desktop and mobile interaction checks.

## OINK 1.10.0

Read the release notes in [English](content/release/1.10.0.md) or
[简体中文](content/release/1.10.0.zh.md). The [upgrade guide](https://oink.pgsty.com/docs/admin/upgrade/)
covers site-owned templates and configuration. The release-pin check verifies
the installation tag and Go module together.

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

Use your installed Hugo and Go for both published-pin builds and sibling
theme development. The site CI uses Hugo 0.172.1. The theme CI uses the
latest Hugo. No Sass compiler is required. Do not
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
make dev      # Preview all three editions using the sibling theme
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
content/          v1.10 current manual (docs/) and shared site
content/v1.9/     v1.9.2 manual and home page
data/home/v1.9/   v1.9.2 landing data
content/v1.8/     v1.8.0 manual and home page
data/home/v1.8/   v1.8.0 landing data
archive/          v0.1–v1.7 manuals, kept in Git and excluded from the build
```

Edit the current manual in `content/docs/`. It publishes at `/docs/` and
`/zh/docs/`. Prefix either path with `/v1.9` or `/v1.8` for an archive.
Each archive has a notice, no edit links and its own search indexes.
Blog posts, cases, books, release notes and Design records live only on
the current site.

The `manuscript` entries in `hugo.yml` identify the release-day sources,
`e857482` for v1.9 and `b1d2cb9` for v1.8. In `make check`,
`scripts/check-versions.py` verifies every archived file against its Git
blob. Fix mistakes in the current manual and keep both snapshots intact.

To freeze a manual when the next minor series starts:

1. From the last release-day commit of the outgoing series, copy
   `content/docs/` without `design/` and `content/_index{,.zh}.md` to
   `content/vX.Y/`. Copy just `data/home/{en,zh}.yaml` to `data/home/vX.Y/`.
2. In `hugo.yml`, add the version, exclude `vX.Y/**` from the `content` mount,
   mount `content/vX.Y` for it, and give it a cascade entry with its
   `manuscript` commit. Move `defaultContentVersion` and `params.version` on.
3. Update the mounts in `spaces/hugo.yml` and the `tests/fixtures/*.yml` overlays.
4. Keep `static/_redirects` and Hugo's server redirects in sync. Point old
   patch URLs at the archive (301) and current manual aliases at the root
   (302). Run `make check`, `make spec-check` and `make browser`.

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
fixtures, tests, and bilingual documentation first released in 1.3.1. [Acknowledgements](https://oink.pgsty.com/docs/about/license/#community-contributors)
link each contribution to its pull request. OINK preserves Docsy's history and
notices; bundled runtimes, fonts, and icons keep their own licences, recorded in
the theme's [VENDOR.json](https://github.com/pgsty/oink/blob/main/VENDOR.json).

## License

Site code, build tooling, and material derived from the Docsy project site are
licensed under the [Apache License 2.0](LICENSE).

Unless otherwise noted, original Oink documentation content is licensed under
the [Creative Commons Attribution 4.0 International License](LICENSE-CC-BY-4.0).
