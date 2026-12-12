---
title: Landing contract
linkTitle: Landing pages
description: The maintainer contract for landing data, the built-in section registry, language resolution, runtime, accessibility, and outputs.
weight: 40
icon: fa-solid fa-panorama
search_keywords: [OINK landing contract, landing sections, homepage data, progressive enhancement, landing outputs]
contract_status: v1.9.0
---

> [!NOTE] OINK 1.9.0
> This contract applies to [OINK 1.9.0](/release/1.9.0/).

The [architecture](/docs/design/architecture/) and [component](/docs/design/components/) contracts define shared rules.
The [migration contract](/docs/design/migration/) defines migration rules.

## Shell and data {#shell-and-data}

Any regular page may use `layout: landing`. It renders the navbar, a full-width content area, and footer without docs sidebars or TOC rails.
The homepage can still use `data/home/<lang>.yaml` with the same renderer.

Non-home pages resolve `sections` in this order: inline front matter, `data/landing/<key>/<lang>.yaml`, exact-language entries in `data/landing/<key>.yaml`, then English or unsuffixed local data.
Landing never fetches mutable facts. Commit or generate stars, prices, screenshots, and avatars before Hugo runs.

Landing layout lookup is case-insensitive for the compact site drawer and local search. `params.ui.landing_search` applies to non-home Landing pages, including those of type `docs`, and defaults to true. It enables the existing local Palette only when `offline_search` is enabled.
`params.ui.github_stars` and `params.ui.alt_site` are optional local interface facts.

## Section registry {#section-registry}

The registry has exactly 22 built-ins:

- `hero`, `metrics`, `capabilities`, `principles`, `cards`, `logo-wall`,
  `gallery`, `testimonials`, `contributors`, `faq`, `markdown`, `cta`;
- `pricing`, `pricing-compare`, `command-box`, `steps`, `timeline`,
  `code-plate`, `preview`, `case-study`, `download`, `bar-chart`.

An entry is a type string or a map with `type`, `key`, `id`, `enabled`, inline `data`, or an explicit local `partial`.
Authors provide unique IDs. OINK converts them to anchor-safe values.
Unknown types warn and use safe fallbacks. They never disappear silently.
`landing/` partials define built-ins. Removed `home/` partial names are not an API.

`preview` displays Markdown `source` beside its `RenderString` output using site hooks.
The content registers the same runtimes as docs content.
The source pane uses Chroma and a `file` name, defaulting to `page.md`.
Markdown output uses a four-backtick `markdown` fence. RSS omits it. Pane labels use theme i18n.

`hero.align` accepts `start` or `center`. Center alignment supports only text.
Combining center alignment with an image warns, falls back to `start`, and preserves the image.
When the first enabled section is a built-in Hero with local artwork, HTML preloads its visible image. A single image uses a link. For distinct light and dark images, the head script uses the resolved color mode, including a stored choice. The hint follows `media.hide_below` and the deployment path. Print, external artwork and custom section renderers omit it.

