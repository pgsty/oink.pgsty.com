---
title: OINK migration boundary
linkTitle: Migration boundary
description: Supported source, configuration, and validation boundaries for OINK migration, including upgrades through 1.10.0.
weight: 50
icon: fa-solid fa-code-compare
search_keywords: [OINK migration contract, 0.4 migration, 0.5 migration, configuration rename, migration toolkit]
contract_status: v1.10.0
---

> [!NOTE] OINK 1.10.0
> This contract covers [OINK 1.10.0](/release/1.10.0/).

This page defines the maintainer migration toolkit and configuration boundaries.
See [Upgrade](/docs/admin/upgrade/) for the reader-facing upgrade guide.

## Toolkit scope {#toolkit-scope}

`bin/migrations/oink06.py` scans and automatically rewrites only Markdown in a site's content directory, including supported YAML front matter.
It does not rewrite Hugo configuration, data, layouts, assets, modules, or generated output.
It reports TOML/JSON front matter and ambiguous Markdown with source positions for manual review.

Dry-run is the default. Completed migrations are idempotent:

```sh
python3 bin/migrations/oink06.py report --sites <dir>... --md report.md --json report.json
python3 bin/migrations/oink06.py migrate --site <dir>
python3 bin/migrations/oink06.py migrate --site <dir> --write
python3 bin/migrations/oink06.py check --site <dir>
```

Each command selects Markdown inputs once per site and accepts site-relative filters such as `--paths content/docs`. Ordinary scans rely on Python alone; when `--paths` targets a project content mount or per-language content directory outside `contentDir`, the toolkit invokes the installed Hugo (with theme and module imports disabled across both root config files and `config/_default/` directories) to verify those source paths. Explicit file targets must end in `.md` or `.markdown`, overlapping selections process each entry once, and any path or symlink that resolves outside the site or its allowed content directories aborts the command before writing.

`report --sites` keys its JSON output by each site's directory name. When two distinct sites share a directory name, the command prints both paths and exits with status `2` without overwriting existing JSON or Markdown reports; passing the same site twice counts it once.

A `{.gallery}` or `{.filetree}` marker converts only the list it belongs to: a blank line between a parent item and its marked child list leaves the parent and sibling items intact, and when adjacent lists at the same indent use different bullet characters, the marker applies only to the latter list. Where a loose list, paragraph continuation, or code block makes the list extent ambiguous, the toolkit leaves the Markdown untouched and reports the marker line.

Literal list markers inside HTML comments or verbatim blocks such as `<pre>` stay untouched even across blank lines, whereas an ordinary HTML block such as `<div>` ends at a blank line so subsequent Markdown lists still convert. A list marker inside a blockquote is left in place and reported for manual migration.

Code-fence contents are not rewritten, including fences starting on the same line as ordered or unordered list markers, with optional blockquotes.
An extra literal quote prefix within a code example does not close the fence.
`book_figures.py` keeps narrow TPME, DDIA v1/v2, and pg-internal profiles. It is not a generic parser.

Before deleting existing output, `bin/measure-baseline.py` and `bin/sites/build-all.py` reject snapshot destinations that overlap protected locations.
These locations include input sites, the running tools checkout, the selected theme checkout, and other snapshots.
The check includes `--keep` destinations through symlink aliases and alternate `--theme` checkouts.

## Updating consumer repositories {#updating-consumers}

After publishing a theme release, inventory maintained consumer checkouts and update their exact pins.
`bin/update-consumers.py` scans primary project directories under supplied roots and their `site/` directories.
It does not recurse into archives, generated sites, caches, or theme fixtures.

OINK has included the tool since 1.2.0. Run these commands from the theme
checkout to inventory consumers and upgrade them to 1.10.0.

```sh
python3 bin/update-consumers.py v1.10.0
python3 bin/update-consumers.py v1.10.0 --roots ~/www ~/pgsty --write --check --check-appearance
```

The first command only reports adoption. It scans `~/www`, `~/pgsty`, and, where
present, `~/pub` and its `pgsql`, `vonng`, `pgsty` and `misc` groups. Review
migration copies before selecting sites. The defaults for `--write` and
`--check` remain `~/www` and `~/pgsty`. Pass explicit `--roots` for other
groups, or `--roots --sites <path>...` to select only named checkouts.
The second updates `go.mod` (including any required minimum Go directive bump) and OINK's `go.sum` entries, verifies the exact module graph, and builds selected sites with warnings visible.
It disables `GOWORK`, Hugo's module workspace, and environment module replacements.
Logs and original module files go to a temporary report directory or the explicit `--report-dir`.
Failed updates restore module files. Failed builds keep the new pin for diagnosis and return failure.
Unreadable roots or malformed consumer modules become failed entries. Inventory continues through other sites and exits nonzero.
Explicitly selected missing or non-consumer directories also fail visibly.

Linked worktrees, hidden copies, and non-default branches are skipped. Review every skipped or blocked entry.
An explicit project root resolves to its `site/` directory when that directory contains the Hugo site and the root is not itself a Hugo configuration or OINK consumer. An unrelated Go application's root `go.mod` does not prevent this resolution. An actual root consumer takes precedence.
`--sites <path>...` selects a reviewed site explicitly, including checkouts with existing module edits and source directories without Git. Source-only directories are skipped during automatic discovery until selected explicitly; they receive the same file backups and build checks.
Classic `themes/oink` consumers are listed for separate maintenance: update a clean Git submodule to the published tag, or back up and replace a verified upstream source copy. Preserve offline builds and site-level overrides, then run the owning site checks. The module updater does not rewrite classic theme directories.
Manually resolve OINK replacements in `go.mod`.
Review vendored themes separately before `--refresh-vendor`, which backs up and regenerates `_vendor/`.
Changing a module pin alone does not update vendored themes. Hugo's resolved module graph determines whether OINK actually uses vendor output. A retained snapshot bypassed by `ignoreVendorPaths` is preserved and does not block a published-module upgrade.

