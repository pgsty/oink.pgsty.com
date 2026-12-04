---
title: Upgrade
linkTitle: Upgrade
description: Pin a theme version, upgrade to 1.5.1, migrate legacy content or a Docsy site, and keep a rollback path.
weight: 50
search_keywords: [upgrade, migration, version, Hugo Module, hugo mod get, oink06, Docsy, jQuery, breaking changes]
aliases:
  - /docs/upgrade/
  - /docs/upgrade/upgrade/
  - /docs/upgrade/from-docsy/
  - /docs/upgrade/v0-4/
---

To upgrade OINK, change the pinned module version. Then confirm that the site
builds with reviewed diagnostics. Most content needs no changes. To convert 0.4
shortcodes to current native Markdown forms, use the migration tool. It starts
with a dry run and avoids manual edits to hundreds of files.

An upgrade changes rendered output. Before you start, create an upgrade branch.
You can discard that branch if you cancel the upgrade.

> [!IMPORTANT] Current Hugo baseline
> Maintained sites use Hugo Extended 0.168.0 and its built-in LibSass. No
> external Sass installation is required. Do not enable `--panicOnWarning` or
> `HUGO_PANICONWARNING`; Hugo's built-in LibSass deprecation warning is
> expected. Update Hugo workflow pins when upgrading; older-Hugo requirements
> in the sections below describe those historical releases only.

## Read the release notes first {#release-notes}

