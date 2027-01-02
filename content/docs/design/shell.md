---
title: Shell and navigation contract
linkTitle: Shell and navigation
description: Navigation authorities, immersive blog presentation, search, actions, taxonomies, indexes, and page-end composition.
weight: 30
icon: fa-solid fa-window-maximize
search_keywords: [OINK shell, navigation contract, search, actions, blog presentation, authors, series, pager]
contract_status: v1.10.0
---

> [!NOTE] OINK 1.10.0
> This contract covers [OINK 1.10.0](/release/1.10.0/).

## Authorities and navigation {#authorities-and-navigation}

| Concern | Authority |
| --- | --- |
| Global navigation | Hugo `menus.main` |
| Docs / Book sidebar and pager | content tree or `data/docs_nav.json` |
| Root switcher | resolved top-level content roots |
| Discovery | per-language local search index |
| Page and Palette actions | shared action registry |

Brand links, the home shortcut and the 404 return link use the current edition’s HTML home. If it is unavailable, they use the role’s home in the same language, then its primary home. With no HTML home, the brand stays visible and the home action and 404 link are unavailable. Sidebar sections that group pages without rendering a section URL retain their own navigation and pager order.

No feature adds another menu or page tree. One menu child level is interactive.
Deeper levels warn and flatten below linked group headings.
External links use `target="_blank" rel="noopener noreferrer"`. Internal links retain language and deployment subpaths.

Desktop and drawer navbar views use the same tree. Every dropdown has one moderate-width column of icon and title rows.
The mega panel and its `columns` menu parameter are retired. Configured `columns` warns and keeps one column.
Menu descriptions remain configuration data only.
The link tree stays on a single line and never wraps; it stays centered when space allows.
From lg upward, entries show icons and labels while horizontal space permits.
When the row cannot fit every entry beside the brand, fixed desktop sidebar, and utility controls, entries that define an icon automatically collapse to icon-only mode (`data-td-nav-compact="icons"`), while entries that opt out of icons (`params.icon: false` or `"none"`) keep their single-line labels.
Below lg, icon-bearing entries use icon mode by default, and at phone widths the bar reserves the brand and utility controls' widths before centering, so a longer menu cannot overlap the search control.
At any width where even collapsed entries do not fit, trailing entries fold into a `…` overflow disclosure (`ui_nav_more`) whose panel restores their full icon, label, and child hierarchy.
Between lg and md, the end edge keeps search, Space, language, version, theme, and GitHub controls without a menu button.
Below md, appearance stays beside search and the drawer entry; language, version, and GitHub move to the footer dock.
Home and explicit Landing pages add a drawer control beside search, opening the complete labeled tree.
Shell pages with sidebars use the sidebar drawer control in that position.
Explicit Landing layouts use only the Landing drawer, including pages whose
content type is Book or Docs. A page never renders both drawer controls.
The navbar loads its drawer runtime even when a site supplies a custom homepage
or Landing body without the theme's section renderer.
No drawer button appears from md upward.
The stock 404 page has no reading sidebar and never advertises its drawer, even when a root cascade assigns it a Docs or Book type.
Adding a custom type to `shell_types` recognizes its shell capabilities; it does not create a sidebar in a custom template. Full-width custom pages without a sidebar set `sidebar_enabled: false`.
Language links target the page translation or the language home.
Links stay relative for languages sharing a host/base path. They become absolute only for language-specific `baseURL`s.
`hreflang` stays absolute and lists only indexable, self-canonical HTML translations in the same role and version; when two or more exist, `hreflang="x-default"` points to the role's default language (or the first available translation in Hugo language order). It never includes the switcher's language-home fallback, `noindex` translations, or Print pages.
Page 1 of a paginated blog index follows the ordinary version canonical policy. Pages 2 and later use their own paginator URLs and omit hreflang because translated archives can have different page boundaries. Open Graph and JSON-LD identify the current page throughout.
`navbar_autohide` applies only to fine pointers from 768px. It never applies at touch or drawer widths.
The hidden bar keeps its reserved space, and a pinned bar occupies exactly that space, including its rule.
Revealing fades the bar in place without covering resting content. Hero pages use their overlay navbar instead of this policy.
The homepage shares their soft boundary: a short background wash below the bar replaces the bottom rule and scrolled shadow.

Sidebar and pager share the navigation root and order.
`manual_link`, `build.render: link`, dividers, hidden nodes, and placeholders keep their documented behavior.
`sidebar_icon_policy` accepts `all`, the default, `groups`, or `none`. Icons use one Font Awesome class pair.
Invalid policies follow the shared warning and fallback contract.
At `sidebar_cache_limit`, both walkers may reuse neutral markup only for the same language, root, and effective settings that affect output.
The markup stays visible without JavaScript. The normal shell runtime adds the active path.
Book pages with `sidebar_headings` remain page-specific and bypass the shared tree cache.
Below the limit, the content-tree walker renders a branch the current page is not in once,
and reuses it wherever it appears at the same depth with the same effective settings.
No row in such a branch is active, on the active path, or carrying Book headings.
Output is unchanged, and the active state is still rendered at build time.

Root candidates are linkable, non-divider top-level sections, followed by sections with `sidebar_root_for: self`.
Candidates are deduplicated by URL. Both sources honor `sidebar_root_menu: false`. Absent or true values preserve inclusion.
The current resolved root is appended even if excluded from global choices.
Zero entries render no control. One entry renders a static link.
With multiple entries, the button's accessible name starts with its visible
section title, followed by the localized prompt to choose a section.
Every URL keeps language and deployment prefixes.
Dividers and sections with `build.render: never` cannot be switcher links.

A `sidebar_divider` leaf is a static label for the following entries.
OINK 1.9.0 places an indented label between the parent row
and the child links. At the top level and where deeper rows share an inset,
it aligns with those rows. The vertical guide of a second-level list stops
above the label and starts again at the first link below it, so each group
has its own length of guide. The label uses the navigation font and size at
weight 500, in a color between those of a top-level row and a leaf.
Terminal uses weight 600, which its monospace face ships. Ink and News have
one navigation weight and use the body color. Space above the label replaces
the horizontal rule. The label has `1.75em` of top padding after another row
and `0.25em` at the start of a list. Its `0.25em` of bottom padding keeps
the hover or selected ground of the first link off the label. Wrapped labels
use a line height of 1.4.

Divider sections keep children in both sidebar walkers. Their label is not a link.
When folding is enabled, they have a real disclosure button.
Dividers never become pager targets. Children keep their positions.
Use `build.render: never` to omit the divider section's outputs without hiding descendants.
Breadcrumbs show its label without a link. Search omits it. Navigation JSON promotes its children. Print keeps child documents.
Book TOCs keep the group label and child links, but omit headings from the unpublished group body.
`toc_hide` still hides the whole subtree. It is not a grouping option.
Explicit navigation keys and `children_by_url` use paths relative to the site root. In a native matrix each role, edition and language uses the same keys for the same routes. Rendered links retain their published prefixes.
The sidebar, pager, and navigation JSON select explicit sections by the resolved
`page` identity. A node belongs to a root when it is that root, a content
descendant, or a Docs/Book page that resolves to the same sidebar root. This
lets a manual keep files at the content root while the Docs section owns its
navigation. The selected node's `children` define its navigation hierarchy;
they need not be physical content descendants. Custom `url` values do not
change ownership. A tree for Docs does not replace a separate Book root, or
vice versa; a nested sidebar root selects its own branch. Roots absent from
the explicit tree use the content tree.
Only section-root Docs/Book navigation evaluates the explicit tree. Home-root
navigation and other shells ignore it, including its warnings. An explicitly
empty `sections` array warns and falls back only where that tree applies.
Uncached explicit sidebars mark the current page and expand its authored
navigation ancestors from the resolved page identity, even when a node omits
`url` or the page has a custom URL. Listed physical ancestors still expand
when the current page is absent from the manifest. Legacy URL and active-path
hints remain supported.
Both authorities remove `toc_hide` subtrees.
Navigation JSON keeps `manual_link_relref` as an internal link to its resolved destination, not a page identity.

## Book headings and responsive outlines {#book-headings-and-outlines}

`params.ui.sidebar_headings` defaults to `false`. Book pages show the page tree
in the left sidebar and the page outline in the right rail. Set
`sidebar_headings: true` (h2 only) or `2`, `3`, `4` (deepest heading level) to add
headings below the active Book row. Page front matter overrides a section
cascade or site setting; explicit `false` disables an inherited opt-in. This
setting does not disable the right outline or its relocation below `xl`.

> [!NOTE] Fixed in OINK 1.3.0
> The documentation Book no longer opts into sidebar headings. When enabled,
> the branch follows the parent row's navigation depth, reserves its icon and
> chapter-number columns, and adds one indent. Deeper headings indent again;
> the same logical spacing applies in right-to-left layouts.
>
> From 1200px, the fixed right rail uses 20% of viewport width, clamped to
> 286–420px. The flow rail uses 22%, clamped to 340–440px, and still honors
> `--td-shell-toc-flow-w`. The reserved column and visible panel share one width.
> Responsive widths follow the viewport immediately, without width transitions:
> shrinking the window must not make the article rebound between drag steps.
> Long labels wrap inside the rail; widening it can bring them onto one line.
> Below 1200px, outline groups move to the left sidebar when enabled; below
> 768px, they live in its mobile drawer. Pages with `sidebar_enabled: false`
> keep the rail hidden below 1200px. Browser zoom follows these CSS breakpoints.
> Collapsing the right rail releases its full width at once at every desktop
> size; the panel retains its slide and fade.

## Sidebar runtime {#sidebar-runtime}

> [!NOTE] Fixed in OINK 1.3.0
> With `sidebar_menu_foldable: true`, each branch controls the visibility of
> its children. `sidebar_menu_compact` must not permanently hide leaf entries
> inside an expanded branch. This applies to cached and per-page trees in
> both Docs and Book. Non-foldable trees retain compact filtering.
> Sites still using OINK 1.2.0 can set `sidebar_menu_compact: false` while
> keeping folding enabled until they adopt this fix.

