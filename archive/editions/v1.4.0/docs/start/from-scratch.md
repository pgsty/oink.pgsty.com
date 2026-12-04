---
title: From scratch and other install methods
linkTitle: From scratch
description: "Build a minimal OINK site in an empty directory. Compare four install methods: Module, submodule, offline archive, and pinned source copy."
weight: 30
search_keywords:
  [
    from scratch,
    install,
    hugo mod init,
    hugo mod get,
    submodule,
    offline,
    vendor,
    go.work,
    Hugo Module,
  ]
aliases:
  - /docs/tutorial/install/
  - /docs/tutorial/create-site/
  - /docs/tutorial/configuration/
---

This is the manual alternative to the recommended
[OINK Starter](/docs/start/starter/). It builds a minimal site in an empty
directory. A small `hugo.yml` and one `hugo mod get` command create a
single-language site you can preview. You must assemble the home page, example
content, deployment workflow, and all component usage yourself.

For an existing Hugo site, use the short [integration path](#existing-site)
below. For an existing Docsy site, see [Upgrade](/docs/admin/upgrade/).

The second half compares four install methods: Hugo Module, Git submodule,
offline archive, and pinned source copy. Current development and validation use
Go 1.27.3 and Hugo Extended 0.168.0. The default Hugo version stays pinned; older-Hugo compatibility testing and adaptation are discontinued.

> [!NOTE] OINK 1.4.0 build requirements
> Maintained sites use Hugo Extended 0.168.0 and its built-in LibSass.
> No external Sass installation is required. Keep the upstream LibSass warning
> visible and review it; do not enable `--panicOnWarning` or `HUGO_PANICONWARNING`.

In an existing Hugo module site, pin this edition and check the dependency graph.

```sh
hugo mod get github.com/pgsty/oink@v1.4.0
hugo mod graph
```

The example compiles the theme SCSS with LibSass in Hugo Extended. The original site declares Hugo 0.168.0 in `hugo.yml`. This edition was built with Hugo Extended 0.169.0.

## From an empty directory to the first page {#scaffold}

1. ### Create the skeleton and fetch the theme {#skeleton}

   ```bash
   hugo new site --format yaml my-docs
   cd my-docs
   git init
   hugo mod init github.com/example/my-docs
   hugo mod get github.com/pgsty/oink@v1.4.0
   ```

   After `hugo mod init`, specify your site's module path. This is usually its
   repository address. `hugo mod get` writes `go.mod` and `go.sum`. Commit both.

   Before building, create `.gitignore` so generated files stay out of Git.
   Leave `enableGitInfo` off until you have made the first commit:

   ```gitignore {title=".gitignore"}
   /public/
   /resources/
   /.hugo_build.lock
   /.hugo_cache/
   ```

   The newest version number is on
   [GitHub Releases](https://github.com/pgsty/oink/releases). The
   `v1.4.0` on this page is this site's current pin.
   A production site pins a release tag instead of following `main`.
   `@latest` resolves a version once. It is not a version policy.

1. ### Writing `hugo.yml` {#config}

   For this new site only, rename the generated `hugo.yaml` to `hugo.yml`
   (Hugo accepts both) and replace its contents with the following. Existing
   sites should merge the relevant settings instead:

   ```yaml {title="hugo.yml" collapse=30}
   title: Product Docs
   baseURL: https://docs.example.com/
   defaultContentLanguage: en
   # enableGitInfo: true        # the "last modified" time comes from git; make the first Git commit before enabling

   languages:
     en:
       label: English
       locale: en-US
       weight: 1
       title: Product Docs
       params:
         description: Everything about running Product in production
       menus:
         main:
           - { name: Docs, pageRef: /docs, weight: 20 }
           - { name: Blog, pageRef: /blog, weight: 50 }

   # The three Goldmark prerequisites: OINK's native Markdown components depend on them
   markup:
     goldmark:
       renderer:
         unsafe: true # allow inline HTML in content
       parser:
         attribute:
           block: true # attribute lines such as {.steps} {.cards} {caption=}
         wrapStandAloneImageWithinParagraph: false # only a block-level image can carry an attribute line
     highlight:
       noClasses: false # code colours follow light and dark mode

   params:
     offline_search: true
     github_repo: https://github.com/example/product-docs
     copyright:
       authors: '[Example Inc.](https://example.com/)'
       from_year: 2026
     ui:
       dark_mode: true
       sidebar_menu_foldable: true
       section_index: cards

   outputs:
     home: [HTML, markdown, LLMS]
     page: [HTML, markdown]
     section: [HTML, RSS, print, markdown]

   module:
     imports:
       - path: github.com/pgsty/oink
     hugoVersion:
       extended: true
       min: '{{< param hugoMinVersion >}}'
   ```

   These five blocks control different parts of the site:

   | Block | Governs | Consequence of omitting it |
   | --- | --- | --- |
   | Top level + `languages` | Site name, domain, languages and navbar menu | An incorrect `baseURL` makes every absolute production link incorrect |
   | `markup.goldmark` | The three component prerequisites | An attribute line becomes a literal `{.steps}` in the prose |
   | `params` | Search, repository links, shell switches | Interactive features stay off. The theme does not select them for the site |
   | `outputs` | The per-page `.md`, `llms.txt` and print pages | No "Copy as Markdown" in the page menu, and no print view |
   | `module` | References the theme and declares the Hugo floor | The build cannot find the theme |

   Mathematics additionally needs Goldmark's passthrough extension; see
   [Math](/docs/components/math/). For each key's meaning and default, see
   [Configuration](/docs/customize/config/).

1. ### Write the first page {#first-page}

   Every top-level directory under `content/` is a section. The directory
   structure determines the sidebar structure. A documentation section needs at least an
   `_index.md`:

   ```markdown {title="content/docs/_index.md"}
   ---
   title: Docs
   linkTitle: Docs
   description: Everything about running Product in production.
   weight: 20
   ---

   Start with [Install](/docs/install/).
   ```

   ````markdown {title="content/docs/install.md"}
   ---
   title: Install
   description: Install Product on a fresh machine.
   weight: 10
   ---

   ## Prerequisites {#prerequisites}

   > [!IMPORTANT]
   > Product needs PostgreSQL 18 or newer.

   ## Install {#install}

   ```bash
   curl -fsSL https://get.example.com | bash
   ```
   ````

   Write explicit `{#id}` anchors on headings. When you add a translation,
   the anchors in both languages must correspond. For page-writing instructions,
   see [Writing pages](/docs/write/pages/).

1. ### Preview {#preview}

   ```bash
   hugo server
   ```

   Open <http://localhost:1313/docs/>. The Docs section lists Install. The
   home page is still empty until you add home content. Edit the Install page
   and confirm that the preview updates.
{.steps}

## Add OINK to an existing site {#existing-site}

Work on a branch and keep your configuration file and content as they are; you
do not need `hugo new site`.

1. If the site has no `go.mod`, run `hugo mod init` with your repository's
   module path. If it has one, keep it.
1. Run `hugo mod get github.com/pgsty/oink@v1.4.0`.
1. In your configuration, replace the old theme selection with the OINK entry
   under `module.imports` and keep unrelated imports. Then merge the three
   `markup.goldmark` settings and `markup.highlight.noClasses: false` from
   [the example below](#config). Merge them rather than copying the whole
   example, which is a complete new site and would drop your own settings.
1. Look for anything that still selects the old theme's behavior: templates and
   assets in the site's own `layouts/` and `assets/`, the old theme's
   shortcodes, and `type` or `layout` values in front matter. Adapt what
   breaks and leave the content alone.
1. Run `hugo`, then open a representative existing page with `hugo server` and
   check its navigation, images and code blocks. Turn on optional OINK features
   after that, and finish with [Verify](#verify).
{.steps}

## Other install methods {#install-methods}

A Hugo Module is the default because Hugo resolves the version and verifies its
checksum in `go.sum`. The other three methods serve specific constraints: an
isolated network without Go proxy access, a host without Go installed, or an
organization that audits a vendored copy inside its repository. Apart from
`hugo mod vendor`, they replace `module.imports` with `theme: oink`, making
version tracking and integrity checks your responsibility.

### The four methods compared {#comparison}

| Method | Needs Go | Version auditable | Theme source in your repo | Use when |
| --- | --- | --- | --- | --- |
| **Hugo Module** | Yes | `go.sum` verifies automatically | No | The default |
| Git submodule | No | Repository records the commit | By reference | Theme must be referenced inside Git without Go |
| Offline archive | No | Checksums verified by hand | Yes | Air-gapped or offline build environments |
| Pinned source copy | No | Record the tag and checksum | Yes | Host requires a complete committed tree |

### Hugo Module (recommended) {#hugo-module}

```bash {title="Terminal"}
hugo mod init github.com/example/product-docs
hugo mod get github.com/pgsty/oink@v1.4.0
```

```yaml {title="hugo.yml"}
module:
  imports:
    - path: github.com/pgsty/oink
```

Run `hugo mod graph` to verify the resolved version and `hugo mod get -u` to
upgrade. Every machine that builds the site needs Go.

### Git submodule {#git-submodule}

The site repository pins an exact theme commit:

```bash {title="Terminal"}
git submodule add https://github.com/pgsty/oink.git themes/oink
git -C themes/oink fetch --tags
git -C themes/oink checkout v1.4.0
git add .gitmodules themes/oink
```

```yaml {title="hugo.yml"}
theme: oink
```

CI must initialize submodules before running Hugo, otherwise `themes/oink` is
empty:

```bash {title="CI checkout step"}
git submodule update --init --recursive
```

### Offline archive {#offline-archive}

For network-isolated environments, choose one of two paths. Prepare either
archive on a connected machine. Transfer the complete archive.

**With `hugo mod vendor`**, the resolved theme source is frozen into the site
directory, and later builds need neither the network nor Go.

```bash
hugo mod vendor          # writes _vendor/, holding the theme's full source tree
tar czf ../my-docs.tgz . # put the archive outside the directory being archived
```

If `_vendor/` exists, Hugo prefers it. `hugo mod graph` prints `+vendor`.
Keep `module.imports` in `hugo.yml` unchanged. This step requires Go. Later
builds do not. Upgrading the theme means returning to a connected environment
and running `hugo mod get` and `hugo mod vendor` again.

`_vendor/` collects only the directories the theme mounts (`assets`, `data`,
`i18n`, `layouts`, `static`) plus `hugo.yaml` and `theme.toml`. It does not
include `LICENSE`, `NOTICE` or `VENDOR.json`. To redistribute that archive, take
those three files from the theme repository as well.

**With a tag source archive**, no Go module is created. Unpack the selected
theme version into `themes/oink/`.

```bash
curl -L -o oink.tar.gz \
  https://github.com/pgsty/oink/archive/refs/tags/v1.4.0.tar.gz
mkdir -p themes/oink
tar xzf oink.tar.gz -C themes/oink --strip-components=1
```

```yaml {title="hugo.yml"}
theme: oink
```

The theme repository's root is the module root. Unpacking places
`layouts/`, `assets/`, `i18n/`, and `static/` directly under the target. There
is no additional directory level. Redistribution must keep `LICENSE`, `NOTICE`,
and `VENDOR.json`. The manifest records each third-party runtime's version,
source, license path, and SHA-256. Use it for an offline audit.

When moving between machines, generate the archive and its checksum from an
immutable tag on the connected side:

```bash
git clone --branch v1.4.0 --depth 1 \
  https://github.com/pgsty/oink.git oink
git -C oink archive --format=tar.gz --prefix=oink/ \
  --output=../oink-v1.4.0.tar.gz v1.4.0
shasum -a 256 oink-v1.4.0.tar.gz \
  > oink-v1.4.0.tar.gz.sha256
```

Carry the archive and its `.sha256` into the isolated environment, verify the
checksum, and unpack:

```bash
shasum -a 256 -c oink-v1.4.0.tar.gz.sha256
mkdir -p themes
tar -xzf oink-v1.4.0.tar.gz -C themes
```

Before building offline, confirm that all eleven top-level entries are present:

```filetree {title="themes/oink/"}
- oink/
  - go.mod              # module path declaration, used when resolving as a Hugo Module
  - hugo.yaml           # theme default parameters and the Hugo version floor
  - theme.toml          # theme metadata, required by the theme: oink method
  - LICENSE             # Apache-2.0
  - NOTICE              # upstream attribution; must be kept on redistribution
  - VENDOR.json         # third-party runtime manifest: version, source, licence path, SHA-256
  - assets/             # SCSS, JS and the third-party runtimes shipped with the theme
  - layouts/            # templates, partials, shortcodes, render hooks
  - static/             # font files, published as is
  - i18n/               # 32 interface language files
  - data/               # the SPDX licence table behind the page-end attribution line
```

### Pinned source copy {#pinned-clone}

If your host requires theme source files inside the site repository, unpack a
verified tag archive into `themes/oink/` as [above](#offline-archive), set
`theme: oink`, and commit the files alongside a note of the tag and SHA-256
checksum.

Do not run `git clone` into `themes/oink` and commit that folder: the nested
`.git` directory makes Git record an uninitialized gitlink instead of the files.
To track by reference, use a [Git submodule](#git-submodule).

## Developing against a local theme checkout {#local-theme-checkout}

You need this only when you change the theme and a site together. Clone the two
repositories side by side:

```text {title="sibling directory layout" copy=false}
~/pgsty/
├── oink/            # the theme
└── product-docs/    # your site
```

`HUGO_MODULE_REPLACEMENTS` points Hugo at the local checkout for one command
and leaves `go.mod` untouched:

```bash
cd ~/pgsty/product-docs
HUGO_MODULE_REPLACEMENTS='github.com/pgsty/oink -> ../oink' hugo server
```

A site created from the Starter already has this as `make dev` (set
`THEME_DIR` when the checkout is not at `../oink`), while `make serve` and
`make build` keep using the published release. A Go workspace
(`go work init` plus `HUGO_MODULE_WORKSPACE=go.work`) does the same job.

Both affect only your machine; CI and production build the release in
`go.mod`. Never commit `go.work`, because the paths in it exist only on your
machine. To confirm which release a build really uses, see
[Working on the theme alongside](/docs/admin/preview/#theme-workspace).

## Verify {#verify}

```bash
hugo mod graph                                       # which theme version actually resolved
hugo --gc --minify --printPathWarnings
```

It passes when the build ends with `Total in …` and no `WARN` or `ERROR`. Then
confirm:

- `/docs/` opens and the sidebar holds the page you wrote
- The navbar has a search box that finds the heading you just wrote
- The light/dark toggle is present. Code block colors change with it, which confirms `markup.highlight.noClasses: false` took effect
- `git status --short` lists only source changes. Git ignores generated output.
  For the Module path, commit both `go.mod` and `go.sum`. Other install methods
  keep their own theme source or submodule record.

## Related {#related}

- [Get started](/docs/start/) — choose between the Starter, an existing Hugo site and migration
- [OINK Starter](/docs/start/starter/) — the recommended path for a new site
- [Starter repository tour](/docs/start/anatomy/) — what each template file controls
- [Configuration](/docs/customize/config/) — every `hugo.yml` key and its default
- [Writing pages](/docs/write/pages/) — how to keep writing after the first page
- [Upgrade](/docs/admin/upgrade/) — upgrading the theme module, and migrating from Docsy

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/start/from-scratch.md)