> [!NOTE] Local PlantUML in OINK 1.4.0
> Keep `params.plantuml: true` or
> `plantuml.enable: true` and remove `svg_image_url` to use the two bundled
> browser scripts. No additional software or rendering service is required.
> Keep a nonempty endpoint to retain server mode. To disable rendering entirely,
> set `params.plantuml: false` or `plantuml.enable: false`; an empty endpoint now
> selects local mode. Review
> [unsupported includes, libraries, and CSP requirements](/docs/components/plantuml/#limits)
> before switching an existing diagram collection.

Each version's release notes describe its changes, breaking changes, and
upgrade steps. Before upgrading, read the target version's notes:

- The release series in this site's [project blog](/blog/)
- The [Releases page](https://github.com/pgsty/oink/releases) on GitHub

The notes identify required content changes, removed configuration keys, and
changed default behavior. Read them to understand differences in the upgraded pages.

## Upgrading the Hugo Module {#hugo-module}

For a production site, pin a published release tag or an explicitly selected
immutable commit. Do not follow a branch or use `@latest`. The example below
upgrades to the published `v1.5.1` tag. Before you select a later tag, verify
that the release is published and its module resolves:

```bash {title="Terminal"}
hugo mod get github.com/pgsty/oink@v1.5.1   # the published release tag
hugo mod tidy
hugo mod graph | grep github.com/pgsty/oink
```

When selecting a tag, confirm that the module graph shows that exact version.
An explicitly selected immutable commit normally uses a Go pseudo-version
in `go.mod`. Commit the resulting `go.mod` and `go.sum`.
For the published tag in this example, `go.mod` contains:

```go {title="go.mod"}
module github.com/pgsty/oink.pgsty.com

go 1.27.3

require github.com/pgsty/oink v1.5.1
```

> [!DANGER] A local module replacement overrides that pin
> `make dev` and `make check` set `HUGO_MODULE_REPLACEMENTS` for that command
> only, using the sibling theme checkout. To verify a release tag, remove
> environment replacements, disable `GOWORK` and `HUGO_MODULE_WORKSPACE`, and
> check for persistent `replace` directives or `_vendor/`. See the
> [preview guide](/docs/admin/preview/#theme-workspace).

For a Git submodule, first confirm that it has no local edits. Fetch the tags.
Check out the exact published version. Do not follow its remote branch:

```bash {title="Terminal"}
git -C themes/oink fetch origin --tags
git -C themes/oink checkout --detach v1.5.1
git add themes/oink
```

Commit the updated submodule pointer after validation. For an offline archive
or clone, replace `themes/oink/` with the selected version's complete tree and
confirm that `theme:` still matches the directory name. The install-method
tradeoffs are in
[From scratch and other install methods](/docs/start/from-scratch/).

## What to do after upgrading {#after-upgrade}

```bash {title="Terminal"}
rm -rf public resources/_gen
env -u HUGO_MODULE_REPLACEMENTS GOWORK=off HUGO_MODULE_WORKSPACE=off \
  hugo --gc --minify --printPathWarnings --logLevel info
```

This clears caches that may still hold output of the old release, builds with
the pinned release only, with no local replacement or workspace, and prints
informational messages along with the warnings. Hugo's deprecation notices
among them say what a future Hugo will remove; resolve them before you
upgrade Hugo itself, since how urgent each one is depends on the feature.

Once the build passes, look at the result: the home page, a documentation
page, a blog page and the 404, in every language and both color schemes, the
print view, and everything the site customizes.

## Verify {#verify}

A passing build does not finish an upgrade. Check each surface the site uses:

| Surface | What to look at |
| --- | --- |
| Documentation / Book | Sidebar order, paging, headings, page actions, numbering and cross-references |
| Blog | Chronological paging, RSS ownership, navbar and footer |
| Home / landing | Content with JavaScript off, the compact menu, print |
| Release pages | Derived download URLs, checksums, publication state |
| Components | One page for each component the site uses most |
| Accessibility | Keyboard-only use, focus order, both color schemes, forced-colors mode |
| Deployment | Every internal link and asset keeps the base path prefix |
{.fields}

Then run the [checks a site can run](/docs/admin/troubleshooting/#site-checks):
the production build, the output trust check and, for a book, the anchor
check. Deploy a preview and open its pages in a browser at the real URL,
watching the network requests. Merge the upgrade only after that review, and
smoke-test production once it is live.

## Rollback {#rollback}

To roll the theme back, restore the previous pin:

```bash {title="Terminal"}
hugo mod get github.com/pgsty/oink@v1.5.0   # example: the site's last known-good tag
hugo mod tidy
rm -rf public resources/_gen
hugo --gc --minify
```

- Keep the pre-upgrade module pin, site commit and known-good deployment artifact, and restore all three together.
- Never roll back part of it. Old layout copies over a new theme make a mixture that is harder to diagnose than either complete release.
- Keep the upgrade branch and what you learned verifying it. A rollback restores production first; it does not throw the upgrade work away.

Republishing the previous deployment itself is covered in
[Deploy](/docs/admin/deploy/#rollback).

## Upgrade to 1.5.1 {#preparing-1-5}

Duo view stays off when `params.ui.compare` is unset. The release stabilizes the opt-in
[Duo view](/docs/customize/i18n/#bilingual-view) introduced in 1.5.0 and
fixes RSS, print, navigation, validation, search and accessibility behavior;
see the [1.5.1 release notes](/blog/release/1.5.1/).

If you turn on `params.ui.compare: true`:

- Keep explicit `{#id}` heading anchors aligned across translations, so **Sync Scroll** can match sections.
- Set `languages.<lang>.params.ui.compare: false` for any language that should neither show the reader nor appear as a target language.
- Guard custom analytics in `head-end.html` with `window.OinkComparePane` so pane loads are not counted twice. A local override of Hugo's `google_analytics.html` partial is not used while `compare` is on; see [Analytics and SEO](/docs/admin/analytics/#bilingual-view).
- Allow same-origin frames (`frame-src 'self'`) in your Content Security Policy, and make sure the server does not forbid same-origin framing with `X-Frame-Options: DENY` or `frame-ancestors 'none'`.
- Open a translated Docs, Book or blog page and check that **Open duo view** (renamed from **Open bilingual view** in 1.5.1) loads the target language, syncs scrolling across shared headings, and switches cleanly on narrow screens.

## Upgrade to 1.4.0 and 1.3.1 {#preparing-1-4}

If your site uses PlantUML, 1.4.0 can render it in the browser with no extra
software or rendering service. To switch, keep `params.plantuml: true` or
`plantuml.enable: true` and remove `svg_image_url`; the two bundled browser
scripts take over. To stay in server mode, keep a non-empty endpoint, because
an empty endpoint now selects local mode. To turn rendering off, set
`params.plantuml: false` or `plantuml.enable: false`. Before switching an
existing diagram collection, review the
[unsupported includes, libraries and CSP requirements](/docs/components/plantuml/#limits).

Beyond that, 1.4.0 keeps the Hugo-only build and adds unified diagram
reading, richer local search, the opt-in table reader and the gallery blog
layout ([1.4.0 release notes](/blog/release/1.4.0/)). After pinning it, review
navigation, image viewing and reader settings. If you install the theme as a
source copy, refresh the copied files as well; changing `go.mod` does not
update a vendored copy.

1.3.1 repaired Markmap text contrast and the fixed table of contents'
clearance above the footer, and added opt-in layouts for technical tables and
long FileTree comments. Existing content keeps its appearance; turn on
[technical table layout](/docs/components/table/#wide) or FileTree
`wrap=true` only where the full technical text has to show. A site that offers
all four styles keeps `preset: paper` with the explicit
`[paper, slate, ink, terminal]` menu. The [1.3.1 notes](/blog/release/1.3.1/)
describe these fixes and credit their contributor.

## Upgrade to 1.2.0 {#preparing-1-2}

> [!IMPORTANT] Paper became the default appearance
> If the site must keep its existing look, set `params.ui.preset: slate`
> before adopting 1.2.0. `preset_menu: true` turns on reader choice and still
> defaults to false. Ink and Terminal appear only when you name them as the
> preset or in the menu list, and their buttons carry no experiment badge.
> Review custom dark brand selectors as described in
> [Brand](/docs/customize/brand/#visual-presets).

Apart from the appearance change, 1.2.0 needs no content migration. Check:

- The chosen preset, the light/dark icons, keyboard and mobile menus, saved preferences, and custom font and accent overrides. Sun means light and moon means dark, and switching styles must not change the saved light/dark preference.
- Explicit navigation, hidden subtrees, page links, Blog pagination canonicals, and SEO alternates for pages without translations.
- CJK search summaries that match only keywords, and outline links whose headings contain a literal percent sign. Compare the Edit, History and Create-child links for content on Windows or in mounts; mappings must yield repository-relative paths.
- Landing content with JavaScript disabled or blocked, preserved metric formatting, dialogs and keyboard shortcuts, the copy fallback, Draw.io controls, and numbered equations at narrow widths.
- Diagram endpoints and resource alt metadata in a production build: malformed values now warn and fall back safely. To disable rendering on purpose, use `params.plantuml: false` or `params.drawio.enable: false`.
- The revised PDF and migration tools, if you publish PDFs or convert content. Review PDF remote-resource opt-ins and migration diffs, including code examples nested in lists.

## Upgrading from 1.0 to 1.1 {#from-1-0}

No source migration was required from 1.0.0 to 1.1.0. Its Go 1.27.0 module
directive was unchanged from 1.0.0. Validate current upgrades with Hugo Extended
0.168.0. Historical toolchain details remain in the [1.1 release note](/blog/release/1.1.0/).

Review the affected surfaces before choosing the new pin:

| Surface | 1.1 behavior and upgrade check |
| --- | --- |
| Languages | All 32 interface catalogs have the same native-message schema. Check the site's language labels, plural counts, and RTL direction. The site remains responsible for authored translations. |
| Taxonomies | Root pages become term-card directories with a taxonomy switcher. Review any taxonomy-template or CSS overrides, author portraits, and localized breadcrumbs. |
| Sidebars | Cached trees preserve effective page settings and remain usable without JavaScript. Test collapse, hover restore, mobile drawer, and keyboard focus. Hidden content must leave the focus order. |
| Groups | `sidebar_divider: true` retains a section's children. Add `build.render: never` only if you intentionally omit the group's own outputs. Verify child navigation, breadcrumbs, paging, Print, and Book contents. |
| Root menus | Explicit `sidebar_root_menu: false` now applies to self-root sections too. The current linkable root remains a location marker. |
| Custom scripts | Feature-detect `OinkSidebar` and `OinkCommandPalette.registerSearchTail` if an integration must also support 1.0.0. Restore branch state through the API rather than changing classes or ARIA attributes directly. |
| Copying articles | With image zoom enabled, copy an image and its caption as plain text and rich HTML. Preview instructions must not enter the copied article. Zoom and its keyboard controls must still work. |
| Print and Redoc | Check page and Book aggregate Print, heading and tab links, and local Redoc specifications under the real deployment prefix. Local specification paths are rooted under `static/`. |
{.fields}

`params.ui.image_zoom` and `params.offline_search` remain off by default. The
new search hook does not enable a remote provider or add query telemetry.
`params.ui.scroll_spy` and page-level `scroll_spy` remain accepted no-ops in
1.x; removing the obsolete patch does not disable normal outline tracking.

Compare affected site-level copies of theme code with the new implementation.
Then update or remove those copies. Otherwise, an old image-zoom script or
sidebar partial continues to override the upstream fix.

To test local theme changes with the documentation site, use its sibling theme
checkout without committing a filesystem replacement:

```bash {title="Terminal — from oink.pgsty.com"}
make check
make browser
make dev
```

These commands validate the local checkout. For release acceptance, pin the
published version, build without a module replacement, then validate the deployed pages.
The authoring and API details live in [content groups](/docs/write/organize/#group-only),
the [sidebar contract](/docs/design/shell/#sidebar-runtime),
[search actions](/docs/customize/panel/#search-tail), and
[image zoom](/docs/components/image/#zoom).

## Upgrade from 0.4 {#from-0-4}

If your site started on OINK 0.4 and a page gained or lost a feature after
upgrading, check these changed defaults first:

- Sequential paging is on. `docs`, `book` and `blog` pages end with previous / next links; documentation follows the sidebar tree and blog posts follow time. Set `pager: false` on a page that stands outside any sequence.
- The navbar appears on every layout. Its compact state is one row of icon navigation with no second mobile accordion menu, so remove local scripts and tests that depend on the old mobile menu. To hide the navbar for a section, set `navbar_enabled: false` in a cascade.
- The footer defaults to `fat` across the site and accepts only `fat`, `slim` or `none`. Footer data lives in `data/footer/<language>.yaml`, or `data/footer.yaml` on a single-language site; a `footer` key left in `data/home` warns and names the new location.
- Single-key navigation is on: `/` opens full search and `\` opens command-only mode. Update training material that describes the old behavior. Page actions moved to a split button beside the breadcrumbs.
- The code block DOM changed: a `.td-code` wrapper now encloses the original `.highlight`, and both `.highlight` and `.chroma` remain. In site CSS, replace a child selector such as `.td-content > .highlight` with the descendant selector `.td-content .highlight`.
- The two ICP footer keys `footer_icp` and `footer_icp_url` became one string that accepts inline Markdown:

  ```yaml {title="hugo.yml"}
  params:
    footer_center_info: '[京ICP备00000000号](https://beian.miit.gov.cn/)'
  ```

- Mathematics needs Goldmark passthrough in the site's own configuration, because Hugo does not merge a theme's `markup` settings. If the site uses `\(…\)`, `\[…\]` or `$$…$$`, enable passthrough in its `hugo.yml`; see [Math](/docs/components/math/).

Every key above is documented in [Configuration](/docs/customize/config/) and
[Layouts and page types](/docs/customize/layout/). Convert the 0.4 shortcodes
with the migration toolkit below.

## The content migration toolkit {#migration-toolkit}

If your content still uses 0.4 shortcodes such as `alert`, `tabpane` or
`imgproc`, convert them with `oink06.py` instead of editing hundreds of files
by hand. It ships in the theme repository and needs only the Python standard
library:

```bash {title="Terminal"}
git clone https://github.com/pgsty/oink
cd oink
git checkout --detach v1.5.1

# 1. read-only inventory: what several sites would change, exportable as Markdown / JSON
python3 bin/migrations/oink06.py report --sites ~/sites/product-docs ~/sites/handbook --md report.md

# 2. dry run: prints a diff and counts per file, writing nothing
python3 bin/migrations/oink06.py migrate --site ~/sites/product-docs

# 3. apply: written atomically
python3 bin/migrations/oink06.py migrate --site ~/sites/product-docs --write

# 4. check for residue: exit code 1 while legacy syntax remains
python3 bin/migrations/oink06.py check --site ~/sites/product-docs
```

- A dry run is the default and only `--write` changes files, so run it, read the diff, then write.
- A second run must change nothing. If a second `--write` still reports changes, a transformation has not converged; stop and inspect those files.
- Text inside code fences is left alone, so documentation that shows the old syntax stays intact.
- A construct the tool cannot express is left unchanged and reported with `file:line` and a reason, as a list for manual work rather than a failure.

To convert one class at a time, pass `--only` with keys from the last column
of the syntax map:

```bash {title="Terminal"}
python3 bin/migrations/oink06.py migrate --site ~/sites/handbook --only callout,tabs --write
```

Afterwards, rebuild, read the warnings and look at the rendered pages. The
tool guarantees valid syntax; whether each page still says what you meant is
yours to check.

## The 0.4 → current syntax map {#syntax-map}

| The 0.4 form | The current form | `--only` key |
| --- | --- | --- |
| `{{%/* alert color= title= */%}}`, `{{%/* details */%}}`, `{{%/* pageinfo */%}}`, hand-written `<details><summary>` | `> [!TYPE] Title` / `> [!DETAILS]-` | `callout` |
| `{{</* tabpane */>}}` + `{{%/* tab header= */%}}`, `{{</* code-group */>}}` + `{{</* code-tab */>}}` | Adjacent fences with `{tab= group= value=}`; tabs in running text use `{{</* tabs */>}}` + `{{</* tab */>}}` | `tabs` |
| `{{</* filetree */>}}` with `filetree/folder` and `filetree/file` | The `filetree` data fence | `filetree` |
| `{{</* gallery */>}}` with `gallery/image` | The `gallery` data fence | `gallery` |
| `{{</* echarts */>}}`, `{{</* infographic */>}}` | Data fences of the same name (`$fn:` is unchanged; a `js` subfence moves to `window.OinkEchartsFunctions`) | `datafence` |
| `doc-cards` / `doc-card`, `nav-cards` / `nav-card`, `card` / `cardpane`, `doc-carousel` | `{{</* cards */>}}` + `{{</* card */>}}`, or a link list with `{.cards}` | `cards` |
| `{{</* imgproc */>}}`, `{{</* image */>}}` | `![alt](src)` with the attribute line `{command= options= caption=}` | `image` |
| `{{</* readfile file= */>}}` | `{{</* include file= */>}}` | `include` |
| The fence attribute `{filename="x"}` | `{title="x"}` | `fencetitle` |
| `{{</* badge outline= */>}}` | Drop the `outline` parameter | `badge` |
| `{{</* example */>}}` + a fence, `{{</* book-figures kind="tbl" */>}}` | `{{</* eg */>}}…{{</* /eg */>}}`, `{{</* book-tables */>}}` | `eg` |
| `{{%/* _param x */%}}`, `iframe`, `conditional-text`, `blocks/*`, `netlify`, a kindless `xref` | Reported only; handle by hand | `reportonly` |
{.fields}

Each page under [Components](/docs/components/) describes the new form and its
parameters.

## Migrating from Docsy {#from-docsy}

OINK is a hard fork of Docsy. It retains the content model, `td-` naming, Sass
variables, and most front matter. Migration mainly requires removing site
copies of the shared shell. The theme's implementation then supplies the shell.
You do not need to rewrite the prose.

1. Pin the target version. Change `go.mod` to an OINK release tag, or use a complete versioned archive. During evaluation, an uncommitted `go.work` can point at a local checkout.

1. Inventory the overrides. Classify each site-level file under `layouts/`, `assets/`, and `static/` into four groups. Delete verified copies of the shared shell. Delete or mechanically rename components that OINK already provides. Retain brand customization in the smallest suitable hook. Keep business-specific data and interaction in the site. Delete files in reference order. Do not empty `layouts/` at once. The home page or download page may still call a partial that you plan to remove.

1. Move the configuration. Keep `title`, `languages.*`, `github_repo`, `github_branch`, `page_width`, and `params.ui.*` in their existing semantic positions. OINK adds no separate namespace. Enable search and the logo with these keys:

   ```yaml {title="hugo.yml"}
   params:
     logo: img/product.svg
     offline_search: true
   ```

   Docsy's camelCase search keys have been renamed in OINK: `offlineSearch`,
   `offlineSearchIndex`, `offlineSearchMaxResults`, `offlineSearchOnServe` and
   `offlineSearchSummaryLength` all become their underscored forms. Rename them
   deliberately. The old migration registry stopped the build and named the
   replacement. That registry was removed. The theme now ignores an old key,
   so search remains off without a message.

1. Fonts and styling compatibility. The Docsy Sass variables in `assets/scss/_variables_project.scss` still supply seed values for font roles. You do not need to delete them for an upgrade. Each of `$td-fonts-serif`, `$font-family-sans-serif`, `$headings-font-family`, and `$font-family-code` supplies its role. The theme no longer reads Docsy's Google Fonts switches `$td-enable-google-fonts`, `$td-google-font-name`, and `$td-web-font-path`. These unused switches cause no failure and have no effect. OINK bundles Inter, Chakra Petch, and IBM Plex Mono. Neither preset requests Google Fonts. To change fonts, use the token layer. See [Brand and appearance](/docs/customize/brand/).

1. Convert the shortcodes. Docsy's `alert`, `pageinfo`, `tabpane` and `card` families all have a current counterpart; convert them in bulk with the [migration toolkit](#migration-toolkit) above, one `--only` class at a time.

1. Delete one group at a time. Build after each group. First test on a scratch copy. Record the theme commit, Hugo version, removed files, and generated HTML file count. After you confirm equivalent behavior, repeat the process on the production branch.
{.steps}

The "delete after verifying" class in step two is usually these files:

- `layouts/baseof.html` and the shared docs / blog `baseof*.html`;
- The navbar, footer, sidebar, TOC, search and head CSS partials and their hooks;
- The old brand documentation shell partials;
- Copies of the `asciinema`, `echarts`, `infographic`, `doc-carousel`, `details`, `tab` / `tabpane`, card and `param` shortcodes;
- The JavaScript, Lunr copy, carousel code and SCSS that served only those implementations;
- PostCSS and Autoprefixer steps no site asset needs any more.

Two types of problem can appear after deletion.

A site script can report `$ is not defined`. OINK does not bundle jQuery,
which Docsy loaded in each page's `<head>`. The theme does not need jQuery.
If your site needs it, load it in the site:

```html {title="layouts/_partials/hooks/head-end.html"}
<script src="{{ (resources.Get "js/jquery.min.js").RelPermalink }}"></script>
```

A home page that uses Docsy's `blocks/*` fails an OINK build with
`template for shortcode "blocks/cover" not found`. OINK has no such shortcode
family. Use home page sections in `data/home/<language>.yaml`, or set
`layout: landing` on the page. See
[Home and landing pages](/docs/customize/home/).

## Related {#related}

- [Deploy](/docs/admin/deploy/) — rolling back a deployment
- [Troubleshooting](/docs/admin/troubleshooting/) — reading a build error after an upgrade
- [Local preview](/docs/admin/preview/) — clearing caches and previewing against a theme checkout
- [From scratch and other install methods](/docs/start/from-scratch/) — choosing between the four install methods
- [Components](/docs/components/) — each component's current form

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/admin/upgrade.md)
