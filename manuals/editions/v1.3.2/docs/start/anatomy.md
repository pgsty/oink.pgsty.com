---
title: Starter repository tour
linkTitle: Repository tour
description: "Find the oink-starter files that control identity, languages, home, content, navigation, brand, deployment, and the pinned theme."
weight: 20
search_keywords: [starter structure, repository tour, anatomy, hugo.yaml, content, data home, workflows]
aliases:
  - /docs/about/architecture/
---

This page describes the repository created from
[`pgsty/oink-starter`](https://github.com/pgsty/oink-starter). It does not describe
the much larger `oink.pgsty.com` documentation and regression repository.
Neither site contains a copy of the theme source. `go.mod` pins the theme as
a Hugo Module. Hugo stores the resolved source in the Go module cache.

## Top-level map {#layout}

```filetree {title="oink-starter/"}
- oink-starter/
  - hugo.yaml                         # the only site configuration: identity, languages, outputs, features, theme import
  - go.mod                            # site module and the exact OINK release
  - go.sum                            # checksums that verify that release
  - examples/
    - hugo.single.yaml                # complete English-only configuration
    - hugo.bilingual.yaml             # complete English + Chinese configuration
  - data/
    - home/
      - en.yaml                       # one short home page per language
      - zh.yaml
      - fr.yaml
  - content/
    - _index.md                       # home page roots, one per language
    - _index.zh.md
    - _index.fr.md
    - docs/                           # Introduction, Get Started, Tutorial, Reference
    - blog/                           # post/, design/ and release/
    - book/                           # a four-chapter guide to the Starter
  - assets/
    - icons/logo.svg                  # project logo, processed by Hugo
  - static/
    - favicon.svg                     # browser icon, copied to the site root unchanged
  - i18n/
    - fr.yaml                         # French wording for a few interface strings
  - .github/workflows/
    - github-pages.yaml               # production build, then GitHub Pages
    - cloudflare-pages.yaml           # production build, then Cloudflare Direct Upload
  - Makefile                          # dev, serve and build shortcuts
  - .gitignore                        # keeps build output out of Git
  - AGENTS.md                         # build baseline and rules for coding agents
  - README.md                         # a one-page summary for repository maintainers
  - LICENSE                           # MIT; put your own copyright line in it
```

`.gitignore` already excludes what a build creates (`public/`, `resources/`,
`.hugo_build.lock`, and the `.hugo_cache/` module cache the workflows use), so
after a build `git status --short` lists only the files you edited.

## What to change first {#change-first}

| Path | Controls | First action |
| --- | --- | --- |
| `hugo.yaml` | Identity, canonical URL, languages, outputs, theme features, optional integrations | Choose the languages, then change the two values marked `CHANGE ME` |
| `data/home/` | The home page's tagline, cards and call to action | Rewrite one language, then translate it into the others |
| `content/` | Everything readers see besides the home page | Replace the sample pages; keep each section's `_index.md` until you decide to drop the whole part |
| `assets/icons/logo.svg` | The logo in the navbar | Replace once you have final artwork |
| `static/favicon.svg` | The browser tab icon | Replace together with the logo |
| `params.github_*` in `hugo.yaml` | Edit, history, new-page and issue links | Uncomment once the repository exists |

## What to keep {#keep}

- **`go.mod` and `go.sum`.** Together they pin the OINK release and verify its
  download, so commit both. Upgrade the theme in a commit of its own, which
  makes it easy to review and to revert.
- **The three Goldmark settings and `markup.highlight.noClasses: false` in
  `hugo.yaml`.** Steps, cards, field tables, image attributes and Book targets
  are written as Markdown attribute lines, and they render as literal text
  without these settings. See [the Goldmark prerequisites](/docs/customize/config/#goldmark).
- **`outputs`.** Removing `markdown`, `LLMS` or `print` removes the page's
  Markdown version, the `llms.txt` index for agents, or the print view.
- **`fetch-depth: 0` in both workflows.** The Starter sets `enableGitInfo: true`;
  with a shallow clone every page would show the same last-modified date.
- **`GOWORK: off` and `HUGO_MODULE_WORKSPACE: off` in CI.** A Go workspace
  could otherwise replace the published theme release with another copy, and
  the site you deploy would not be the one you tested.

## Optional surfaces {#optional}

Docs, Blog and Book are independent parts of the site, and you can delete any
of them. Its menu entry lives in its own `_index.md` files, so deleting the
tree removes the entry too:

1. Delete `content/<part>/` with all of its language files.
1. Remove the home-page links to it from every `data/home/<lang>.yaml`. In the
   Starter, the hero's second button points to `book/` and the cards point to
   `blog/`, `docs/` and `book/`.
1. Search `content/` for other links to it and mentions of it; in the
   Starter, the Book's second chapter describes both `content/blog/` and
   `content/docs/`.
1. Build, read the warnings, and check the navbar in every language.
{.steps}

Remove a part in every enabled language at once. Deleting only one language's
section root leaves a menu entry and a sidebar in the other languages that
readers will take for a missing translation.

After you have chosen your languages, the two files under `examples/` are only
reference material. Keep or delete them; the root `hugo.yaml` is the only
configuration Hugo reads.

## Content and navigation {#content-navigation}

Under Docs and Book, folders and `weight` set the order of the sidebar and of
the previous/next links. The navbar comes from `menus.main` in each section's
`_index.md`: the Docs subsections declare `parent: docs`, which turns them into
the Docs dropdown. A translated `_index` repeats the same `identifier`,
`parent` and `weight` and translates only the visible title.

The Docs tree follows a common documentation model, with one kind of answer per
section:

- **Introduction** explains what the project does and why.
- **Get Started** takes a new user to a first working result.
- **Tutorial** teaches one complete task.
- **Reference** records exact, supported behavior.

Rename or reorganize these sections for your project, but keep the kinds of
answer apart: a reader looking up a flag should not have to read a tutorial to
find it.

## Language model {#languages}

English files end in `.md`, and their Chinese and French translations sit
beside them as `.zh.md` and `.fr.md`. The home page has one data file per
language under `data/home/`. The `languages` block in `hugo.yaml` sets each
language's label, locale, order, title and site description, and
`i18n/fr.yaml` adjusts the French wording of a few theme interface strings.

The two profiles under `examples/` keep the languages they disable declared,
so that Hugo still treats `.zh.md` and `.fr.md` as translations rather than as
extra English pages. [Layer 1](/docs/start/starter/#languages) of the
walkthrough explains how to choose a language set.

## Where OINK lives {#theme}

Two files establish the module boundary:

```yaml {title="hugo.yaml"}
module:
  imports:
    - path: github.com/pgsty/oink
  hugoVersion:
    extended: true
    min: '{{< param hugoMinVersion >}}'
```

```go-mod {title="go.mod"}
module github.com/OWNER/PROJECT-DOCS

go 1.27.0

require github.com/pgsty/oink v1.3.2
```

This [Starter snapshot](https://github.com/pgsty/oink-starter/tree/5b389e8cb1f22e9fe4117b4430bf754851f9574e) pins `v1.3.2`. Run `hugo mod graph` to see the version your project resolves.

## Deployment files {#deployment}

At [this Starter commit](https://github.com/pgsty/oink-starter/tree/5b389e8cb1f22e9fe4117b4430bf754851f9574e), both deployment workflows select Go `stable` and Hugo Extended 0.168.0.

The GitHub Pages workflow runs automatically on pushes to `main`; repository
settings must select GitHub Actions as the Pages source. The Cloudflare workflow
runs manually, or automatically only after the repository variable
`CLOUDFLARE_PAGES_ENABLED=true` is set. Its required account ID and API token
remain repository secrets.

Keep only the workflows for deployment paths you operate. Cloudflare Direct
Upload and Cloudflare Git integration are alternative ownership models for the
same project, not two gates to run together.

## Safe customization order {#order}

1. Prove the untouched preview.
1. Select languages, then change identity.
1. Replace one home page and then its translations.
1. Replace content and verify navigation.
1. Change brand and reader features one group at a time.
1. Enable complete external integrations.
1. Run the production build.
1. Deploy, then verify production independently.
{.steps}

If you own the repository, commit after each group of changes. This lets you
identify the decision that caused a regression or needs a rollback.

## Verify {#verify}

```bash
hugo mod graph | grep github.com/pgsty/oink
hugo --cleanDestinationDir --gc --minify --environment production \
  --printPathWarnings
git status --short
```

Confirm that the module graph names the pinned release. The build must succeed
and its diagnostics must be reviewed; the upstream LibSass warning is accepted. Git status must contain source edits but no `public/` or
cache files. Before deployment, open each enabled language root and one route
from each of Docs, Blog, and Book.

## Related {#related}

- [Use OINK Starter](/docs/start/starter/) — change these files layer by layer
- [From scratch](/docs/start/from-scratch/) — add OINK to a site without this content model
- [Organizing content](/docs/write/organize/) — how folders, `weight` and `_index.md` build the sidebar
- [Configuration](/docs/customize/config/) — every site parameter and its default
- [Deploy](/docs/admin/deploy/) — hosts, `baseURL`, and checking the live site

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/start/anatomy.md)