> [!NOTE] Available since OINK 1.1
> OINK 1.1.0 provides this disclosure API and explicit hidden-content isolation.
> Version 1.0.0 does not provide the API.

`window.OinkSidebar` controls registered tree disclosures and movable TOC, backlink, and taxonomy groups, regardless of their current DOM parent.
`setExpanded(id, boolean, {source})` returns true for valid targets. It returns false for unknown IDs or non-boolean values.
`getState(id)` returns a new `{id, expanded}` snapshot or null.
IDs are existing `aria-controls` region IDs. The API cannot change arbitrary elements outside registered OINK groups.

Sources are `user`, `active-path`, `responsive`, and `api`, the default.
Each writer sets `aria-expanded`, `td-is-open`, the localized label, and region inert state before emitting one document event.
The event is `oink:sidebar-disclosure` with `detail: {id, expanded, source}`.
Repeated writes of the same state emit no event.
API restoration keeps current-path ancestors expanded. Explicit user actions can still collapse them.
Before isolating a closing region that contains focus, return focus to its toggle.

`ready` is a Promise that resolves to the API after initial hydration and responsive placement.
`isReady` and `oink:sidebar-ready` also expose completion to late consumers.
Sites own optional persistence. Await readiness, read storage inside try/catch, then restore valid region IDs through the setter.
OINK owns whole-column collapse, width, and scroll persistence.
It does not define a version or locale schema for reader-selected branches.

Desktop collapse and closed mobile drawers make panel content inert and mark the panel `aria-hidden`.
Focus leaves before isolation. Opening clears isolation before focus enters.
The panel remains the 16px pointer sensor. The external restore control remains active.
Moving the pointer onto that edge during collapse opens the overlay after the brief hover delay.
Hover, Escape, backdrop dismissal, breakpoint cleanup, and scroll unlocking keep their existing behavior.
No-JavaScript fallbacks omit these runtime attributes.

Whole-column TOC collapse also isolates hidden panels.
If the collapsing control has focus, move focus to the visible floating restore button.
Restoring the column returns focus to its visible column control.
When the aside moves into the mobile sidebar, clear former column isolation
before the drawer controls interaction.
The drawer's Tab trap includes only rendered, non-inert controls. It excludes hidden and collapsed descendants.

Without `IntersectionObserver`, the TOC highlights the current heading
from the scroll position. An unavailable `ResizeObserver` must not interrupt
drawer setup or the window resize handlers.

## Immersive blog presentation {#immersive-blog-presentation}

There is no article type or second shell. Four independent keys enable immersive reading on the ordinary blog shell.
Set them on pages or section cascades. Repeat values on the section index when it also needs them:

```yaml
featured_image: hero
toc_style: flow
toc_taxonomies: false
sidebar_enabled: false
```

Blog shells omit breadcrumbs by default because articles are standalone pieces. The recipe therefore needs no breadcrumb key.
`breadcrumb` remains an ordinary key that pages or cascades may enable or disable on any shell.

`hero` uses the shared featured image as a decorative full-width background on single pages and section indexes.
Without an image, it renders the normal opening. `banner` and `wash` remain single-page modes.
The navbar overlays a hero with a contrast scrim and scrolls with it.

`toc_style` accepts `fixed` or `flow`. Flow places a wider rail beside the article and fixes its position only after scrolling.
Its resting position aligns with the article info line, or the description if no info line exists.
`docs-shell.js` measures this offset because title wrapping is unpredictable.
Without JavaScript, the rail starts at the article's start.
`toc_taxonomies: false` removes term clouds. Rails with neither TOC nor clouds render nothing.
`notoc` remains the page-level TOC opt-out.
These switches do not change bylines, tags, series, pager order, feeds, or page-end composition.
The rail disappears below the `xl` breakpoint.

When scrolling down and the footer enters the viewport, the fixed TOC rail (`fixed`)
shares the visible-footer offset (`--td-shell-footer-offset`) so its scrollable
area ends neatly above the footer, keeping the lowest headings and taxonomy links
accessible by wheel and keyboard. Footer resizing and content reflow, including tabs, blog view switches and
loaded media, update this boundary without requiring a scroll event. This clearance applies even when the sidebar is
disabled (`sidebar_enabled: false`). With no footer the offset is zero, while
`toc_style: flow` relies on its own sticky boundary. Mobile drawer placement and
print visibility are unchanged. (Added in OINK 1.3.1.)

## Search, actions, and runtime {#search-actions-and-runtime}

`params.offline_search` enables a local index per language.
When enabled, it also builds under `hugo server` by default. Use `offline_search_on_serve: false` for large editing cycles.
HTML search appears on Home, shell pages, and Landing pages with `landing_search` enabled.
Other non-shell pages and Print omit the dialog and Palette.

When Algolia is configured, the DocSearch trigger and input placeholder use
the page language. The mobile drawer reserves separate space for the trigger
and the close button. DocSearch opens above the drawer. Tab and Shift+Tab
stay in search. Escape closes search and restores focus to its trigger.
A second Escape closes the drawer.

Search metadata uses `search_keywords`, `search_boost`, default 1, and `search_exclude`.
OINK 1.9.0 indexes published HTML documents. A translated page that only publishes Markdown remains available to agents.
The index includes URL, title, taxonomies, excerpt, headings, description, body/summary, root, section, type, keywords, boost, breadcrumb, and icon.
The fixture budget is 2 MiB raw / 512 KiB gzip.
Sites may return extra strings from `hooks/search-keywords-extra.html`.
Keywords affect matching and ranking. CJK matches found only through keywords display the description or excerpt, not the keyword list.
Body matches keep surrounding text as context.

Optional `sections` entries carry actual rendered `id` and `title`; content scope
also carries UTF-8 byte `start` offsets into the single stored body. Read IDs from
rendered content, including h1/h6, shortcodes, and `data-td-search-entry` elements, instead of reconstructing them
from titles or the configured TOC. Index reads temporarily select HTML and
restore the previous output context, so RSS/Print traversal cannot poison
HTML content. Reduced scopes omit body offsets. Old indexes
without sections remain usable. Return one result per page with its best matching
section, encoded fragment and nearby text; metadata-only matches may target the
page. Preserve language/subpath URLs, exclusions, and scope-specific content.
Normalized matches retain the original text in excerpts and highlights. Heading
extraction distinguishes `id` from `data-id` and ignores script/style content.

The labeled native radio group shows all roots and the page's `FirstSection`
root as two adjacent scope options, using the index's existing root authority.
Each option has a 44 px hit area and a visible focus ring. Tab visits the selected
option; arrow keys change scope, and Tab/Shift+Tab stay within the dialog.
Filter before ranking/limiting; another root's match cannot suppress spelling
fallback within the selected root.
The default is all roots; the choice lasts only on the loaded page. Scope affects
pages only and is hidden in command/choice mode. Counts and partial coverage are
visible and live-announced in one footer, alongside desktop keyboard hints.
Mobile hides only the hints. Composition suspends delayed and index-load renders
as well as Enter activation. No new configuration authority or build step exists.
The global result limit precedes existing root grouping and menu group order.
The owning theme search checker and the site's real-corpus/browser tests cover
these additions; the maintained summary indexes keep the 2 MiB / 512 KiB budgets.

### Local search engine {#search-engine}

No page loads Lunr, and the theme ships no copy.
One engine scans the folded index text and builds no index of its own.
A character's Unicode script decides how it is read; the page language does not.
A query is cut into words, identifiers, symbol runs of two or more characters, and CJK runs.
It is cut again where a CJK character meets a letter or digit.
A CJK run matches as its overlapping bigrams, without a dictionary. A run of one character is one term.
A page must cover atoms: each word, identifier, and symbol run, and each character of a CJK run, up to 30.
A short list of English function words and six Chinese question words is scored at a tenth and never required.
A query made only of such words is searched as written.

A word matches exactly as a whole word.
It matches loosely as the beginning of a longer word, as another inflection, and as one part of an underscore name.
It also matches loosely inside a compound when it has five or more characters, and as a correction.
Inflection uses Porter's suffix rules for `a`–`z` words.
Words of other alphabets share four leading characters and differ by at most three trailing ones.
Spelling fallback applies only when the selected scope holds no form of the word.
It covers `a`–`z0`–`9` words of five or more characters with one edit, or two from eight. A transposition is one edit.
Identifiers and symbol runs are literal and are never corrected.
One found inside a longer identifier or operator is a loose match.

A page is a complete match when it covers 90% of the atoms by weight.
An atom weighs the inverse document frequency of its commonest covering term.
A bigram absent from the scope is not required while other bigrams cover its characters.
Complete matches hide partial ones.
A page covered within one section and its own page fields precedes a page that needs several sections.
Strength is next. Each atom takes its strongest match: title 10, keywords 8, tags and categories 6, headings 5, description 3, body 1.
A loose match counts 0.7 of its field.
Strength is the weighted mean over atoms, times 1.5 when the pieces are adjacent and in order, times the page boost.
The best section's BM25 score times the boost follows, then title and URL.
Repetition changes only the BM25 score, so it reorders only pages of equal strength.
Partial matches sort by coverage in tenths before those keys and keep the matched/total label.
In that label a CJK run counts by pairs of characters.

BM25 runs per section with `k1` 1.2 and `b` 0.5 over length in characters.
Occurrences carry field weights and match quality, capped at 24 per field.
The excerpt is the 160-character passage of the best section that shows the most different matches.
A result carries the strings found, so inflections and corrections are highlighted as the page writes them.
`OinkSearchEngine.create` takes `(documents, maxResults)`.

Hugo measures the complete serialized array in bytes, including JSON escaping, commas and brackets. Output up to and including 2 MiB is published as one index.
Above that size, a document with a truthy `ref` and `body` triggers the split. The index then omits every `body` field, and `offline-search-body.<lang>.json` contains the qualifying `{ref, body}` pairs in document order. An array with no qualifying pair stays in one file.
Section `start` offsets stay in the index and address the separated text.
The dialog then carries `data-td-body-src` and `data-td-body-bytes`.
The 2 MiB / 512 KiB budget applies to the index that is fetched first.
The ordinary HTML layout calls `scripts.html` after `content/render.html`. When Hugo exposes the settings needed for safe deferral, workers building the stock index then prepare records for pages listed in their own site's `.Site.Pages`. One worker assembles the index while its site is current. The other workers can finish rendering. A keyed `templates.Defer` shares the finished dialog within a base URL, language, version, role and first section. Hugo inserts this fragment after HTML minification, so its whitespace can differ.
A direct call to `shell/search-dialog.html` takes a Page. The Page selects the index, section and result limit, and the calling language supplies the interface translations. Cached and deferred callers can include the partial. The theme evaluates custom index assets synchronously in the caller’s site context. HTML build statistics also use this path so Hugo sees the dialog's classes and IDs.