To offer all six styles with Paper as the site default, set the site configuration explicitly:

```yaml
params:
  ui:
    preset: paper
    preset_menu: [paper, slate, github, ink, news, terminal]
```

`preset_menu: true` offers the stable styles and the site default; the explicit list also opts into GitHub, Ink, News and Terminal. Maintained sites adopt the six-style list from OINK 1.8.0 onward; sites pinned to 1.7.0 keep the four styles it has. These settings persist across later pin upgrades. Review sites with a custom shell separately: configuration alone does not add appearance controls to templates that bypass OINK's shell.

Use `--check-appearance` with `--check` to verify the Paper default and all six
style controls on the rendered home pages in each language. With
`defaultContentVersionInSubdir: true`, the checker starts in the default
edition's directory. It skips redirect aliases and uses the documentation
entry when Home is disabled. Browser interaction and each site's own checks
remain separate.

Preserve unrelated work. Update current theme-version references in site READMEs and configuration.
Run each site's owning checks and visual review.
The tool updates module pins and runs build checks without editing content or committing.

## 0.4 content to current forms {#content-to-current-forms}

| Removed form | Current form | Toolkit key |
| --- | --- | --- |
| `alert`, `details`, `pageinfo`, raw disclosure | `> [!TYPE]` callout | `callout` |
| `tabpane`, legacy `tab`, `code-group`, `code-tab` | adjacent `{tab=}` blocks or `tabs` / `tab` | `tabs` |
| FileTree shortcodes or `{.filetree}` list | `filetree` fence | `filetree` |
| Gallery shortcodes or `{.gallery}` list | `gallery` fence | `gallery` |
| ECharts / infographic shortcode | same-named data fence | `datafence` |
| Docsy card families | `.cards` list or `cards` / `card` | `cards` |
| `imgproc`, `image` | Markdown image + attributes | `image` |
| `readfile` | `include` | `include` |
| fence `filename=` | `title=` | `fencetitle` |
| `badge outline=` | remove `outline` | `badge` |
| leaf `example`, `book-figures kind=` | `eg`, explicit `book-*` index | `eg` |
| percent-delimited fields | angle-delimited `fields` / `field` | `fieldsdelim` |
| Docsy `_param` placeholders and `card header=` highlights | Font Awesome / `badge` / `param` or callout | `param_placeholders` |
| legacy `social` shortcode | `> [!SOCIAL]` callout + attribute line | `social` |
| unsupported legacy shortcodes | manual review with source position | `reportonly` |

## Configuration and front matter {#configuration-and-front-matter}

Make these configuration changes manually. The toolkit may report matching front matter keys but never edits site configuration.

| Old | Current |
| --- | --- |
| `offlineSearch*` | `offline_search*` |
| `disable_click2copy_chroma` | `ui.code_copy` (inverted) |
| `content_width` | `reading_width: slim | normal | wide` |
| `github_url` | `github_repo` |
| `ui.no_left_sidebar` | `ui.sidebar_enabled` (inverted) |
| breadcrumb aliases | `ui.breadcrumb` |
| `ui.scrollSpy` | No behavioral replacement; `ui.scroll_spy` remains a quiet 1.x compatibility no-op |
| `ui.showLightDarkModeMenu` | `ui.dark_mode.show_menu` |
| `ui.readingtime` | `ui.reading_time` |
| `ui.ul_show` | `ui.sidebar_expand_levels` |
| `ui.docs_root` | `ui.docs_sidebar_root` |
| `ui.pager` | `ui.pager_types` |
| `{ enable: bool }` annotation/zoom/keyboard/reading maps | bare booleans |
| `ui.typography.preset` | `ui.typography` |
| `print.disable_toc` | `print.toc` (inverted) |

Prism, `rss_sections`, and `algolia_docsearch` are removed.
Chroma is the only highlighter. Algolia configuration uses `search.algolia`.
Page overrides omit `ui.`.
Legacy `hide_feedback`, `hide_readingtime`, `exclude_search`, `content_width`, camelCase manual links, and nested front matter `ui` maps are reported with replacements.

## 0.5 to 0.6 {#from-05-to-06}

- Replace `upstream_attribution` with `upstream_link` plus
  `upstream_name`, `upstream_copyright`, `upstream_license`, and
  `upstream_notice`; rename `downstream_modified` to `upstream_modified`.
- Replace the `release` map with one GitHub `release_url`; remove
  `release_products` and `release_group_by_product` from release indexes.
- Blog and default dates now default to ISO `2006-01-02`; retain explicit
  `time_format_blog` or `time_format_default` for prose dates.

Removed names warn and use the documented safe fallback or render nothing, allowing ordinary previews to continue.
`blog_index_toggle`, `featured_image: hero`, `toc_style`, and `toc_taxonomies` are additional opt-ins.
They add no content type. Immersive reading remains on the ordinary blog shell.

## Prerequisites and validation {#prerequisites-and-validation}

Enable Goldmark unsafe rendering, block attributes, and standalone block images as specified in the [component contract](/docs/design/components/).
Enable passthrough explicitly for `\(...\)`, `\[...\]`, or `$$...$$`. Hugo does not merge theme markup configuration.

Run the smallest source and output checks for the changed contract with the installed Hugo. The v1.10.0 checks cover Hugo 0.172.1 and 0.173.1.
For runtime changes, also run JS tests. Run production root and subpath builds.
For maintained sites, inspect representative EN/ZH Docs and Blog routes at desktop and narrow widths.
