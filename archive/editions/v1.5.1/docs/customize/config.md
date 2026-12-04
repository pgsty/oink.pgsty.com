---
title: Configuration
linkTitle: Configuration
description: Find every site parameter that the theme reads, with its type, default, description, and related guide.
weight: 10
search_keywords: [configuration, hugo.yml, parameters, params.ui, defaults, site settings, reference]
search_boost: 1.6
aliases:
  - /docs/configure/overview/
---

This page is the complete reference for site-level parameters in `hugo.yml`.
Every key that the theme reads appears in a table below with its type, default,
short description, and a link to its dedicated guide for copy-ready examples.
For page-level front matter parameters, see
[Page parameters](/docs/write/frontmatter/).

The tables are grouped by function, with one `##` heading per group (so you can
link directly to anchors such as `/docs/customize/config/#sidebar`). **An empty
default column means the theme has no default**—if you omit the key, that
feature stays off.

## The layers of hugo.yml {#layers}

An OINK site's configuration has four kinds of key. Choose the layer that
controls the feature you want to change:

| Layer | Examples | Who defines it |
| --- | --- | --- |
| Hugo's own top-level keys | `baseURL` `title` `languages` `markup` `outputs` `taxonomies` `module` | Hugo itself. See [gohugo.io](https://gohugo.io/configuration/) for behavior |
| Top-level `params` | `logo` `offline_search` `github_repo` `version` `page_width` `comments` | Site-level options the theme reads |
| `params.ui.*` | `navbar_enabled` `sidebar_width_min` `typography` `pager_types` | The shell, navigation and reading interface |
| `params.<runtime>` | `mermaid` `plantuml` `drawio` `markmap` | Each content runtime's own switch and endpoint |