**OINK 1.10.0.** On Hugo 0.173.1, synchronous dialogs in the same site can reuse the built-in index and any separate body file. This reduces repeated assembly, although memory pressure can still cause a rebuild. The [performance rules](/docs/design/architecture/#outputs-and-runtime) record what this leaves open when memory runs short. A watched rebuild refreshes the search files and their production fingerprints when the indexed text or keywords change. Overriding `assets/json/offline-search-index.json` still selects the custom template path.

Hugo server and watched builds resolve records on demand, so a shortcode that reads another page can update the index when its source changes. The fallback also covers independently rendered pages and pages outside the render segment. It reuses normal HTML markup so stateful shortcodes keep their IDs. If the index worker initializes the HTML format on another page during publication, that flag belongs to the reading layout until its next output begins. When another output is active, a dedicated Hugo markup scope supplies HTML content, summary and plain text. Shortcodes and render hooks use `content/markup-format.html` to select their markup. Print and other concurrent callers keep their page format throughout extraction. The `search/sections.html` override receives `page`, `scope` and rendered `content`.
The stock writer preserves the order of pages and JSON keys. In `content` scope, rendered text supplies `body`. In other scopes, a `body` supplied by `search/metadata.html` participates in the same byte count and split. An overridden index asset uses Hugo's `ExecuteAsTemplate` and the JSON split fallback.
The palette requests the index on the first search keystroke and shows its results at once.
Page text up to 8 MiB follows by itself. Larger text, or any size under Save-Data, waits for the "Search page text" row, which shows its size.
While the text loads, the status says so, and an empty result reads as loading.
When it arrives the engine is created again and the selected row is kept. A failed download returns that row.
Opening the palette, command mode, and an unsplit index request nothing more than before.

Besides headings, the index records search entries: any rendered element with an `id` and a non-empty `data-td-search-entry` title.
Every anchored [field](/docs/design/components/#steps-cards-fields-and-tables) is one.
The entry title accepts both quoted and unquoted HTML attribute values.
A heading that contains an entry keeps its full visible title. Both anchors appear
in document order and share a byte offset when their text starts at the same place.
A block boundary before an inline entry contributes a space to the body and to the next UTF-8 offset. An entry inside a word, such as the `_catalog` in `pg_catalog`, keeps the word together.
Entries join `sections` in document order with the same `id`, `title`, and `start`.
The page text is divided among headings and entries in that order, so text inside an entry opens that entry.
The `headings` field lists headings only.
An entry without an id or a title warns and is skipped.
An entry is scored and opened like a section, and its title counts as a heading.
The [proposal](/docs/design/proposals/local-search-engine/) records the design rationale and evaluation evidence.

Built-in action IDs are `compare_translations`, `compare_versions`, `copy_markdown`, `copy_link`, `copy_version_link`, `open_chatgpt`, `open_claude`, `view_markdown`, `view_history`, `edit_page`,
`create_child_page`, `create_issue`, `create_project_issue`, `print_section`, `print`, `switch_role`, `switch_preset`, `switch_theme`, `switch_language`, `switch_version`, `open_github`, and `browse_history`.
Outside the share bar, `copy_link` appears only in the Palette.
When `params.ui.version_link` (or page `version_link`) is `true` on a versioned role and the page is not marked `version_shared: true`, `copy_version_link` appears in the page-action menu and the Palette with the pinned `/<version>/...` permalink (including when `defaultContentVersionInSubdir` is `false`); The pinned URL escapes `baseURL`'s path once, so `/hand%23book/` stays `%23`. `bin/check-version-links.py` follows each emitted `copy_version_link` through the published files and `_redirects` rules: it must keep the deployment's scheme, host, port and path and end at the page that offers it; a Print page pins the interactive page its canonical names. Other service links may still leave the deployment.
Site commands under `languages.<lang>.params.ui.command_palette.commands` may open safe URLs or invoke built-in IDs. They never inject JavaScript.
The legacy clipboard fallback restores previous focus and selection, including selection direction.
It does not reclaim focus if another control acquired it during copying.

In OINK 1.4.0, breadcrumbs and page actions wrap onto separate rows
when the reading column or enlarged text requires it. Long unbroken path labels
wrap without clipping; all breadcrumb links stay available. The action menu is
bounded by the viewport and retains keyboard focus and dismissal behavior at
200% text size, including a 320px viewport.

> [!NOTE] Fixed in OINK 1.3.0
> The page-action disclosure closes when keyboard focus leaves its containing
> controls, including Tab and Shift+Tab. Moving between its controls keeps it
> open; dismissal leaves focus at the reader's new destination. ArrowDown on
> its closed toggle opens the menu and focuses the first action immediately.

Edit, history, and create-child actions require repository-relative source files.
Normalize physical filenames and the site working directory to `/` separators before containment checks.
`params.repo.path_base` (or legacy `path_base_for_github_subdir`) matches this normalized path.
For local content, it matches relative to the working directory. For external mounts, it matches the absolute path.
A string regex removes matches. A `{from, to}` map may replace them. Malformed regular expressions warn and suppress path-derived actions instead of stopping the build.
External sources need an explicit match.
After mapping and cleanup, empty paths, `.`, absolute paths, drive-qualified paths, and paths starting with a `..` segment suppress these three actions.
Docs and project issue actions remain available under their own repository settings.
Windows mappings must match `/`, not `\`. Normalization preserves filename case.

OINK 1.9.0 accepts a content repository URL in `params.repo`.
The equivalent map accepts `url`, `project_url`, `platform`, `project_platform`,
`branch`, `subdir`, `path_base`, `label` and `urls`. The default branch is `main`.
Only an explicit product URL enables the product issue action. The navbar,
mobile drawer and Palette open the product repository when present, otherwise
the content repository.

OINK merges the language's site parameters with the single page-level `repo`
selected by Hugo (front matter or a matching cascade). Fields missing from
that page value inherit site settings. A page can clear a URL or path setting
with an empty string, reset a branch to `main`, reset a route to its platform
default, or hide all repository controls with `repo: false`. Hugo selects a
complete `repo` value among competing cascades and explicit front matter.
Use maps at both site and language levels for per-language field overrides.

At a given level a neutral field takes precedence over its Docsy alias. Blank
site defaults defer to `github_repo`, `github_project_repo`, `github_branch`,
`github_subdir` and `path_base_for_github_subdir`. Legacy URL keys keep GitHub
routes on all hosts. On legacy-only sites a page override changes editing
destinations while the repository button continues to open the site repository.

Neutral URLs recognize `github.com`, `gitlab.com`, `jihulab.com`, `gitea.com`,
`codeberg.org`, `gitee.com` and `gitcode.com`. A product on the same host and
port can inherit the content platform. Changing hosts resets that endpoint's
platform and route templates. Explicitly disabled actions stay disabled.
An unrecognized host without a platform or matching routes warns once per
host and repository kind and retains the home link.

The built-in routes follow each platform. GitLab escapes the whole branch name, so `release/1.8` becomes `release%2F1.8` in edit and history URLs.

- `github`: `/edit/{branch}/{path}`, `/commits/{branch}/{path}`, `/new/{branch_dir}?filename=change-me.md&value={template}`, `/issues/new?title={title}`, project `/issues/new`, commit `/commit/{hash}`.
- `gitlab`: `/-/edit/{branch}/{path}`, `/-/commits/{branch}/{path}`, `create_child` omitted by default, `/-/issues/new?issue%5Btitle%5D={title}`, project `/-/issues/new`, commit `/-/commit/{hash}`.
- `gitea` / `forgejo`: `/_edit/{branch}/{path}`, `/commits/branch/{branch}/{path}`, `/_new/{branch_dir}` (directory editor without template prefill), `/issues/new?title={title}`, project `/issues/new`, commit `/commit/{hash}`.
- `gitee`: `/edit/{branch}/{path}`, `/commits/{branch}/{path}`, `create_child` omitted, docs and project `/issues/new`, commit `/commit/{hash}`.
- `gitcode`: `/edit/{branch}/{path}`, `/commits/{branch}/{path}`, `create_child` omitted, `/issues/new?title={title}`, project `/issues/new`, commit `/commit/{hash}`.
- `custom`: omits all derived actions unless configured under `params.repo.urls`.

Custom routes under `urls` accept `false` or an HTTP(S) URL template. File
actions require a mapped source path and a branch, issue actions require their
respective repository, and commit links require a known local Git commit.
Templates may use the following placeholders.

| Actions | Placeholders |
| --- | --- |
| `edit`, `history` | `{repo}`, `{branch}`, `{path}`, `{dir}`, `{branch_path}`, `{branch_dir}`, `{title}` |
| `create_child` | The file placeholders plus `{filename}` and `{template}` |
| `create_issue` | `{repo}`, `{title}` |
| `create_project_issue` | `{project_repo}`, `{repo}`, `{title}` |
| `commit` | `{repo}`, `{hash}` |

Only placeholders in the original template are expanded. Path values preserve
directory separators and query values are encoded as whole values. The host is
fixed or supplied by a leading repository placeholder. Base URLs, template
probes and final links pass `content/url.html` as external HTTP(S) links.
Credentials and unsafe paths are rejected. Base URLs must also be free of
queries and fragments.

The navbar and `open_github` keep their existing CSS class and action ID. They
share the resolved URL, icon and label. The default label for a custom forge
comes from `ui_repository`. The star count belongs to the site’s configured GitHub repository.
For a tracked local copy, the last-modified commit and downstream adaptation
history refer to the site's content repository, even if editing targets an
upstream copy. An external source with no verified local provenance displays
the available date and attribution text.

The Palette has empty, text-search, and `>` command modes. Quick links come from navigation.
It keeps no query history and provides no semantic search, personalization, or remote fallback.
Its `browse_history` command opens the separate browsing-history overlay of [keyboard shortcuts](#keyboard-shortcuts).
Queries stay in the browser. No default telemetry is sent.

`OinkSurfaceCoordinator` coordinates the Palette, Appearance, keyboard shortcuts help dialog, browsing history, Draw.io, Expo viewer, drawer, root, language, and version menus.
Each surface controls focus restoration and Escape.
Already closed Appearance menus do not restore focus when the coordinator closes them.
When the Command Palette, Browsing history or Duo View closes, focus returns to where the reader was without opening the hover menu around that element, such as the footer `?` sheet.
In those three surfaces an Escape that cancels an input-method composition stays with the input method, both during the composition and as Safari's trailing keyCode 229 Escape right after `compositionend`; a later Escape closes the surface.
Keyboard navigation ignores text-entry controls (`textarea`, `select`, `contenteditable`, and text-entry `input` types), a focused map canvas, native audio or video player, or the theme's media control row (each keeps its own keys), and modals, while allowing non-text controls such as gallery layout radios and tile-size range sliders; modifiers suppress bindings except `Shift` when it produces `,` `.` `;` `<` `>` `=` or `+`. The desktop nonmodal Appearance panel permits search shortcuts; its mobile modal sheet and other open dialogs, including fixed-position ARIA dialogs, retain keyboard ownership.
Inside the mobile drawer, Escape closes the root switcher first and returns focus to its trigger. A subsequent Escape closes the drawer. Moving focus outside the root switcher dismisses its popover.
The version disclosure opens on hover, focus or tap. Tab and the up/down arrows reach the version links.
Escape dismisses the list even when a touch browser leaves focus on the page body. A second Escape closes the drawer.
The list wraps long labels and scrolls above the bottom bar. In the phone drawer it expands in the flow so the drawer can scroll to its last link.
A press outside a floating list closes it at once, because iOS sends no click for a tap on plain content. The drawer's list closes on the click, so the row under the finger stays in place.

The outline uses one heading model and computed `scroll-padding-top` to derive the cursor and visible-heading range.
Its SVG line and dot share animated values, preventing drift.
Valid URL fragments are decoded. Malformed percent sequences use the literal heading ID.
This applies when indexing links and selecting requested headings near the page end.
No speculative DOM repair pass is allowed. The normal shell runtime always owns this tracking.
`params.ui.scroll_spy` and page `scroll_spy` remain quiet compatibility no-ops throughout 1.x.
They emit no separate runtime and may be removed only in a future breaking release.

### Keyboard shortcuts {#keyboard-shortcuts}

`params.ui.keyboard_nav` (default `true`; site, page, or cascade) adds the stable
`js/chunks/keyboard.js` chunk (`history.js` followed by `keyboard-nav.js`) to
interactive HTML pages. Setting it to `false` ships neither file, so the page binds no
keys, records no browsing history, and restores no reading width. A non-boolean
value—including an explicit `null` page override—warns once (identifying the
invalid value and, for a page override, its path and language) and falls back to
`true` across the keyboard runtime, shortcut hints, and browsing history.

Single-key shortcuts yield to text fields inside open shadow roots, while radio
buttons and range sliders keep the comparison reader's close shortcut; site-owned
bundles that load `keyboard-nav.js` or `command-palette.js` independently share
the same input guards. The shortcut map has thirty bindings in three groups
(Navigation, Actions, View), listed in help order:

| Group | Keys, in help order |
| --- | --- |
| Navigation | `w`/`s` tree move, `a`/`d` collapse/expand, `Enter`/`Space` open the focused tree item, `q`/`e` page, `k`/`j` heading, `x` language, `c` space (role), `r` section, `h` history, `g` home |
| Actions | `/` and `f` search, `\` commands, `u` edit, `n` child page, `i` docs issue, `o` fold all, `p` print, `[` ChatGPT, `]` Claude |
| View | `b` Duo View (translation), `v` Duo View (version), `z` Zen Mode, `m` Markdown source, `t` preset, `y` color mode, `l` index layout, `;` gallery layout, `,`/`.` gallery size (`<`/`>` too), `-`/`=` reading width (`+` too), `'` help |

Readers can disable global character shortcuts in the help dialog or at the
focus stop following the skip link. The latter also serves footerless pages
and pages with only local search. The preference covers the palette's bare
punctuation keys, including `/` and `\` produced with Shift or AltGraph. The exact Ctrl/Cmd+K chord and native focus and activation keys still work.
The browser stores the choice under `td-single-key-shortcuts:` plus the
encoded site base path. With storage unavailable, the switch works for the current page.

Scopes:

- Tree keys need `#td-sidebar-menu` outside Zen Mode. Up/Down/Left/Right act
  only once focus is in the tree, where Left and Right swap in RTL; elsewhere
  the arrows keep native scrolling and `Space` keeps scrolling the page.
  Movement uses real focus without changing Tab order, starting from the
  current page's row. Non-link divider buttons take part. From a child,
  Left/`a` focuses its parent group and a second press collapses it;
  Right/`d` opens a closed group or enters the first visible child of an open
  one. A closed drawer or collapsed desktop sidebar opens on the first press.
- `q`/`e` work on shell pages and follow the visible sidebar links only, never
  group buttons, then the page-end pager, then `rel` links. `k`/`j` and `z`
  work on shell pages and the home page; on the home page `k`/`j` move between
  `[data-td-landing] > section[id]`. Every other key works on every
  interactive page when its target exists and does nothing otherwise.
- `/` and `\` belong to the Command Palette and keep working when
  `keyboard_nav` is `false`. `f` opens the same search instance, or on a
  standalone home page without a palette moves to
  `[data-td-keyboard-search-route]` and resumes search there.
- `u`, `n`, `i`, `p`, `m`, `[` and `]` run `edit_page`,
  `create_child_page`, `create_issue`, `print`, `view_markdown`,
  `open_chatgpt` and `open_claude` through the action registry,
  only while the descriptor is available (`p` falls back to `window.print()`
  when no `print` descriptor is registered). `x` and `c` move to the next
  available, non-active option with a URL of `switch_language` and
  `switch_role`, wrapping at the end; `x` falls back to
  `[data-td-language-route]` and `c` falls back to `[data-td-role-route]` or
  `[data-td-role-menu]`. With no next space, `C` opens commands. With no version comparison, `V` cycles `switch_version`. `g` opens the manifest's `home`
  (`Site.Home.RelPermalink`), falling back to the brand link; on the home page
  it glides to the top.
- `?` and the digits stay unbound. Of earlier bindings, `h` for Zen Mode (now
  `z`), `l` and `y` for languages (now `x`), `g` as tree activation (`Enter`
  and `Space` remain; `g` goes home), `c` for commands (`\` remains; `c` cycles
  roles), `v` for version switching (`v` opens version Duo View), and the home
  page's `n` alias are retired.

The shortcut help is one per-language cached sheet (`.td-shell-keyboard-help`),
rendered directly inside the footer hover menu or, under `footer_style: none`,
inside `<template data-td-keyboard-help-source>` by `scripts.html`.
It holds three `.td-shell-keyboard-help__section` groups
(`td-shell-shortcuts-navigation`, `-actions`, `-view`) inside
`.td-shell-keyboard-help__body`, totaling thirty
`.td-shell-keyboard-help__row[data-td-shortcut]` rows (ten, nine, and eleven). The
row IDs, in order, are `tree-move`, `tree-toggle`, `tree-open`, `page-move`,
`heading-move`, `language`, `role`, `route`, `history`, `home`; `search`,
`commands`, `edit`, `new-page`, `issue`, `expand-all`, `print`, `chatgpt`,
`claude`; `duo`, `duo-version`, `zen`, `markdown`, `style`, `theme`, `layout`, `gallery`,
`image-size`, `page-width`, `help`. `'` or clicking the footer `?` trigger
toggles a modal `<dialog data-td-keyboard-dialog>` cloned from the sheet with
`-dialog` ID suffixes and the **Enable shortcuts** preference checkbox
(`ui_single_key_shortcuts`, enabled by default). Each hover/focus preview and
modal opening evaluates every row against the live page; a row that
cannot run stays in place with `td-is-unavailable` and a visually hidden
"unavailable" note, so the grid keeps its shape. Dimming never lowers opacity:
the label takes the secondary text color and the keycaps lose their fill for a
dashed border, which keeps WCAG AA contrast in every preset, and forced colors
use `GrayText`. Both the hover popover (`min(54rem, 100vw − 4.5rem)`) and the
modal dialog (`min(58rem, 100vw − 1.5rem)`) use auto-fit columns of at least
16.5rem: three side by side on wide screens, wrapping cleanly on narrower
viewports. `'`, Escape, the close button
(`aria-keyshortcuts="Escape '"`) and a backdrop click close the dialog, and
focus returns to the trigger without reopening its hover card. Other shortcuts
stand down while it is open.

The footer `?` trigger declares `aria-keyshortcuts="'"` and
`aria-haspopup="dialog"`. Hover or focus reveals the full three-group cheat
sheet above the footer. Its height follows the space above the trigger as the page scrolls. Both the sheet and dialog refresh availability as the reading column resizes. A click opens the centered modal dialog. With
`keyboard_nav: false` and local search on, the hover popover renders the
compact `.td-shell-keyboard-help--compact` variant keeping only the `/` and
`\` rows and opens no dialog.

Browsing history is local. `history.js` records each HTML page load except the
404 page as `{url, title, time}`: the path and query without the fragment, the
`og:title` or document title, and the visit time. Entries live in
`localStorage` under `td-history:` plus the URL-encoded path of `Site.BaseURL` with its trailing slash. A prefixed unlisted role uses its own directory, such as `td-history:/manual/spec/`. When the default role is unlisted and occupies the root, append `#unlisted` for that role and `#listed` for listed roles. Both start with separate lists and validate URLs against the real base path.
Entries are ordered newest first, including visits restored from the back/forward cache, unique by URL and capped at 100. Entries outside the base path
or malformed ones are dropped, never repaired. The list is never transmitted.
`h` or the palette-only `browse_history` action, available when
`keyboard_nav` is on, opens `#td-shell-history[data-td-history]`, which
reuses the palette surface classes. It omits the current page, filters on
every typed token across title and path, and supports Up/Down, Enter (same
tab), Ctrl/Cmd+Enter or a modified click (new tab), Shift+Delete (remove the
selected entry) and the `[data-td-history-clear]` button (clear all stored visits, including the current page, and disable only when storage is empty). With no rows the listbox stays childless and the empty or
no-match text appears in the sibling `[data-td-history-empty]`. Escape (except
one the input method keeps, as above) or the backdrop closes it and restores focus (falling back to
`#td-main-content` when the opener is no longer rendered). Launching
`browse_history` from the Command Palette closes the palette and restores the
opener's focus first, so history returns to that opener on Escape. It holds
`data-td-shell-lock` while open and registers as `history` with the
coordinator.

`o` folds or unfolds together the visible tree and right-rail groups
(`[data-td-shell-tree-toggle]` in an active `#td-shell-sidebar` or
`[data-td-shell-aside]`, through `OinkSidebar.setExpanded` with source `api`),
every visible `<details>` outside dialogs, hover menus, the site header and
templates, and visible `[data-td-code].is-collapsible` blocks through their
expand button. If any target is folded, all expand; otherwise all collapse, and
the `api` source keeps the current page's active path open. Rail collapse,
collapsed or hidden rails (including Zen Mode), and popover menus are not
targets. One frame of `html[data-td-kbd-instant]` suppresses transitions while
the deepest visible article block at the reading line keeps its viewport
position.

`-` and `=` (or `+`) set a reader width for `.td-shell-layout .td-shell-article`
in 100 px steps from the rendered reading column (using `.td-content` plus
horizontal article padding when Book `reading_width` constrains it), never
below 600 px (or the container when narrower). Reaching the container stores
`none`, which fills it on any screen. A step that reaches or crosses the page's
own width, measured without the override, stops there and removes the stored
value. The value lives in `localStorage` as `td-shell-article-w` (pixels or
`none`); on shell pages with keyboard navigation the prepaint script restores
valid values (`none` or integer pixels `>= 600`) as
`html[data-td-shell-article-w]` with `--td-shell-article-w`. The `@media screen`
rule overrides `page_width` and the Book `.td-content` measure; print ignores
it.

## Search-tail extensions {#search-tail-extensions}

> [!NOTE] Available since OINK 1.1
> This API is included in OINK 1.1.0 and absent from version 1.0.0.

Trusted site JavaScript may call `OinkCommandPalette.registerSearchTail({id, rows, activate})`.
YAML and the action manifest remain data-only. The bundle loads only when local search is enabled.
Registration requires a unique ID matching `[A-Za-z0-9][A-Za-z0-9_-]*` and two functions. Invalid or duplicate registrations throw.
The returned unregister function is idempotent. It cannot remove later registrations that reuse the ID.
Live changes schedule one owned render. Removal cancels the provider's pending action.

`rows(context)` returns descriptors synchronously. Context is a frozen `{query, locale, phase, pageResultCount}` snapshot.
Query is trimmed. Locale is the HTML language tag. Phase is `results`, `empty`, or `error`.
Count includes only local page results after the limit.
Providers run only for settled, nonempty text searches. They never run in empty, command, choice, or loading states.
Rows appear after native results and actions in the localized Actions group, in registration order.
Native empty/error messages and input-triggered index retries remain available.

Each descriptor requires a unique per-provider `id` with the same ID syntax and a nonempty string `title`.
Optional `description`, `icon`, and `disabledReason` values are strings. `available` is boolean and defaults to true.
OINK copies and freezes these fields. Display strings render as text.
Invalid descriptors, duplicate IDs, asynchronous returns, or thrown callbacks discard that provider for the render.
Other providers remain unaffected. Callback counts are not guaranteed.

`activate(row, context)` runs only through ordinary row activation.
It receives the copied descriptor and original context, with an `AbortSignal` and `handoff()` function.
While activation is pending, all other row activations are blocked, including entry into native choice menus.
Synchronous throws and rejected promises clear pending state, keep the Palette open, and announce the localized action-failed message.
Fulfillment values are ignored. Success closes the Palette without taking focus from another surface.
Closing, reopening, changing the rendered query, or unregistering cancels pending work.
Late settlement cannot modify newer sessions.

Before opening another coordinated surface, call `context.handoff()`.
It closes the Palette without returning focus or aborting the activation. The consumer then owns the new surface's focus and error interface.
Later Palette sessions or unregistration can still cancel unfinished work.
Successful completion does not abort handed-off operations. OINK sets no timeout.

`rows()` must remain pure. This trusted-code contract is not a sandbox.
Default queries remain local. No remote provider or telemetry is bundled.
Sites own extension network behavior and provider consent.

Desktop nonmodal Appearance permits search shortcuts; mobile modal Appearance
and every other open dialog retain keyboard ownership. In the mobile drawer,
Escape dismisses the focused root switcher first and returns focus to its toggle;
a second Escape closes the drawer. Focus leaving the switcher dismisses it.
Search opened from the Landing drawer returns focus to the visible menu toggle.
Choosing a visual preset in the Palette keeps it open for the next action.

## Share {#share}

`params.ui.share` defaults to empty. Its 17 targets are `x`, `bluesky`, `mastodon`, `facebook`, `linkedin`, `reddit`, `hackernews`, `telegram`, `whatsapp`, `line`, `pinterest`, `weibo`, `chatgpt`, `claude`, `email`, `qr`, and `copy`. The list determines their display order.
Page lists replace inherited lists. `share: false` disables the share bar for that page.
Unknown entries warn and are removed. Only regular pages display the bar.
Print, Markdown, and RSS omit it.

Sharing services receive the page permalink/title through plain intent links. The `copy` control runs the local `copy_link` action.
Pinterest media uses the shared featured-image resolver.
ChatGPT and Claude receive build-time permalink prompts independently of page-menu assistant actions.
Discord has no public intent target and is deliberately absent.

For `qr`, Hugo encodes the regular HTML page's absolute permalink with `images.QR` at build time.
The PNG is published under `images/qr/` in the role’s output directory. Opening the Command Palette or browsing history closes the QR popover. Its native popover displays the site's own black-on-white PNG. The address beneath it spans the width of the image and wraps at path separators or within long segments. It uses the preset's code font and secondary text color. Once the shared `copy_link` action is ready, the address itself copies the permalink. A subtle accent gradient fades in on hover or focus. On success a check briefly replaces the text in place, and the share bar announces the result. With JavaScript disabled, the address remains selectable and the code can still be scanned.
Keyboard and touch users can toggle the button. Escape or a press outside dismisses the panel.
Browsers without popover support display the figure inline. A relative base URL, a scheme other than HTTP(S), or a permalink beyond QR capacity produces a warning and omits that control.

The bar loads no platform SDK, iframe, script, stylesheet, counter, or campaign parameter.
Each control has an accessible name in the same row of glyphs. A sharing service receives a request only when the reader follows its link.
`share/items.html` resolves targets. `share/bar.html` renders them.

## Annotation {#annotation}

`annotation-items.html` resolves page annotation descriptors. `page-meta-lastmod.html` renders them.
Inline annotation links are underlined so readers can identify them without
relying on color, including muted last-modified and upstream attribution lines.
You may override either partial narrowly. Lines appear in this order:

| Line | Condition |
| --- | --- |
| Last modified | `Lastmod` is set |
| Upstream | front matter `upstream_link` is non-empty |
| Translation | configured authoritative language has a translation and this page has authored text |

`upstream_link` is per-page and can be inherited through cascades. `upstream_link: ""` disables it.
Other facts resolve from site params → `data/upstreams[upstream_source]` → front matter:
`upstream_name`, `upstream_copyright`, `upstream_license`, `upstream_notice`, optional `upstream_ref`, and `upstream_modified`.
A link requires the first four facts.
Invalid or incomplete attribution warns and emits no legal notice. Unsupported URLs are refused.

`upstream_modified` changes the credit verb and links commit history within the existing attribution sentence.
The notice page includes complete license and warranty text.
`params.ui.translation_notice` enables translation notices. The page key `translation_notice` can cascade.
Notices skip generated pages and pages without bodies. Natively authored pages can use `translation_notice: false` to disable them.

## Authors and series {#authors-and-series}

Term badges, author names and the section in the blog byline link to their published HTML page when available. If an edition suppresses that page, its label stays visible as text.

Blog article heads show title, info line, term badges, byline, then series strip. The description starts the body below them.
`article-info.html` always shows the date. With `reading_time` enabled, it also shows word count and minutes.
Front matter `upstream_link` supplies the same per-page fact used by annotation.
It adds a localized original-source link, validated by the shared URL policy.
Term rows contain badge sequences. The taxonomy name appears on the group label, not as a visible prefix.
Inactive badges use pale neutral backgrounds, muted text, and the taxonomy's term glyph.
Linked badges use the current section's accent background, border, and text on hover or focus.
`taxonomy-icon.html` defines taxonomy and term glyph pairs:
`folder-open`/`folder`, `tags`/`tag`, `cubes`/`cube`, `users`/`user-pen`, `book-bookmark`/`book` for series, and generic `shapes`.
`params.ui.taxonomy_icons` overrides a pair with one string for both uses, or a `taxonomy`/`term` map.
Invalid values warn and keep built-ins.
Right-rail clouds show the whole-taxonomy glyph only in their heading; repeating it on chips would add noise beside an already announced taxonomy.
Their chips therefore contain only text and counts.
Standalone taxonomy directory cards show one term glyph.
Bylines show only portraits, names, and one-line profile bios. They have no label or date.
List rows, cards, and term archives share a metadata line: date, localized author-and-section phrase, then word count and minutes.
The same `reading_time` switch controls these last two values.
A wrapping badge line follows, with terms from every taxonomy in alphabetical taxonomy order.
Each badge has its term glyph. Cards omit `authors` because the metadata sentence already names them.

Authors activate only through `taxonomies: {author: authors}`.
Profile term pages define display names, summaries, bodies, and featured-image avatars.
Missing profiles use link titles, initials, and archives.
`authors-resolve.html` keeps front matter order for article heads, list rows, and one RSS `dc:creator` per author.
Legacy `author` stays unchanged when `authors` is absent.
When both exist, `authors` takes precedence without warning. Custom author-taxonomy plurals remain ordinary taxonomies.

Series activate only through `taxonomies: {series: series}`. Term pages own the introductions without adding a parameter, data file, cover model, or runtime.
Pages use `series: [name]` with optional `series_weight`.
`series-pages.html` puts weighted members first, ordered by weight. Unweighted members follow in ascending date order, with `Path` tie-breaks.
The strip and term page share this order. The first named series gets one HTML/print strip.
The panel uses translucency and background blur because an opaque surface would obscure the featured image behind the band in `hero` articles.
On plain articles, the tint resolves to the page background, allowing one treatment to serve both.

The summary covers the full bar and trailing caret, while the series name and taxonomy icon remain a sibling link over a hidden width reservation.
This keeps nested interactive controls out of the summary. Opening adds a thin rule below the bar and displays reading order in an adaptive grid on the same surface, preserving DOM order.

Each member link aligns its ordinal at the end of a fixed square track so titles keep one edge at every list length.
Equal cells stay in one column when narrow and add columns only while titles retain a readable width, allowing desktop panels to use their width without stretching one selected row across the panel.
Hover and current-position states reuse the two backgrounds from sidebar navigation; current members also have filled ordinals and heavier titles, so color is not the only cue.
Print expands the list in one column. Singleton series and non-HTML outputs omit the strip.
Numbering, cross-references, and aggregate outputs remain Book features.

Default article taxonomy chips omit reserved `authors` and `series` because dedicated features already show them.
Explicit `params.taxonomy.page_header` restores either.

## Article hooks {#content-hooks}

**OINK 1.10.0.** The stock Docs and Book single and list templates and the
Blog single template render the header, `.Render "_td-content-after-header"`,
`partial "content/render.html" .`, `partial "hooks/content-end.html" .`,
the child index where applicable, then `page-end.html`. Both extension
points receive the page. Keep the existing view lookup and its default Book
draft banner. The new partial defaults to empty and runs once, even for
an empty body. An override must not render the body again.

Home also runs both hooks when it uses the Docs or Book list template.
Hook content sits inside `.td-content`. It does not request Image Zoom on
its own, but its images can join a sequence if the body loads Zoom. Mark
images or containers with `data-no-zoom` to exclude them.

The new hook is absent from Blog indexes, Swagger, Expo, Print, Markdown,
RSS, search and agent indexes. A site overriding the enclosing template
owns that call. `bin/check-shell.py` checks order, context and isolation.

## Blog indexes and page composition {#blog-indexes-and-page-composition}

Blog section indexes use `params.ui.blog_index`.
`list`, the default, `cards`, and `gallery` show one flat sequence,
newest first, with shared `blog_index_size` pagination and no year headings.
`table` shows date/title/tag rows and always lists the complete section without
pagination, both standalone and when toggled.
Cards use shared lead images, localized date/author/section metadata, tags, and three-line summaries.

Taxonomy pages such as `/tags/` and `/authors/`, and their term pages, share `shell/taxonomy-head.html`.
Taxonomy heads show a whole-taxonomy glyph in a tinted tile, the localized name, and term count.
Term heads show the term title and page count from `ui_taxonomy_pages`, using the locale's CLDR plural form.
If no breadcrumb appears, a label above the title names and links the taxonomy, since enabled breadcrumbs already provide this context.
Generated taxonomy breadcrumbs use the head's localized label, not Hugo's plural title.
Below the head, `shell/taxonomy-cards.html` lays out one-line term cards.
They use the rail cloud's order: most-used first, with alphabetical ties.
`auto-fill` creates equal columns, preventing short taxonomies from stretching two cards across the page.
Each card contains the term glyph, term, and page count. The whole card is linked.
Author cards instead lead with the byline's small portrait, using the same avatar partial.
Cards include no description or newest page because the title and count already identify the term; another line only blurs the grid.
There is no filter-chip row or "All" chip because the section root is already in the sidebar and navbar.
Term pages stay row lists. Author profiles keep their own head.

Taxonomy and term rails start with `shell/taxonomy-switcher.html`.
Each declared taxonomy has one row with its whole-taxonomy glyph, localized name, and term count, linking to its index.
The current taxonomy uses the selected background.
The switcher connects taxonomy pages because cloud chips link to terms and cloud headings only collapse.
Sites with one taxonomy show no switcher. The switcher and clouds share the `toc_taxonomies` switch.
Taxonomy pages scope clouds to the whole site (`taxonomy-root.html` returns no root for this page kind) and omit their own cloud because its terms already appear in the cards.
Term pages keep section scope and all clouds.

`params.ui.blog_index_toggle` renders all four forms — `list`, `cards`, and `gallery` for the current paginator slice, plus `table` as a complete unpaginated archive — and lets readers cycle between them: `list`, `cards`, `table`, then `gallery`.
The fourth form is included in OINK 1.4.0.
The configured form controls initial display. Hidden forms load no images.
Stored reader preferences apply only to indexes that publish all four forms.
Sections without toggles publish one form and always show it.
Front matter or cascades override site mode per section.
Tables remain complete, unpaginated archives whether or not the switch is enabled.

### Blog gallery {#blog-gallery}

`blog_index: gallery` presents each post as a linked cover. It uses the shared
featured-image resolver, the same date order and `blog_index_size` paginator as
rows and cards, and preserves `manual_link`. It does not change the content
type to Expo. Clicking a cover navigates to the article; no image viewer opens.

`params.ui.blog_gallery` accepts `mode` (`wall`, `cards`, or `seamless`, default
`wall`) and `size` (integer CSS pixels, 160–360, default 240). A page or cascade
`blog_gallery` block replaces the site block. Missing or invalid fields use
their built-in defaults; invalid values warn. The gallery toolbar changes
mode and size independently of Expo albums, using `td-blog-gallery-mode` and
`td-blog-gallery-size` storage keys. The outer view retains `td-blog-index`.

Wall uses Expo's justified row geometry with 6px gaps; Seamless removes the
gaps. Cards uses columns filled from the shortest column. Covers keep their
proportions within bounded tile ratios and are contained rather than cropped.
Below 500px of gallery width, Wall and Seamless bound tile ratios more tightly
to keep the caption columns readable, including for very tall images.
Processable covers larger than 960px receive a preview within a 960 × 960 box;
GIF previews are still images. No build-time remote fetch is introduced.

Wall and Seamless reveal titles and descriptions on hover or keyboard focus.
Without hover, captions remain below images, and row spacing includes their
height. Cards always shows captions. Covers without images retain a linked,
named placeholder; failed images receive the same fallback after enhancement.
The title and optional summary name the link. The cover is decorative. Hidden forms use lazy
images. Reappearing forms, resized sidebars, fonts, and late image dimensions
trigger layout without overlapping items. Without JavaScript, a responsive
grid keeps links and captions visible and hides the inactive controls.

`params.logo` always supplies the brand mark. `params.wordmark`, or the site title, supplies text hidden at compact widths.
Docs, Book, Blog, and Swagger share one shell model.
Page-end order is Share, Feedback, Annotation, Pager, Comments.
Docs/Book pagers follow sidebar preorder. Blog pagers use weight, then reverse date.
Each link announces its direction and the visible `linkTitle` of the destination.
`pager: false` disables the pager. Static outputs omit pager controls.

Every rendered footer has an icon-only utility dock at the end of its bottom line.
The dock orders its controls Space, language, version, appearance, then keyboard help. Menus open upward.
Hovering or focusing the keyboard-help trigger shows the full three-group shortcut sheet; clicking it when `keyboard_nav` is enabled opens the three-group shortcut dialog described in [keyboard shortcuts](#keyboard-shortcuts).
The version control never shows the current branch or release label.
The fat footer's collapse chevron follows the dock.
Below `lg`, copyright, center content, and dock become three centered full-width rows, with the dock last. The Space, language and version menus open above the center of that row.
These global controls do not appear in sidebar footers.
`footer_style: none` removes the whole bottom line.

There is no archive shell, arbitrary-depth flyout, second navigation authority, query upload, or browser compatibility shim for removed configuration.
Feedback sends only `docs_feedback` through an existing `gtag` and stores the selection locally.
It does not replace Giscus.

An explicit `params.ui.quick_links: []` disables quick links instead of restoring
the defaults. Invalid `sidebar_root_link_self` values warn and keep the documented
`true` fallback. Taxonomy and term pages use the shared `page_width` validator.

## Top notices and language suggestions {#language-suggestion}

In v1.9.0, language suggestions and version notices render inside the page.
The boolean `params.ui.language_suggest` defaults to `true`. A page can opt
out but cannot turn a disabled site setting back on.

**OINK 1.9.1.** The [new notice settings](/docs/customize/config/#notices)
apply to the following layout and behavior.

All three top-of-site notices — announcements (`params.ui.announcement`), language suggestions (`params.ui.language_suggest`), and version banners (`params.ui.version_banner`) — share one unified top utility ribbon slot (`layouts/_partials/ribbons.html`, `.td-ribbons` / `.td-ribbon`, styled in `assets/css/td/ribbons.css`) rendered immediately after `skip-link.html` and before the navbar in every interactive HTML `baseof*.html` layout. The slot orders ribbons strictly `announcement → language-suggest → version-banner`, omits the wrapper when all three are empty, inherits each preset's semantic surface/hairline/accent tokens across all six presets in light and dark modes, pads past the fixed desktop sidebar (`>= 768px`, collapsing cleanly with `data-td-shell-sidebar='collapsed'`), shifts Hero navbars cleanly below the ribbon without overlap, and hides in Zen mode and Duo View panes.

`params.ui.language_suggest` defaults to `false` and accepts `false`, `home` (only the home page renders the suggestion ribbon, while interior multilingual pages still load `language-preference.js` so navbar language choices record reader preference for `/`), or `true` (every translated HTML page). The language menu supplies the candidates in the current role and version. Home fallbacks, later blog index pages, frames and comparison panes are excluded. A readable `noindex` translation qualifies. A page or cascade can override the site setting in either direction with `language_suggest: true | false`.

The ribbon uses the target page’s language and writing direction. Its single
sentence links the language name once. The link and language menu share the
trimmed `languages.<lang>.label`, falling back to the language key for a
missing or blank label. The translation controls word order, spacing and
punctuation. Long translations can wrap.

The [two plain-text translations](/docs/customize/i18n/#suggestion-copy)
each take one `{{ .Language }}` placeholder. A missing or repeated placeholder
warns for that key and locale. Each key has its own fallback.

- `language_suggest_message` positions the link. An invalid message leaves
  only the link. The surrounding text is hidden from assistive technology
  so the reading action is announced once.
- `language_suggest_action` supplies the link’s accessible name. An invalid
  action omits `aria-label`, leaving the visible language name as the link name.

`language_suggest_label` names the ribbon. `language_suggest_close` names its
close button. Keyboard dismissal returns focus to `#td-main-content`.

`params.ui.announcement` also defaults to `false` and accepts an inline Markdown string or a map `{ id, text, dismissible, tone: neutral|accent|warning, icon }` (localizable under `languages.<lang>.params.ui.announcement` and overridable per page/cascade as `announcement`). Diagnostics identify the site setting or effective page and key. An invalid cascade can warn for several child pages. Blank map text omits the announcement, an invalid tone uses `neutral`, and an invalid icon is dropped. Dismissible announcements carry `data-td-announcement="<id>"`, unhide `[data-td-announcement-close]` via an inline pre-header script (`assets/js/announcement.js`), persist dismissal in `localStorage` under `td-announcement:<id>`, and localize ARIA labels via `ui_announcement_label` and `ui_announcement_close`. Announcements never appear in Print, Markdown, LLMS or RSS outputs.

Inline code in an announcement may contain angle brackets, as in `List<T>` or `curl <url>`. Raw HTML outside code, shortcode delimiters and line breaks still trigger the literal fallback. On the Landing homepage the first section starts at the top of the document, including any visible ribbons. **J** advances directly to the second section and **K** returns from there to the very top. Later sections keep their normal anchor offsets.

All three ribbons use system fonts and reserve icon space. Coarse-pointer close targets occupy at least 44 × 44 CSS pixels within their own row. The desktop outline and both rail restore controls track the visible stack. An open mobile Landing menu follows the header when a reader dismisses a ribbon in another tab.

The explicit choice precedes the ordered browser languages. For each preference try the exact normalized target tag, then the same primary language and likely script. A tie favors the current page, then the first peer in site order. Only after all such matches fail may the earliest matching primary language win across scripts. Browsers without likely-script support still try exact tags first. Matching the current page or a dismissed target ends the decision silently.

## Translation comparison {#translation-comparison}

A target from a site override that omits `version` describes a translation of the current version. The button, shortcuts, palette and right pane share that default. Replacing a focused right pane returns focus to the reader.

`params.ui.compare: true` adds an icon-only **Open duo view** entry, whose glyph
differs from every shell control's, beside
the page actions and localized **Duo View** (`compare_translations`) and
**Compare versions** (`compare_versions`) actions in the Command Palette on Docs,
Book, and blog pages that have an actual published HTML counterpart in another
language or native version within the same role on the same origin. Counterpart
discovery computes the transitive closure of `.Rotate "version"` and
`.AllTranslations` inside the current role, deduplicated by `(version, language)`.
The reader title, its Sync Scroll switch, close
icon and sync notes use the same catalog. The entry exposes its label as its
tooltip and accessible name (`B` when same-version translations exist, else `V`
when cross-version counterparts exist). When keyboard navigation is enabled, `B`
opens translation comparison and `V` opens version comparison; inside an open
reader, pressing `Escape` or the active axis's key closes it, while pressing the
other axis's key (when only one axis differs and the other has counterparts)
retargets the comparison pane in place. When counterparts span multiple versions
or languages, the target pane heading renders linked language and version menus
in `language → version` order; single-option axes stay unmounted. Pressing or tapping the article in either pane dismisses both pickers. Last chosen
`language` and `version` preferences are stored independently under
`td-compare-reader`.
The entry and Close declare `aria-keyshortcuts`, and the shortcut help dims the
`duo` and `duo-version` rows independently when their axis has no target. The default is `false`. This is one
site setting; there is no page-pair data, new layout, or output format. A
language that sets it to `false` offers no entry and is never a target.
Navigation's language-home fallback is never a comparison target, nor is a
translation whose build policy writes no HTML (`build.render: link` or `never`,
including cascaded policy). Blog archive pages after the first offer no entry,
palette action or shortcut, because they have no counterpart.

The reader fills the viewport with two ordinary pages. The current page is fixed
on the reading-start side, so a right-to-left host mirrors the pane order. The
language menu follows the site's language order. The open trigger meets its
list at the pane divider. Both panes and controls follow the host preset and
color mode. A check identifies the current choice even in forced colors.
Each listbox takes its prompt from the host catalog and marks each language
name with its own language tag and direction. Arrow keys, Home and End move
focus. Typing a name prefix or language tag finds a choice. Enter selects it,
Escape returns focus to the trigger, and Tab continues to the next control.
Only the selected sibling is loaded, and replacing it
preserves the synchronization preference. Each pane keeps its language,
direction, footnotes and content components. In a pane, an Escape that cancels
an input-method composition stays with the input method under the rule in
[Local search engine](#search-engine). The next Escape can close the reader.

Below 900 CSS pixels, one toolbar row and one switcher row show one retained pane
at a time. The title truncates while Sync Scroll and Close stay at the end. The
switcher row holds both pane tabs, followed by icon-only language and version
controls for dimensions with multiple choices. The tabs carry the pane headings.
Short viewports tighten both rows. At
320 × 256 CSS pixels (400% zoom) at least 160 pixels of text remain. Forced-colors
mode marks the selected pane with a border. Crossing the breakpoint moves the
menus while preserving keyboard focus, the open menu and the selected pane.

Shared visible heading IDs determine linked scrolling, using interpolation
between matched headings. Unmatched headings are skipped. **Sync Scroll** is a
labelled switch (`role="switch"`): while panes load it keeps the reader's
preference and is disabled, and it reads off when sync is unavailable or a pane
fails. A partial match anchors the estimate between matching headings; with no
common headings the reader falls back to a bounded beginning-to-end
document-progress estimate. In either case an orange exclamation mark beside the
switch, without a badge, names the case in a note shown on hover, keyboard focus
or tap; Escape dismisses a visible note before it closes the reader. Matching and
usable geometry are separate facts: a matched heading that cannot scroll to the
reading line adds no anchor without counting as a mismatch, so it never raises
the partial-match note. When no shared heading can anchor the map at all, the
note says that sync follows overall reading progress.
Duplicate or reordered matches are ambiguous, so the switch is disabled and the
note explains why; the two panes remain independently readable. While the owner scrolls continuously
(trackpad, momentum, a held key), the follower tracks it instantly on every
frame; a single discrete jump eases when motion is allowed. Reduced motion and
bookmark restoration always position instantly.
In 1.9.0, a pane with an open Mermaid or local
PlantUML viewer keeps its position while the other pane scrolls. Closing the
viewer with Escape or the close button leaves both passages in place. The
next scroll in either pane resumes synchronization.
Turning off **Sync Scroll** restores independent scrolling; synchronized
scrolling aligns sections by heading anchors rather than locking individual
paragraph rows. Opening resumes the current passage after reflow. Focus starts
on the dialog title so the view is announced; until the reader Tabs into a pane,
PageUp, PageDown, Space, the arrow keys, Home and End pressed there scroll the
reading pane (the visible one below 900 pixels) and sync follows. A late image
or font load preserves the first keystroke when the reading position already matches its bookmark. Closing,
Escape, `B` or Back restores host scroll and returns focus to the element that
had it when the reader opened, such as the reading link where `B` was pressed,
falling back to the entry when that element is gone or hidden. Only an open
language menu or a visible sync note consumes Escape before the reader does. A reload, or a back/forward
restore, onto the reader's history entry reopens the reader without adding a
record, so one Back closes it and Forward can reopen it. That restore brings back
the selected target, Sync Scroll, the visible pane and both reading positions,
which the reader keeps on its own history entry once scrolling settles. The last
explicitly chosen target language and Sync setting are also remembered in this
browser for later openings; without storage the first target and Sync on apply. Back also cancels a
reload restore whose reader script is still loading. A pane-local modal consumes
Escape before the outer reader does. Fragment
links stay in the pane without adding history and, like a native fragment
jump, reveal the hidden tab panels that contain their target; another document exits
comparison; external links open outside it. A localized loading note covers a
pane until its article is readable. The iframe's initial `about:blank` load is
ignored while the target request is pending; a document still blank at the
15-second timeout is treated as failed. A page that cannot be loaded shows a
localized Retry button and a direct link; choosing the same language again also
retries it.

The [accepted decision](/docs/design/decisions/document-comparison/) records the
rationale and boundaries. `bin/check-compare.py`, the theme's scroll geometry
tests, and the site's `test:compare` browser suite own verification. The
dedicated eight-language fixture is synthetic evidence, not a downstream
adoption claim.

## Verification {#verification}

`bin/check-navigation-contract.py`, `bin/check-shell.py`, JS tests, output goldens, and consumer browser tests verify these contracts.
They cover navigation, language/subpath links, blog variants, page-end order, keyboard behavior, accessibility, and responsive layout.

## Appearance control {#appearance-control}

The navbar and footer dock share one click/keyboard disclosure, and the Landing
mobile drawer provides a labeled Appearance row. The panel offers native
Style radios when `preset_menu` allows a choice and native Light/Dark/System
radios when `dark_mode.show_menu` is enabled; an invalid `dark_mode.enable`
warns and inherits the validated `show_menu` value. Selection is immediate and keeps
the panel open. Enter, Space, or ArrowDown opens it; arrow keys select within
a group; Tab moves between groups; Escape closes and returns focus. Whenever
the panel offers Color, the trigger shows the reader's choice there: a sun for
Light, a moon for Dark and a half-filled circle for System, which stays while
the system flips between modes. The head script sets `data-td-color-mode` on
the root before paint, so the right icon shows without a flash. A panel that
offers only Style shows a palette.

The English group labels are Style and Color. With keyboard navigation
on, each label names its key: Style (T) and Color (Y). The hint is
hidden from assistive technology, which reads `aria-keyshortcuts` on the
group instead. It disappears when the reader turns single-key shortcuts off
and on devices without hover. Style options are independent buttons with a
colored page, layers, GitHub, pen-nib, newspaper or terminal icon and the
preset name, in two rows: Paper, Slate and GitHub over Ink, News and Terminal. Three, five or six presets take three columns and the panel
widens to 24rem; two or four keep two columns. The three color modes are
buttons of the same shape and gap, so six styles stand in the columns of the
three modes. There are no Aa previews or experiment badges.
The site default is identified in its tooltip and accessible name; selecting
it clears the saved preset. A tinted background and border show selection,
and keyboard focus has a separate outline.

Desktop uses a non-modal dialog anchored to the trigger; outside press or
focus leaving closes it. Below 768 px and inside the Landing drawer,
`showModal()` opens a bottom sheet in the browser top layer with a close
button and 44 px option targets. Closing the sheet preserves the underlying
drawer. The surface coordinator closes unrelated popovers before opening.
The `t` shortcut runs `switch_preset` with the next offered preset in order (Paper, Slate, GitHub, Ink, News, Terminal) and wraps after the last; it does nothing when the site offers no preset choice. The `y` shortcut cycles color mode through `light`, `dark`, and `auto` (system) via `switch_theme`. `switch_preset` is also the command-palette choice.

> [!NOTE] Fixed in OINK 1.3.0
> A queued close event from an earlier appearance dialog must not clear the
> expanded state of a newly reopened dialog.

The GitHub, Ink, News and Terminal experimental presets require explicit
configuration; `preset_menu: true` continues to offer Paper/Slate plus the site
default. All four reuse the same state, keyboard, command-palette and
bottom-sheet mechanisms. Terminal compacts desktop
navigation rows, while prose and mobile touch targets retain their sizes.

## Expo albums {#expo-albums}

The new `type: expo` reuses this shell and adds image-album presentation.
The [Expo contract](/docs/design/expo/) owns its content model, controls, and outputs.

## Local component surfaces {#component-surfaces}

OINK 1.4.0 aligns search/command rows, sidebar corners, and Appearance controls with the component geometry. Selected and hovered rows remain distinct, keyboard focus remains immediate, and preference storage, navigation, and palette selection are unchanged. No moving-highlight runtime is added.

## Archived-version banner {#archived-banner}

> [!NOTE] Styled in OINK 1.7.0
> The archived-version banner predates 1.7.0. OINK v1.7.0 styles it, and warns
> and omits it when `params.version` is missing.

In OINK 1.9.0's native version matrix, the shell uses the site's version name. The navbar, footer and palette share page-level version targets and append independently hosted archives. A missing counterpart links to that version's home, marked `data-td-version-home`. Language menus list every language in the current version, including languages with a separately authored home. A peer that publishes only machine output or uses `build.render: link` takes the same home fallback when the home publishes HTML. The picker omits a destination with neither an HTML peer nor an HTML home. Hreflang and source-language notices link only to published HTML peers. Long language and version lists scroll within their navbar and footer menus. The version menu defaults to the localized label and accepts a site override through `params.version_menu`. Each version and language publishes its own search data. The default version keeps the existing filenames.

In v1.9.0, `version-banner.html` automatically renders a `.td-page-notice`
on native non-default editions and pages marked `version_status: archived`.

**OINK 1.9.1.** `params.ui.version_banner` controls version ribbons explicitly and defaults to `false`. Allowed values are `false` (off), `archived` (only pages carrying `version_status: archived`), and `all` or `true` (both archived pages and unarchived non-default native editions); a page or cascade can override with `version_banner: false | archived | all | true`. A cascaded `version_status: archived` identifies the current page as an archived copy. A retired section in the default edition shows this notice without a link when `version_banner` is `archived` or `all`. On older editions, both the archive notice and the ordinary version notice link to the default edition’s matching HTML page or its HTML home in that language when available. The archive notice links the translated “latest version” followed by the version name, for example “latest version (v1.9)”. The ordinary notice links the version name. If neither destination exists, the archive notice keeps its warning and an ordinary version notice prints the latest version name as text. Non-default native editions consolidate `<link rel="canonical">` to the role’s default-version HTML counterpart when indexable on the same origin (or the newest intermediate edition with an eligible counterpart when the default one is missing or ineligible, keeping its own URL if none qualifies) and omit non-self-canonical pages from `sitemap.xml` and `hreflang`; cascading `noindex: true` excludes a retired edition completely with `noindex, follow` and self-canonical URLs. For page links to an external archive, OINK appends the role, language and page path to the archive URL, stripping the local deployment and edition directories. A successful `params.version_home` redirect on an older HTML home emits `noindex, nofollow`. Independently built sites retain the following standalone banner contract.

Standalone archives enable the notice with the boolean `params.archived_version: true` and supply a version name in `params.version`. An invalid value such as the string `"false"` warns and disables the notice. A missing version name also warns and omits it. A page or cascade can suppress the legacy notice with `version_banner: false`. Native versions use the `params.ui.version_banner` policy. In `.td-ribbons`, `version-banner.html` renders a named `aside.td-ribbon--version` landmark. The decorative archive or branch icon precedes a `p[role="note"]` containing the localized version text and any link.

`ribbons.css` styles `.td-ribbon--version` with the active preset's neutral/copper surface and hairline (`var(--td-callout-tint, 6%)` — 0% tint on GitHub), forced-color system colors, and an ink-only border line on browser print. The dedicated Print output omits version ribbons; its own printable-section notice continues to use `.td-page-notice` in `alerts.css`.

### Audience spaces (roles) {#roles}

In a project that declares native Hugo `roles`, each role is an autonomous
audience space (`content/role-index.html`). Non-default role sites that own no
published `.File` page (`Site.Home == $site.Home`) are empty sites; they drop
out of language and version menus, `hreflang`, and local search, emit
`noindex, nofollow` and an empty `<urlset>` in `sitemap.xml`, and redirect their
HTML homes (including bare `/<role>/` directories when
`defaultContentLanguageInSubdir` is enabled) to the role's entry page before
`version_home` runs. Every role derives its own versions, languages, default
version, default language, and entry pages by filtering Hugo’s configured axis order to its non-empty sites. A published file with `build.list: never` still counts.
Language and native version choices are independent. A role with one published
slot offers neither choice. A mount can specify just the role for an unqualified
manuscript to inherit the project defaults. On a single host Hugo omits a language or version
URL prefix only for the corresponding project default with its subdirectory
option off.

`params.ui.role_menu` overrides the localized `ui_role` menu name, and
`params.ui.roles.<role>` configures `label` (string), `icon` (one Font Awesome
class pair), `listed` (boolean, default `true`), and `index` (boolean, default
`true`; `false` adds `noindex, nofollow` and empties `sitemap.xml` for every
site of the role). Invalid values warn once and fall back safely. Across the
navbar, compact subnav, mobile drawer, footer dock (`iconOnly`), and Command
Palette Preferences (`switch_role`), controls follow `role → language → version`
order. Public role switchers list only non-empty roles with `listed: true` (plus
the current role when viewing an unlisted role). The navbar and footer use a compass button with the current space in its
accessible name. Hover, focus or tap opens the choices. Entries use each role's
configured icon and mark the current space. Non-default roles retain the
compass in the phone bar, using a static icon when no other role is listed. Peer resolution (`content/role-targets.html`) checks
exact `(R, V, L)` peers via `.Rotate "role"`, then the matching content or translation path in the current language,
the role default language, and remaining languages in Hugo order. Each language
tries the current edition, the role default edition, then remaining editions.
Cross-origin choices use absolute URLs. Home fallbacks are `(R, V, L)` home,
`R.entryByLanguage[L]`, and `R.entry` (home fallbacks carry `data-td-role-home`).
Menu entries (`params.roles`), Command Palette commands, page context links, and
`params.versions` entries accept a `roles` allowlist evaluated before URL
resolution. An explicit invalid allowlist skips the item. `params.versions` entries without `roles` default to `versioned`
roles in native multi-version builds and `listed` roles in single-version builds,
trimming orphaned `"---"` dividers.

## v1.5.1 review corrections {#unreleased-review-corrections}

These corrections shipped in v1.5.1 and are part of the current consumer contract.

- Invalid `manual_link_relref` values warn and use the page permalink. Sidebar,
  section index, and navigation JSON share resolution, including deployment
  subpaths. Missing references must not stop an ordinary build.
- Navigation JSON IDs and section-index lookup keys remove the deployment prefix
  before the language prefix. Explicit section order and cross-language identity
  remain stable with or without a directory for the default language. Published
  links retain both prefixes.
- Version menus and commands share URL resolution. Page links remove the current
  deployment prefix before joining the target version URL, retaining the language
  path without duplicating the old version directory.
- Blog indexes own their pagination: localized navigation contains ordinary
  links with `aria-current`, and head `prev`/`next` point to list pages. The
  article-sequence pager is omitted on blog lists. Archive pagination and its
  head links apply only to HTML. Print emits one complete section aggregate,
  without repeating it for each HTML archive page.
- All navbar-only pages, including immersive blog articles, expose the mobile
  site drawer. Language, version, and repository links remain reachable there.
  Closed sidebar drawers cast no shadow into the viewport.
- The `groups` icon policy includes the navigation root, top-level entries, and
  entries with children in both tree walkers. Deeper leaves omit icons.
- A rail with no TOC, taxonomy output, or backlinks renders no empty panel or
  controls. Taxonomy-only rails retain collapse/expand controls labelled as
  sidebar actions, rather than TOC actions. Book TOCs suppress the browser's
  list counter alongside authored numbering.
- Escape dismisses language, version, and utility hover menus and returns focus
  to the trigger without reopening the menu. Copy, feedback, comparison loading,
  and Expo boundary controls preserve the focused element.