In v1.9.0 a linked `cards` item ends with a separate action link. The
[unreleased card layout](/docs/customize/home/#landing-cards) pairs the
optional media badge with the `h3` and places `meta` below the title, then
`desc` (or `text`) below the header. A valid `url` or `href` stretches the
heading link over the card. If the title is missing or already contains a
link, a separate link with a visually hidden label avoids nested anchors.
Inline links in the description stay independently clickable. Cards without
a destination have no hover lift. This layout omits the `link_label` row.

The development build omits blank card headings. Separate card links and
icon-only actions take their accessible name from the first nonempty title,
name, label, question, description or text, then from the destination URL.

`download` uses the shortcode's `data/download/<key>.yaml` schema.
It adds no second channel, version, publication, or interpolation model.
HTML lists each channel under its own heading, with its download links or
unpublished status. Once `landing.js` loads, each product with an available
channel gets its own tablist. Tab reaches the selected channel. Left/Right
follow the list's writing direction, and Home/End select the first/last
available channel. Switching emits `td:tab-shown` from the visible panel and
the event bubbles. A product with no available channels keeps its static headings and status.

## Language, runtime, and accessibility {#language-runtime-and-accessibility}

Narrative files may be language-specific.
Shared fact fields resolve `<field>_<exact language>`, with `-` converted to `_`, then `<field>_<primary language>`, then the unsuffixed field.
camelCase aliases are not accepted.
Narrative fields use site hooks to render inline or block Markdown. Values reused as accessible names become plain text.
Section text is site data. Only theme controls use OINK i18n.

Each built-in Markdown render has a stable section, item, and field scope.
Repeated bodies and marquee copies therefore get distinct generated code IDs,
including their copy controls, titles, viewports, and line links. The scope does
not depend on render order or output order. Explicit code IDs remain unchanged;
repeating one in the assembled Landing output warns and keeps the page available.
Custom partials that reuse the Markdown helpers should pass a distinct stable
`scope` for each rendered position.

Block Markdown bodies use the shared `.td-content` component scope and register
the runtimes their rendered content needs. Code folding, tables, images, and
other content primitives retain their normal styles inside a Landing section.
This scope belongs to the body, not the surrounding marketing headings or grid.

Interactive HTML sets `hasLanding`, which conditionally adds only `landing.js`.
The runtime uses `OinkSurfaceCoordinator` for reveal, count-up, copy, compact-menu, and theme-image enhancements.
Server output stays complete without JavaScript or if the Landing script fails to load.
Reveal candidates are initially visible; only an installed observer may mark one as pending entrance animation.
The server renders metrics with configured number formatting, prefixes, and suffixes, and the count-up's final frame uses the same display.

In interactive HTML, readers can tab to a `capabilities` or `code-plate` code
panel and use the arrow keys to scroll long lines. In the static Print output
both panels show the source as plain text and stay out of the tab order.

A `capabilities` visual with `type: code` accepts either `lines` (for per-line
prompt or status prefixes) or a nonblank `code` string highlighted by Hugo at
build time, with optional `lang` defaulting to `text`; a non-string `lang`
warns and falls back to plain text. Both the full `main` stylesheet and the
`chrome` plus `landing` pair include the dark Chroma syntax palette. Missing or
conflicting inputs, or a blank or non-string `code` value, warn and omit the
visual while keeping the item's title, text, and links.

Marquee duplication uses only CSS. The duplicate is `aria-hidden` and `inert`.
A localized checkbox preserves pause state without JS.
Reduced motion disables animation. Forced colors preserve controls. Theme images follow the shared theme event.
The navbar mega panel and `columns` menu parameter are retired.
Menus with `columns` warn and keep one column.
Compact menus use real links and buttons, trap no focus, and do not duplicate the desktop tree.

## Outputs and compatibility {#outputs-and-compatibility}

| Output | Contract |
| --- | --- |
| HTML | Full static sections plus progressive enhancement |
| Print | Static grids and content; controls removed |
| Markdown | Headings, prose, lists, tables, and code without theme classes |
| Section `LLMSFULL` | Includes each Landing page’s Markdown body, including its configured sections |
| RSS | Valid RSS document when configured; Landing sections omitted |

Non-HTML outputs set no Landing flag and load no Landing runtime.
An enabled RSS output uses the shared feed renderer and matches the feed URL
advertised in the HTML head. Section and home feeds keep ordinary child-page
summaries; an explicitly enabled regular-page feed may have an empty channel.
Omitting Landing sections never means emitting an empty file or advertising a
missing feed.
Root-relative links and assets honor deployment subpaths. Normal builds download no images.

Removed 0.4 forms belong to the migration toolkit, not parallel Landing implementations.
OINK adds no pricing-period toggle, remote-fact API, hotspot editor, visual builder, or second registry.
Existing homepage data and explicit custom section partials remain valid.

## Visual presets {#visual-presets}

Paper removes the hero grid and glow, uses warm shadows, Plex Sans display
headings, and a link-colored primary action. Slate retains its technical grid,
glow, Chakra Petch headings, and original primary-action colors. Shared section
geometry and density remain unchanged. The mobile drawer includes the shared
Appearance sheet; see the [shell contract](/docs/design/shell/#appearance-control).

The explicit experiments also remove the grid and glow; Ink, News and Terminal
drop the shadows too. Ink writes the hero and section titles in Palatino and
Kai at text weight with a faint ink bleed, over square cards and a vermilion
primary action (gold in dark Ink). News sets the hero in its Times headline
face over square cards with a link-blue primary action. GitHub keeps 6 px
corners, light shadows, a semibold hero title and GitHub's green primary
button. Terminal uses mono headings, 2 px corners and an amber primary action
with a static cursor-shaped decoration. None adds animation or changes section
columns.

A `capabilities` item with `visual.type: components` may attach `preset` to its
tiles. When interactive HTML offers that preset through `params.ui.preset_menu`,
the tile renders a `button[data-td-preset-select]` inside `role="group"`, stays
synchronized with `appearance.js` via `aria-pressed`, and anchors its viewport
position on click. Print output and unoffered presets use static `span` tiles.
Landing and home Markdown list each preset tile's title and optional detail
under its capability. An unknown preset name produces one warning per build.

## Local action refinement {#action-refinement}

In OINK 1.4.0, button press feedback moves only the background; labels and hit
targets stay fixed. Command-box copy labels reserve space for both idle and
localized success text. The existing clipboard promise still controls success,
and the copy action, live status, data model, and static-output boundary are
unchanged.

## v1.5.1 review corrections {#unreleased-review-corrections}

These corrections shipped in v1.5.1.

HTML and text outputs share validation of record arrays for items, actions,
and pricing tiers. Malformed records warn and are skipped. Missing optional
pricing features and invalid comparison cells do not stop Markdown builds.

Landing links use the shared content URL policy before language and deployment
prefixes are applied. Fragment-only and query-only links remain on the current
page. Unsupported schemes warn and lose their link target. HTML and Markdown
follow the same link semantics.

Only the first marquee row is exposed to assistive technology; repeated rows
and duplicate groups are inert and hidden from the accessibility tree.
Landing sections keep their fluid padding without legacy default-page section
padding overriding it. FAQ focus indicators remain inside the clipped summary.