A minimal working configuration needs only the first two layers (including the
three Goldmark settings that power OINK's native Markdown components):

```yaml {title="hugo.yml"}
title: Product Docs
baseURL: https://docs.example.com/
defaultContentLanguage: en
enableGitInfo: true

markup:
  goldmark:
    renderer:
      unsafe: true
    parser:
      attribute:
        block: true
      wrapStandAloneImageWithinParagraph: false
  highlight:
    noClasses: false

module:
  imports:
    - path: github.com/pgsty/oink
  hugoVersion:
    extended: true
    min: 0.168.0

params:
  offline_search: true
  github_repo: https://github.com/example/product-docs
```

## Configuration principles {#principles}

- **The theme's defaults are conservative; write only the keys you change.** Local search, image zoom, comments, feedback, and the light/dark menu are off by default. The site chooses its policy for these interactive features. Add keys as needed. Reducing a "complete configuration" can leave unnecessary keys.
- **There is no theme master switch.** There is no `oink.enabled` or `params.oink.*` namespace. No option switches between a "Docsy shell" and an "OINK shell". A switch that is absent from this page does not exist.
- **An invalid value warns and falls back to the documented default.** The setting `params.ui.typography: solarized` reports `invalid params.ui.typography "solarized" (allowed: technical | system) -- using "technical"`. The site still builds. The settings `footer_style: thin`, `page_width: huge`, and `section_index: grid` behave the same way. One typo therefore changes one setting instead of producing HTTP 500 on every URL under `hugo server`.
- **One warning keeps the value instead of dropping it.** If `theme_color` is below AA body-text contrast (4.5:1) against the theme canvas, the color still appears in output. The author may choose it for a custom canvas or brand requirement. The warning includes the `ignoreLogs` id that can silence it. Use a darker color or silence the warning with one configuration line. Only an unparseable hex value is discarded and falls back to the default palette.

- **Check the output for the setting you changed.** Draw.io and Algolia warn and stay off when their required service configuration is missing. OINK 1.4.0's PlantUML renderer needs no endpoint for local mode; an invalid explicit endpoint warns and disables rendering. The theme never chooses a public service for you. Incomplete upstream attribution produces a warning and omits the entire notice. A partial notice could appear complete. An unresolved content reference stops Hugo. A version below `module.hugoVersion.min` produces a compatibility warning.

For `keyboard_nav`, use `true` or `false`. A non-boolean value logs a warning and then stops the build in the script template.

## Page-level override precedence {#overrides}

Most parameters can be overridden for one page or a whole section. Hugo's
`.Param` lookup takes the first value it finds, in this order:

1. The page's own front matter;
2. `cascade` in an ancestor section's `_index.md` (the nearest wins);
3. Site `params`.

**Drop the `ui.` prefix in front matter.** The site key `params.ui.reading_time`
becomes `reading_time` on a page. The theme silently ignores a `ui:` block in
front matter, so when an override seems to have no effect, check the key name
against [Page parameters](/docs/write/frontmatter/) first.

```yaml {title="content/docs/wide-reference.md"}
---
title: Wide reference
page_width: wide
navbar_enabled: false
footer_style: slim
reading_time: false
---
```

A cascade sets a whole subtree at once:

```yaml {title="content/docs/_index.md"}
---
title: Docs
cascade:
  type: docs
  footer_style: slim
  feedback: true
---
```

Override where the content genuinely differs. A page that rebuilds its own
visual system out of overrides tends to drift out of step with the rest of the
site after a theme upgrade.

## The three Goldmark prerequisites {#goldmark}

Hugo does **not** merge a theme module's `markup` settings into the site, so
these lines belong in your own `hugo.yml`:

```yaml {title="hugo.yml"}
markup:
  goldmark:
    parser:
      # block images may carry an attribute line ({caption=…}, numbered figures)
      wrapStandAloneImageWithinParagraph: false
      attribute:
        block: true
    renderer:
      # HTML emitted by `{{%/* … */%}}` shortcodes has to survive
      unsafe: true
    extensions:
      passthrough:
        enable: true
        delimiters:
          block: [['\[', '\]'], ['$$', '$$']]
          inline: [['\(', '\)']]
  highlight:
    # class-based highlighting, so light and dark can each have a palette
    noClasses: false
  tableOfContents:
    endLevel: 4
```

The first three settings are the prerequisites every OINK site needs; the rest
switch on math, theme-aware highlighting and a deeper outline. Each one shows
a visible symptom when it is missing:

| Setting | Without it |
| --- | --- |
| `parser.attribute.block: true` | Attribute lines such as `{.fields}`, `{.steps}` and `{caption=…}` print as literal text |
| `parser.wrapStandAloneImageWithinParagraph: false` | A standalone image cannot take an attribute line, so captions and numbered figures do not work |
| `renderer.unsafe: true` | Hugo escapes the HTML that steps, cards and `{{%/* … */%}}` shortcodes produce |
| `extensions.passthrough` | `\(x\)` and `$$…$$` stay as text instead of becoming formulas |
| `highlight.noClasses: false` | Code is colored with inline styles, so it cannot switch palette with dark mode |
| `tableOfContents.endLevel: 4` | Optional: without it the outline stops at `###` headings |

`renderer.unsafe: true` also lets raw HTML in Markdown through. That suits a
team writing its own documentation, but it is not a filter: if the site
publishes contributions from untrusted authors, review them before they merge.

## Site identity and brand {#identity}

Hugo settings

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | string | | Site name, shown in the navbar, `<title>` and the footer |
| `baseURL` | string | | The production domain. Include the path segment for a subpath deployment |
| `copyright` | string | | Fallback copyright line, rendered as HTML when `params.copyright` is unset |
| `enableGitInfo` | boolean | false | Expose Git commit information. A page can also set its modification date in front matter |
| `enableRobotsTXT` | boolean | false | Generates `robots.txt` |
| `enableEmoji` | boolean | false | Allows `:smile:` emoji shortcodes |
{.fields meta="type default"}

Theme settings

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `params.logo` | string | icons/logo.svg | Brand mark, from an `assets/` resource or a `static/` path. See [Brand and appearance](/docs/customize/brand/#logo) |
| `params.wordmark` | string | | Horizontal wordmark shown beside the logo in place of the site name. Below 992 px the navbar shows the logo alone |
| `params.description` | string | | Site description, used as the meta description when a page has none |
| `params.copyright` | string or map | | A string renders as Markdown. A map takes `authors`, `from_year` and `to_year`; `present` means the current year |
| `params.footer_center_info` | string | Powered by [Oink](https://oink.pgsty.com) | Inline Markdown in the middle of the footer. An empty string hides it |
| `params.author` | string or map | | The RSS author. A map takes `name` and `email` |
| `params.ui.theme_color` | string | | `#rgb` or `#rrggbb` accent for the shell's colored backgrounds. Prose links and inline code keep their own colors. See [Brand and appearance](/docs/customize/brand/#theme-color) |
| `params.ui.theme_color_dark` | string | derived | The dark-mode accent. When omitted, the theme lightens `theme_color` until it meets AA contrast on the dark canvas |
{.fields meta="type default"}

Favicons have no parameter: the theme picks up the conventional file names in
`static/` (`favicon.ico`, `favicon.svg`, `favicon-NxN.png`,
`apple-touch-icon.png`, `apple-touch-icon-NxN.png`). See
[Brand and appearance](/docs/customize/brand/#favicon).

## Shell types and section roots {#shell}

The reading shell follows a page's **type**, not its folder, so documentation
can live in any directory as long as a cascade gives it `type: docs`.

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `params.ui.shell_types` | list | [docs, book, blog, swagger, expo] | Types that get the reading shell with a sidebar. See [Layouts and page types](/docs/customize/layout/#shell-types) |
| `params.ui.docs_section` | string | docs | Folder name of the documentation section, used only to resolve navigation |
| `params.ui.blog_section` | string | blog | Folder name of the blog section |
| `params.ui.docs_sidebar_root` | enum | section | Where a docs sidebar starts: `section` at the documentation section, `home` at the site home |
| `params.ui.quick_links` | list | [docs_section, blog_section] | Top-level menu identifiers the command palette lists before you type. See [Command palette](/docs/customize/panel/) |
| `params.ui.sidebar_root_enabled` | boolean | true | Lets a subsection become its own sidebar tree with `sidebar_root_for: self` |
| `params.ui.sidebar_root_menu` | boolean | true | Section switcher above the sidebar. With a single entry it becomes a plain link |
| `params.ui.section_index` | enum | list | How a section index lists its children: `list` or `cards`. Overridable per section |
| `params.ui.section_index_columns` | integer | 2 | Columns when `section_index: cards` |
{.fields meta="type default"}

## Expo albums {#expo}

OINK 1.3.0 adds `expo` to the default
`shell_types` list and supports these settings:

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `params.ui.expo.images` | string | `images/*` | Pattern for image resources in the bundle |
| `params.ui.expo.mode` | enum | `wall` | `wall`, `cards`, or `seamless` |
| `params.ui.expo.size` | integer | `240` | Target size from 160 to 360 CSS pixels |
{.fields meta="type default"}

A page's `expo` block replaces the site block. Absent fields use built-in
defaults. Stored reader choices override the author defaults for mode and size.
See [Expo defaults](/docs/write/expo/#defaults) for the complete rules.

## Blog {#blog}

These settings shape a blog section. They apply to the section named by
`params.ui.blog_section`, and each can be overridden per section through front
matter or a `cascade` on the blog root.

The [layout guide](/docs/write/blog/#list) compares rows, cards, tables, and
galleries. OINK v1.4.0 supports all four layouts and the `blog_gallery` settings
below.

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `params.ui.featured_image` | enum | none | Controls the article's featured image on single pages and section indexes. The mode `none` renders nothing. The mode `banner` shows a 16:9 figure above the title. The mode `wash` shows the image behind the article header at a tenth of its opacity. The mode `hero` uses a full-bleed shell background and moves the opening down. It uses the same image as the page card and `og:image`, so they cannot differ. Without an image, every mode renders nothing |
| `params.ui.blog_index` | enum | list | `list` shows horizontal entries, `cards` shows regular image cards, `table` shows compact rows, and `gallery` shows linked covers. All sort by date, newest first. Only a standalone `table` with `blog_index_toggle: false` shows the complete section without pagination |
| `params.ui.blog_index_columns` | integer | 3 | Column count for `blog_index: cards`. Regardless of this value, uses two columns between md and xl breakpoints and one below md |
| `params.ui.blog_index_size` | integer | 12 | Posts per page for `list`, `cards`, `gallery`, and all four views when switching is enabled. A standalone `table` ignores it |
| `params.ui.blog_index_toggle` | boolean | false | Publishes all four layouts and lets readers cycle through `list` → `cards` → `table` → `gallery`, remembering their choice. When false, publishes only the configured layout |
| `params.ui.blog_gallery.mode` | enum | wall | Gallery arrangement: `wall` has 6px gaps, `seamless` has no gaps, and `cards` uses masonry with visible captions. This is independent of the outer `blog_index` layout |
| `params.ui.blog_gallery.size` | integer | 240 | Target gallery tile size, 160–360 CSS pixels. Does not set the number of posts per page |
| `params.ui.toc_style` | enum | fixed | Right-rail presentation. The mode `fixed` pins a panel to the viewport. The mode `flow` uses a wider panel in content flow. It starts with the article and pins only on scroll |
| `params.ui.toc_taxonomies` | boolean | true | Taxonomy term clouds in the right rail. If the rail has neither a table of contents nor clouds, it renders nothing |
{.fields meta="type default"}

A page or cascade `blog_gallery` block replaces the whole site block. Missing
fields use `wall` and `240`; invalid values warn and fall back to those
defaults. Saved gallery arrangement and size override the author defaults and
are independent of Expo preferences. See [Gallery](/docs/write/blog/#list-gallery).

Article authorship and series are taxonomies rather than parameters — see
[Taxonomies](/docs/customize/taxonomy/#authors) and
[Writing a blog](/docs/write/blog/).

## Navbar and footer {#navbar-footer}

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `params.ui.navbar_enabled` | boolean | true | Whether the site navbar renders; overridable with a top-level `navbar_enabled` on a page — see [Navigation and menus](/docs/customize/navigation/#navbar) |
| `params.ui.navbar_autohide` | boolean | false | The navbar retracts above the viewport. It returns when the pointer enters the wake zone. Inactive below 768px and on coarse pointers |
| `params.ui.footer_style` | enum | fat | `fat` is a multi-column grid plus the copyright line, `slim` is the copyright line only, `none` renders nothing. An invalid value warns and falls back |
| `params.ui.dark_mode` | boolean or map | false | `true` enables the dark palette and theme control. For only the control, use `dark_mode: { show_menu: true }` |
| `params.ui.breadcrumb` | boolean | per-shell (`true`; `false` in `blog`) | Breadcrumbs above the title. A top-level section never shows a one-level breadcrumb |
| `params.ui.page_context_menu.enable` | boolean | true | The page action split button beside the title |
| `params.ui.page_context_menu.assistant_links` | boolean | false | Shows "Open in ChatGPT / Claude"; clicking sends the full URL off-site |
| `params.ui.page_context_menu.links` | list | [] | Custom external actions; `url` supports the `{url}`, `{title}` and `{markdown_url}` placeholders |
| `params.ui.github_stars` | string or number | | Star count on the navbar GitHub mark. Uses a local constant and makes no request |
| `params.ui.alt_site` | map | | Sibling-site link in a single-language footer. Requires both `label` and an absolute `http(s)` `url` |
{.fields meta="type default"}

The fat footer's column data comes from `data/footer/<language>.yaml` rather
than from a parameter — see
[Navigation and menus](/docs/customize/navigation/#footer).

## Sidebar {#sidebar}

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `params.ui.sidebar_menu_compact` | boolean | true | Expands only the current branch and its neighbours |
| `params.ui.sidebar_menu_foldable` | boolean | true | Lets the reader expand and collapse sections |
| `params.ui.sidebar_menu_truncate` | integer | 2000 | Maximum rendered entries in one section. Truncates the remaining entries |
| `params.ui.sidebar_cache_limit` | integer | 500 | At this page count, reuses visible neutral navigation markup for matching language/root/effective settings. The browser adds active state |
| `params.ui.sidebar_width_min` | integer | 220 | Lower bound in pixels for drag-resizing on the desktop |
| `params.ui.sidebar_width_max` | integer | 480 | Upper bound in pixels for drag-resizing |
| `params.ui.sidebar_item_overflow` | enum | ellipsis | `ellipsis` truncates a long title, `wrap` wraps it |
| `params.ui.sidebar_icon_policy` | enum | all | Icon density: `all` everywhere, `groups` only on the root and nodes with children, `none` nowhere. An invalid value warns and falls back to `all` |
| `params.ui.sidebar_expand_levels` | integer | 2 | Tree levels expanded by default |
| `params.ui.sidebar_headings` | boolean or integer | false | For `type: book` only. Expands a heading branch below the current sidebar row. Accepts an integer from 2 to 4. The value `true` means 2 |
| `params.ui.sidebar_enabled` | boolean | true | The left sidebar. The value `false` disables it, usually per page instead of per site |
| `params.ui.taxonomy_icons` | map | | Right-column group icons by taxonomy plural, for example `tags: fa-solid fa-tags` |
{.fields meta="type default"}

For sidebar use, see [Layouts and page types](/docs/customize/layout/#sidebar).
The tree uses the structure of `content/`. See
[Organizing content](/docs/write/organize/).

## Table of contents {#toc}

Hugo decides which heading levels the right-hand outline collects; the theme
only controls how it follows your reading. Hide the outline on one page with
`notoc: true` ([Page parameters](/docs/write/frontmatter/)).

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `markup.tableOfContents.startLevel` | integer | 2 | Hugo's own: the highest heading level collected |
| `markup.tableOfContents.endLevel` | integer | 3 | Hugo's own: the lowest heading level collected |
| `params.ui.scroll_spy` | boolean | false | No effect: the outline always highlights the current heading. Safe to delete from older configurations |
{.fields meta="type default"}

## Pager and page end {#page-end}

Page-end components have a fixed order: share → feedback → page information →
pager → comments. Each has its own switch. Backlinks appear in the right rail
beside the table of contents.

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `params.ui.share` | list | [] | Page-end share targets, in the order given, from `x` `bluesky` `mastodon` `facebook` `linkedin` `reddit` `hackernews` `telegram` `whatsapp` `line` `pinterest` `weibo` `chatgpt` `claude` `email` `copy`. An empty list disables the bar. Each target is a plain intent link. There is no SDK, iframe, third-party script, or share count. See [Writing a blog](/docs/write/blog/#share). An unknown target warns and is discarded |
| `params.ui.pager_types` | list | [docs, book, blog] | Types that show previous / next links. To disable them on a page, use front matter `pager: false`. An unknown type warns and is discarded |
| `params.ui.annotation` | boolean | true | The "last modified" and provenance block at the end of the body; the upstream attribution line is driven by the page's `upstream_link` family — see [Page parameters](/docs/write/frontmatter/#upstream) |
| `params.ui.backlinks` | boolean | false | Lists the pages that link to this one as a "Backlinks" group in the right rail beside the table of contents, derived at build time from ordinary links — see [Navigation and menus](/docs/customize/navigation/#backlinks) |
| `params.ui.compare` | boolean | false | Adds a two-pane Duo View to Docs, Book, and blog pages that have a same-origin HTML translation. A language can set it to `false` to opt out — see [Duo view](/docs/customize/i18n/#bilingual-view) |
| `params.ui.translation_notice` | language code or false | false | The language code of the authoritative version, so a translated page shows a line pointing back at it; a page opts out with `translation_notice: false` |
| `params.ui.reading_time` | boolean | false | Shows a reading time under the page title |
| `params.ui.book_draft_banner` | boolean | false | Adds a banner at the top of a draft Book page |
{.fields meta="type default"}

## Search and command palette {#search}

Local search is off by default, and the command palette appears only once it is
on (the navbar magnifier, {{< kbd "Cmd/Ctrl" "K" >}}, `/`, `\`).

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `params.offline_search` | boolean | false | Generates one local index per language and enables the command palette — see [Search](/docs/customize/search/) |
| `params.offline_search_on_serve` | boolean | true | Also builds the index under `hugo server`, so preview matches production. For a very large site, set `false` to reduce local rebuild time |
| `params.offline_search_index` | enum | content | Index scope, cumulative: `title`, `heading`, `summary`, `content`. An invalid value warns and uses `content` |
| `params.offline_search_summary_length` | integer | 70 | Word cut-off for the `summary` scope's excerpt |
| `params.offline_search_max_results` | integer | 10 | Result cap, bounding both Lunr and the CJK substring fallback |
| `params.ui.landing_search` | boolean | true | Whether a `layout: landing` page keeps a search entry point |
| `params.ui.command_palette.commands` | list | [] | Custom commands, each with either `url` or a built-in `action` — see [Command palette](/docs/customize/panel/#custom-commands) |
| `params.gcs_engine_id` | string | | A Google Programmable Search engine ID; enabling it brings in an external service |
| `params.search.algolia` | map | | Algolia DocSearch. You must supply `appId`, `apiKey`, and `indexName` explicitly. Otherwise, the theme warns and DocSearch remains off |
{.fields meta="type default"}

A custom command accepts only seven keys: `id`, `title`, `description`, `icon`,
`keywords`, `url`, and `action`. The `id` must match `^[a-z][a-z0-9_-]*$` and
must not duplicate a built-in action ID. Put per-language titles under
`languages.<lang>.params.ui.command_palette.commands`.

## Keyboard {#keyboard}

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `params.ui.keyboard_nav` | boolean | true | Single-key navigation for the tree (WASD / arrows), headings (j/k), paging (q/e), palette, and shell switches. With `false`, the runtime is excluded from the bundle. See [Keyboard navigation](/docs/customize/keyboard/) |
{.fields meta="type default"}

## Image zoom {#image-zoom}

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `params.ui.image_zoom` | boolean | false | Let body images open full size. A page can override this with `image_zoom`. An invalid site value warns and uses `false`. An invalid page value warns and uses the site setting |
{.fields meta="type default"}

[Images](/docs/components/image/) explains which images can be zoomed.

## Typography {#typography}

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `params.ui.preset` | enum | paper | Site-wide visual preset: `paper`, `slate`, or the explicit experiments `ink`, `terminal`. Available in 1.2.0; choose `slate` to retain the previous appearance |
| `params.ui.preset_menu` | boolean or list | false | `true` offers Paper, Slate and the site default; a list explicitly opts into experiments and must include the site default. Independent of `dark_mode` |
| `params.ui.typography` | enum | technical | `technical` uses the selected preset’s local fonts (Paper: Plex Sans; Slate: Inter); `system` uses the platform stack only and requests no brand font. An invalid value warns and falls back |
| `params.ui.fonts` | map | | Font-family names for the `ui`, `body`, `heading`, `code`, `display`, `meta`, `brand`, and `print` roles. The theme validates names but never loads font files. End each list with a generic family |
| `params.page_width` | enum | normal | Overall shell width: `normal`, `wide`, `full`; overridable per page |
| `params.reading_width` | enum | normal | Book body reading width: `slim`, `normal`, `wide`. Does not affect the shell |
{.fields meta="type default"}

Use `params.ui.fonts` when the faces already exist on the reader's system or the
site has declared them with `@font-face`. To bundle font files or change
lower-level typography, use the SCSS/CSS entry points. See
[Brand and appearance](/docs/customize/brand/#fonts).

## Comments and feedback {#comments-feedback}

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `params.comments.enable` | boolean | false | The site-level comment switch; a page overrides it with the front matter `comments` — see [Comments](/docs/admin/comments/) |
| `params.comments.type` | string | giscus | Only `giscus` actually renders today |
| `params.comments.giscus.repo` | string | | The GitHub repository hosting the discussions; required |
| `params.comments.giscus.repoId` | string | | The repository ID; required |
| `params.comments.giscus.category` | string | | The discussion category name; required |
| `params.comments.giscus.categoryId` | string | | The discussion category ID; required |
| `params.comments.giscus.mapping` | string | pathname | How pages map to discussions |
| `params.comments.giscus.term` | string | | The discussion title or number when `mapping` is `specific` or `number`; the attribute is omitted when unset |
| `params.comments.giscus.strict` | string | 0 | Strict title matching |
| `params.comments.giscus.reactionsEnabled` | string | 1 | Shows reactions on the main post |
| `params.comments.giscus.emitMetadata` | string | 0 | Sends discussion metadata to the parent page |
| `params.comments.giscus.inputPosition` | string | top | Whether the input box sits above or below the list |
| `params.comments.giscus.theme` | string | auto | The giscus theme; `auto` follows the site's light/dark state |
| `params.comments.giscus.lightTheme` | string | OINK palette | The light-mode giscus theme. Set a giscus theme name or a custom CSS URL. |
| `params.comments.giscus.darkTheme` | string | OINK palette | The dark-mode giscus theme. Set a giscus theme name or a custom CSS URL. |
| `params.comments.giscus.loading` | string | lazy | Passed to giscus as the iframe loading preference. The client script is requested when the page opens. |
| `params.comments.giscus.lang` | string | derived from the site language | The giscus interface language. If unset, Chinese sites resolve `zh-CN` / `zh-TW` / `zh-HK`. Other languages use the base language code. Unsupported languages fall back to `en` |
| `params.comments.giscus.ariaLabel` | string | Comments | The comment container's `aria-label`. The default is English. For a multilingual site, write one per language |
| `params.comments.giscus.errorMessage` | string | Comments could not be loaded. | Text shown after loading fails. The default is English. For a multilingual site, write one per language |
| `params.ui.feedback.enable` | boolean | false | The two "was this page helpful?" buttons at the page end. There is no backend. Records a structured event if `gtag` is present |
| `params.ui.feedback.reasons` | boolean | true | Expands four optional reasons after "no" |
{.fields meta="type default"}

If a required giscus value is missing, the theme warns and skips the comment
section. See [Comments](/docs/admin/comments/#enable) for the required fields.

## Repository links and page information {#repository}

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `params.github_repo` | string | | The content repository URL, resolving "edit this page", "view history", "create child page" and "open a documentation issue" — see [Repository links and page info](/docs/customize/repository/) |
| `params.github_project_repo` | string | github_repo | The product repository URL, for "open a project issue" and the navbar GitHub entry |
| `params.github_branch` | string | main | The branch edit links point at |
| `params.github_subdir` | string | | The content site's subdirectory inside a monorepo |
| `params.path_base_for_github_subdir` | string or map | | Rewrites normalized `/` source paths. The map accepts `from` and `to`. External mounts require an explicit mapping to a repository-relative result. See [repository links](/docs/customize/repository/#imported-content). |
| `params.github_url` | — | — | Removed. Use `params.github_repo`. The old migration registry no longer names the replacement. The theme now ignores an old key |
| `params.ui.lastmod_commit` | enum | subject | What follows "last modified": `subject` the commit subject, `hash` the short hash, `none` nothing. An invalid value warns and falls back |
| `params.images` | string array | — | Site-level social card. Supplies `og:image` if a page has no image. Used only for metadata. Never rendered as a list thumbnail |
| `params.upstream_source` | string | — | Default `data/upstreams` record name for pages that declare `upstream_link`; page front matter can override it |
| `params.upstream_modified` | boolean | `false` | Site default for whether attributed material is adapted. A page can override it. No attribution renders without `upstream_link` |
| `params.default_featured` | — | — | Removed. Use `params.images` or a section `cascade` with `images`. As above, the theme now ignores an old key |
{.fields meta="type default"}

## Content runtimes {#runtimes}

The theme detects Mermaid, KaTeX, ECharts, Infographic, Asciinema, Swagger UI,
and Redoc from content. They load only on pages that use them, and only in
HTML output. They have no site switch. Only the features below need a switch
or external endpoint:

> [!NOTE] PlantUML in OINK 1.4.0
> Local rendering is used when enabled without an endpoint. An explicit
> `svg_image_url` selects server mode. Both modes and their limits are
> described in [PlantUML](/docs/components/plantuml/).
> Local-development Mermaid and local PlantUML load engines as diagrams approach
> the viewport. Their shared viewer and source export need no new configuration.
> Ordinary browser printing retains source for unrendered diagrams.

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `params.markmap` | boolean | false | Enables the mind map fence site-wide — see [Markmap](/docs/components/markmap/) |
| `params.mermaid` | map | | Configuration passed to `mermaid.initialize()`. Keys are lowercase. Dark mode automatically overrides `theme` |
| `params.plantuml` | boolean or map | disabled | `true` enables local rendering; `false` disables all PlantUML rendering |
| `params.plantuml.enable` | boolean | false | Enables local PlantUML rendering — see [PlantUML](/docs/components/plantuml/) |
| `params.plantuml.svg_image_url` | string | | Optional PlantUML service endpoint; absent means local browser rendering |
| `params.plantuml.svg` | boolean | false | Server mode only: inline SVG instead of an `<img>` |
| `params.drawio.enable` | boolean | false | Enables the edit button on `.drawio.svg` images — see [Draw.io](/docs/components/drawio/) |
| `params.drawio.drawio_server` | string | | Draw.io editor address. Required when enabled. If absent, the theme warns and leaves Diagrams.net off |
| `params.highlight_classes` | boolean | true | Emits Chroma classes for highlighting; `false` returns to Hugo's inline styles |
| `params.ui.code_copy` | boolean | true | Copy button on code blocks. The value `false` removes it globally. A fence's own `copy=` still takes precedence |
{.fields meta="type default"}

Mathematics needs no parameter, only the
[`passthrough` prerequisite](#goldmark).

## Output formats {#outputs}

The theme declares custom output formats but **does not enable them for a
site**. Request the formats you need under `outputs`. You must explicitly enable
expensive aggregate and machine-readable outputs.

```yaml {title="hugo.yml"}
outputs:
  home: [HTML, markdown, LLMS, NAVJSON]
  page: [HTML, markdown]
  section: [HTML, RSS, print, markdown]
```

| Format | Output | Description |
| --- | --- | --- |
| `HTML` | `index.html` | The interactive form; required |
| `markdown` | `index.md` | Plain Markdown version of each page. Required for "copy Markdown" and "view source". See [AI-agent support](/docs/customize/agents/) |
| `LLMS` | `llms.txt` | A plain-text format the theme declares, usually attached to `home` only |
| `LLMSFULL` | `llms-full.txt` | A top-level section opt-in: the same per-page Markdown concatenated in sidebar reading order, one bundle per language |
| `NAVJSON` | `navigation.json` | A home opt-in: the sidebar/pager navigation authority serialized once per language, validated by `schema/nav.v1.schema.json` |
| `print` | `_print/index.html` | The whole-section print page the theme declares — see [Print](/docs/customize/print/) |
| `BookManifest` | `book.json` | Optional Book-root JSON input for EPUB/PDF packaging tools. It is not an ebook |
| `RSS` | `index.xml` | Hugo's own format. Attach it to `section` to give each section a feed |

`LLMSFULL` and `BookManifest` are enabled in the relevant top-level section's
front matter rather than globally. `NAVJSON` belongs on `outputs.home`. The
complete examples and constraints are in [AI-agent support](/docs/customize/agents/)
and [Books](/docs/write/book/).

Two parameters for print output:

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `params.print.toc` | boolean | true | Generates a table of contents at the top of the print page. The value `false` omits it |
| `params.print.section_break_wordcount` | integer | 50 | How many words a section needs before it starts a new print page |
{.fields meta="type default"}

## Languages and versions {#languages-versions}

Languages are defined in Hugo's own `languages` block, and the theme reads the
translation links Hugo builds from it:

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultContentLanguage` | string | en | The primary language, served without a path prefix |
| `languages.<lang>.label` | string | | The language's own name, shown in the language menu |
| `languages.<lang>.locale` | string | | The full locale, used for `<html lang>` and SEO |
| `languages.<lang>.weight` | integer | | Language order, which is also the cycle order when the reader clicks the language icon |
| `languages.<lang>.title` | string | | The site name in that language |
| `languages.<lang>.direction` | string | ltr | `rtl` for a right-to-left language |
{.fields meta="type default"}

Paired files, anchor alignment and fallback for untranslated pages are covered
in [Languages](/docs/customize/i18n/).

Version keys:

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `params.version` | string | | Identifier of this site variant; it need not be a Git ref. See [Versions](/docs/customize/versions/) |
| `params.version_menu` | string | Version | Title of the version menu |
| `params.version_menu_pagelinks` | boolean | | When switching version, try the same path on the target site first |
| `params.versions` | list | | Version entries with `version`, `url` and `kind`; `name: '---'` is a divider |
| `params.archived_version` | boolean | | Shows the "this is an archived version" banner at the top |
| `params.url_latest_version` | string | | Link to the current version inside that banner |
| `params.time_format_blog` | string | 2006-01-02 | Blog date format, overridable per language |
| `params.time_format_default` | string | 2006-01-02 | Every other date format, overridable per language |
{.fields meta="type default"}

## Miscellaneous {#misc}

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `taxonomies` | map | | Hugo's own: enables `tag: tags` / `category: categories` — see [Taxonomies](/docs/customize/taxonomy/) |
| `params.taxonomy.page_header` | list | | Shows only listed taxonomies in a post header. If unset, shows all |
| `services.googleAnalytics.id` | string | | Hugo's own: the analytics script is injected in production builds only — see [Analytics and SEO](/docs/admin/analytics/) |
| `module.hugoVersion.min` | string | 0.168.0 | Declared minimum Hugo version. An older binary reports a compatibility warning. A template using an unavailable feature can still stop the build. |
| `module.hugoVersion.extended` | boolean | true | Hugo Extended is required (SCSS has to be compiled) |
{.fields meta="type default"}

## Editor completion via generated schemas {#editor-schema}

The theme ships two generated JSON Schemas under `schema/`:
`site-params.schema.json` for site `hugo.yaml` and `front-matter.schema.json`
for page front matter. They derive from the theme's `hugo.yaml` defaults and
parameter-scan registry. Configuration comments supply hover text. Theme CI
regenerates the schemas and fails if they differ. Use the schema from the same
release tag as your theme pin.

With the VS Code YAML extension, map the site schema in your settings. This
example matches OINK v1.5.1; replace that tag with the one in your `go.mod`.
Both common YAML configuration filenames are covered:

```json {title=".vscode/settings.json"}
{
  "yaml.schemas": {
    "https://raw.githubusercontent.com/pgsty/oink/v1.5.1/schema/site-params.schema.json": ["hugo.yml", "hugo.yaml"]
  }
}
```

To check the association, temporarily give a known boolean, such as
`params.offline_search`, a string value. The editor should report the type
mismatch. Then restore the valid value. Front matter completion depends on
your Markdown tooling. Associate it with `front-matter.schema.json` in the
same way. The front matter schema deliberately omits type constraints. Keys
such as `share` and `theme_color` accept a bare-boolean opt-out as well as their
normal type.

## Verifying a configuration change {#verify}

Run a production build after changing configuration:

```bash
hugo --printPathWarnings
```

It passes when the output reads `Total in …` with no ERROR.
Common warnings and what they mean:

| Warning fragment | Cause |
| --- | --- |
| `invalid params.ui.typography` | The presets are `technical` and `system` |
| `invalid footer_style … (allowed: fat \| slim \| none)` | A bad footer style; the warning names the page |
| `invalid page_width … (allowed: normal \| wide \| full)` | A bad page width |
| `invalid params.ui.section_index … (allowed: list \| cards)` | A bad section index style |
| `invalid params.offline_search_index` | The scopes are `title`, `heading`, `summary`, `content` |
| `params.drawio.enable requires an explicit params.drawio.drawio_server` | Draw.io enabled with no server address |
| `params.search.algolia requires explicit appId, apiKey, and indexName` | All three Algolia values are required |
| `params.ui.image_zoom must be a boolean` | Written as the string `"true"` |
| `theme_color … is not a #rgb or #rrggbb hex color` | The value is not a hex color; the default palette is kept |
| `theme_color … reads at about N:1 against the theme's … canvas` | Advisory: the color ships, and the message prints the id that silences it |
| `theme_color_dark … has no theme_color to pair with` | The dark half was set without a valid `theme_color`; it is ignored and the default palette is kept in both modes |
| `command … must define exactly one of url or action` | A custom command gave both `url` and `action`, or neither |
| `invalid params.ui.sidebar_icon_policy …; using all` | Only a warning, but the value is misspelled |

After a configuration change, perform at least three checks. Open one page in
each language. Open a page without a translation to check fallback. Check
links under the production `baseURL`, including any deployment subpath.

The theme requires Hugo Extended `0.168.0` or newer.
Validate configuration changes with the pinned baseline:

```bash
# require v0.168.0+extended in this output
hugo version
hugo --printPathWarnings
```

The theme declares the minimum in `hugo.yaml` and `theme.toml`. The site's
`module.hugoVersion.min` should match it.

## Related {#related}

- [Brand and appearance](/docs/customize/brand/) — site name, logo, colors, fonts
- [Navigation and menus](/docs/customize/navigation/) — navbar menu, page actions, footer
- [Layouts and page types](/docs/customize/layout/) — shell, sidebar, table of contents
- [Page parameters](/docs/write/frontmatter/) — the full front matter table
- [Troubleshooting](/docs/admin/troubleshooting/) — locating a build failure

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/customize/config.md)
