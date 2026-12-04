---
title: Brand and appearance
linkTitle: Brand and appearance
description: "Change the site name, logo, favicon, accent color, light and dark palettes, and fonts. Use configuration and two SCSS entry points."
weight: 20
search_keywords:
  [brand, appearance, logo, favicon, accent colour, palette, dark mode, fonts, typography, scss]
aliases:
  - /docs/appearance/
  - /docs/appearance/typography/
  - /docs/appearance/styling/
  - /docs/appearance/customize/
---

This page assumes the site already builds ([Quick start](/docs/start/)).
Configure the name, logo, page width, and footer in `hugo.yml`. To select an
existing system or site font, use [`params.ui.fonts`](#fonts-in-config).
[Section accent colors](#theme-color) also have configuration keys.

Add icons under `static/`. Use `assets/scss/_variables_project.scss` for
SCSS variables and `assets/scss/_styles_project.scss` for custom styles or new
`@font-face` declarations only when needed. **Do not edit files inside the
theme directory**. An upgrade replaces them.

## Site name {#site-title}

The site name appears in the navbar, the browser tab and the footer. On a
multilingual site, give each language its own under `languages.<lang>.title`;
the top-level `title` is the fallback for a language that sets none.

```yaml {title="hugo.yml"}
title: Acme DB Docs

languages:
  en:
    title: Acme DB Docs
    label: English
    locale: en-US
    weight: 1
  zh:
    title: Acme DB 文档
    label: 简体中文
    locale: zh-CN
    weight: 2
```

## Logo and wordmark {#logo}

Out of the box the navbar shows the theme's mark, `assets/icons/logo.svg`,
beside the site name. Replace either half by putting an image in the site's
`assets/` or `static/` directory and naming its path relative to that
directory:

```yaml {title="hugo.yml"}
params:
  logo: images/acme-mark.svg
  wordmark: images/acme-wordmark.svg # optional
```

- `params.logo` is the square mark in the navbar, the sidebar header and the
  footer. A file under `assets/` goes through Hugo's resource pipeline; a file
  under `static/` is published unchanged.
- `params.wordmark` is an image of the name that takes the place of the site
  name text next to the mark. The navbar draws it 16px tall and, like the site
  name, hides it below 992px, leaving the mark alone, so the wordmark should
  contain the name only. The footer shows it on its own unless the
  [footer data](/docs/customize/navigation/#footer) names a logo.

Crop the SVG tightly around the artwork and give it a `viewBox`, or it will not
line up with the text beside it. The theme places both images with `<img>`,
which page CSS cannot recolor and in which `currentColor` resolves to black.
Choose colors that read on both the light and the dark canvas, or do what the
theme's own mark does: put a `<style>` inside the SVG with a
`@media (prefers-color-scheme: dark)` rule. That rule follows the reader's
system setting, not the site's light/dark toggle.

## Favicon {#favicon}

There is no favicon setting. The theme looks in the site's `static/` directory
for the conventional file names and adds a `<link>` to every page for each one
it finds:

| File | Link generated |
| --- | --- |
| `static/favicon.ico` | `rel="icon"` |
| `static/favicon.svg` | `rel="icon"` `type="image/svg+xml"` |
| `static/favicon-32x32.png` | `rel="icon"` `type="image/png"` with `sizes`; several sizes are linked smallest first |
| `static/apple-touch-icon.png` | `rel="apple-touch-icon"` |
| `static/apple-touch-icon-180x180.png` | `rel="apple-touch-icon"` with `sizes` |

`favicon.ico`, `favicon.svg` and `apple-touch-icon.png` are enough for every
browser. A file with a size in its name must be square (`NxN`); the theme
ignores any other.

Other head metadata, such as a Web App Manifest, goes in
`layouts/_partials/hooks/head-end.html`. To look in another directory or
accept other names, override `layouts/_partials/favicons.html` in the site.

## Section theme colour {#theme-color}

The brand palette above sets the colour of the whole site. `theme_color` is the
smaller instrument beside it: one hex that tints the **accent grounds** of the
shell, so a reader can tell which part of the site they are standing in without
being told.

```yaml {title="hugo.yml"}
params:
  ui:
    theme_color: '#6d28d9'
    theme_color_dark: '#a78bfa' # optional
```

It is more useful per section than site-wide. Written into a section root's
`cascade`, it gives that whole section an identity — a navy Docs beside a
violet Blog and an orange Book — while the site default stays the brand colour:

```yaml {title="content/blog/_index.md"}
cascade:
  theme_color: '#6d28d9'
  theme_color_dark: '#a78bfa'
```

Hugo resolves these cascade values on the section page as well as its
descendants, so the pair is declared once. The same resolved pair drives the
page's accent and that section's mark in the root switcher.

**What it touches:** the selected sidebar row and the greyed ground its
neighbours take under the pointer, hover washes, the outline pill and its
travelling rail and dot, a Book chapter's headings under the pointer, tag and
chip hovers, a content card's hovered edge, a share button's hover fill, text
selection, focus rings, and each root's mark in the sidebar switcher.

**What it deliberately does not touch:** prose links, external URLs, and
inline code. Those are reading conventions, not brand surfaces — a page dense
in identifiers should read as code and prose in every section, and a link
should look like a link wherever it is. This is why the accent is its own
custom property rather than a repaint of Bootstrap's link colour.

The dark half is optional. Left out, it is derived by lightening the light
colour toward white until it clears AA body text on the dark canvas, so a
single-colour author cannot produce an unreadable dark palette. Name it
yourself when the derived value no longer matches the brand hue you want.
The light colour is the key: `theme_color_dark` on its own, or beside an
invalid `theme_color`, colours nothing in either mode — the theme warns and
keeps the default palette rather than tint dark mode alone.

A page inside a coloured section can decline the colour with the theme's
bare-boolean idiom: `theme_color: false` in front matter opts that page out —
inherited dark half included — and reverts to the default palette without a
warning. Any other non-hex value (a number, `true`, a named colour) warns.

> [!CAUTION] Contrast is checked, not enforced
> The theme reads your colour against its own canvases and warns when it falls
> below AA body text (4.5:1). The colour still ships: a custom canvas or a
> brand mandate is your call. The warning carries an `ignoreLogs` id that
> silences it, and because publishing builds with `--panicOnWarning`, the gate
> stops until you either darken the colour or silence the check.
>
> The check reads the colour against the page canvas. Some interactive
> surfaces reuse it as both ink and a translucent wash — a linked solid badge,
> for example, uses accent ink over a 12% accent wash — and that pairing is
> tighter than the canvas check. If a colour only just passes, inspect those
> surfaces and go one step darker when needed.

Hugo merges params by key, so a page overriding `theme_color` inside a section
whose cascade also sets `theme_color_dark` inherits that dark value. Override
both, or neither.

## Fonts {#fonts}

The typography policy is selected at build time; visual preset switching chooses its bundled faces:

```yaml {title="hugo.yml"}
params:
  ui:
    typography: technical # technical | system
```

- `technical` (the default): Paper uses IBM Plex Sans for interface, body and display text; Slate uses Inter for interface/body and Chakra Petch for display. Both use Chakra Petch for the wordmark and IBM Plex Mono for code. Chinese and emoji use platform fallbacks. Plex Sans and Inter include local Latin, Cyrillic, Greek and Vietnamese subsets. No Google Fonts request is made.
- Experimental fonts: Ink uses Inter for UI, prose and headings; Terminal uses IBM Plex Mono for controls/headings and Plex Sans for prose. Both reuse existing code fonts. Explicit `fonts.ui` still supplies the main face; use `fonts.body` for a separate prose face.
- `system`: the interface, display, metadata, print and monospace roles all fall back to the platform stack, and the browser requests no brand font. The font files still ship with the theme; they are simply not referenced.

An invalid value warns and falls back to `technical`, so an ordinary
`hugo server` stays usable; publishing gates run `--panicOnWarning`, which is
where that warning becomes a hard failure. The chosen value is written to
`<html data-td-typography="…">` and can be confirmed in the browser.

### Custom fonts {#custom-fonts}
Eight CSS custom properties define the font roles. Override these properties
instead of searching for component selectors:

| Property | Config key | Where it is used |
| --- | --- | --- |
| `--td-ui-font-family` | `ui` | Navigation, controls and interface text |
| `--td-body-font-family` | `body` | Body text and blog posts |
| `--td-heading-font-family` | `heading` | Headings in the body |
| `--td-code-font-family` | `code` | Code and terminals |
| `--td-display-font-family` | `display` | Display headings |
| `--td-meta-font-family` | `meta` | Technical labels and metadata |
| `--td-brand-font-family` | `brand` | Wordmark |
| `--td-print-font-family` | `print` | Print body text |

The `ui` role is the main font. The `body` role resolves through it, and
`heading` resolves through `body`. One line can therefore change the interface,
prose, and headings together.

#### From configuration {#fonts-in-config}
To change only font families, use `params.ui.fonts`. You do not need SCSS:

```yaml {title="hugo.yml"}
params:
  ui:
    fonts:
      # The main face: interface, body and headings follow it
      ui: "'Source Han Sans SC', 'PingFang SC', sans-serif"
      # Monospace needs a CJK fallback, or mixed code blocks stop aligning
      code: "'Sarasa Mono SC', 'Noto Sans Mono CJK SC', monospace"
```

These values are **family names, not font files**. This key never causes the
theme to download or load a font. Each family must already exist on the reader's
system or have a site `@font-face` declaration. End every list with a generic
family (`sans-serif`, `monospace`, `serif`). Readers without your font use this
fallback.

Values accept only plain font family syntax: quoted names, bare identifiers,
a leading hyphen (`-apple-system`), and names in any script (`苹方` is a
family name). They reject semicolons, braces, parentheses, `url()`, and angle
brackets. An unknown role or unsafe value produces a warning. The theme drops
**only that entry** and retains the rest of the map. If the site sets no values,
the theme adds no style element to `<head>`.

The block renders after the stylesheet. At equal specificity, an authored font
therefore takes precedence over the `typography` preset.

#### From a stylesheet {#fonts-in-css}
To bundle your own font file or change the font for one content kind, use a
stylesheet. Put the `.woff2` file in the site's `static/webfonts/`. Declare
the font in the project stylesheet. Then override the roles:

```scss {title="assets/scss/_styles_project.scss"}
@font-face {
  font-family: 'My Sans';
  font-display: swap;
  font-style: normal;
  font-weight: 400 800;
  src: url('../webfonts/my-sans-variable.woff2') format('woff2');
}

:root {
  --td-ui-font-family: 'My Sans', 'Noto Sans SC', sans-serif;
  --td-body-font-family: var(--td-ui-font-family);
  --td-heading-font-family: var(--td-ui-font-family);
  --td-display-font-family: var(--td-heading-font-family);
}
```

Roles inherit through normal CSS rules. To change the font for one content
kind, you do not need component selectors:

```scss {title="assets/scss/_styles_project.scss"}
body.td-blog {
  --td-body-font-family: 'My Serif', 'Noto Serif SC', serif;
  --td-heading-font-family: var(--td-body-font-family);
}
```

A monospace stack needs a CJK fallback, or mixed code blocks fail to align:

```scss {title="assets/scss/_styles_project.scss"}
:root {
  --td-code-font-family: 'My Mono', 'Sarasa Mono SC', 'Noto Sans Mono CJK SC', monospace;
}
```

A site migrating from Docsy can retain its font configuration. The old Sass
variables still supply the corresponding roles from `_variables_project.scss`.
They take precedence over preset defaults:

| Legacy Sass variable | Font role it feeds | Note |
| --- | --- | --- |
| `$td-fonts-serif` | `--td-ui-font-family` / `--td-body-font-family` | Docsy's interface stack, assigned to `$font-family-sans-serif` |
| `$font-family-sans-serif` | `--td-ui-font-family` / `--td-body-font-family` | If a project supplies its own stack, the `technical` preset no longer prepends the preset’s bundled sans face |
| `$font-family-base` | `--td-ui-font-family` / `--td-body-font-family` | Bootstrap's body variable, reaching the role through `--bs-body-font-family` |
| `$headings-font-family` | `--td-heading-font-family` | Unset, headings inherit the body role |
| `$font-family-code` | `--td-code-font-family` | Code, terminals and `pre` / `code` / `kbd` |
| `$td-font-family-monospace` | `--bs-font-monospace` | Assigned to `$font-family-monospace` |
| `$font-family-monospace` | `--bs-font-monospace` | Under the `system` preset, an explicit project value takes precedence over the platform monospace stack |

The theme no longer reads Docsy's three Google Fonts variables:
`$td-enable-google-fonts`, `$td-google-font-name`, and `$td-web-font-path`.
Leaving them in `_variables_project.scss` causes no failure and has no effect.
The theme bundles IBM Plex Sans, Inter, Chakra Petch, and IBM Plex Mono. No preset
requests Google Fonts. The print role `--td-print-font-family` follows the body
role. The theme bundles no separate print font.

YAML accepts only font family names. It accepts neither remote font URLs nor
arbitrary CSS. Font files and styles must be auditable local inputs. A normal
build makes no network request for a font.

## Page width {#page-width}

```yaml {title="hugo.yml"}
params:
  page_width: normal # normal | wide | full
```

`page_width` controls the overall shell width and can be overridden per page or
per section by cascade. Book pages additionally have `reading_width` (`slim` /
`normal` / `wide`), which changes the reading measure of the body rather than
the shell. An invalid value in either key warns and falls back during ordinary
preview; the warning fails a publishing build with `--panicOnWarning`.

## Visual presets {#visual-presets}

OINK 1.2.0 defaults to Paper: warm paper backgrounds,
ink text, blue links, Plex Sans, heading hairlines and framed tables. Slate
keeps OINK's existing cool blue-gray identity. Enable reader choice with:

```yaml
params:
  ui:
    preset: paper
    preset_menu: true
    dark_mode: true
```

The theme default for `preset_menu` is `false`. Choose `preset: slate` to keep
the previous appearance. Preset and mode are saved separately; selecting the
site default (identified in its tooltip) restores the site policy. All styles use one stylesheet
and local fonts.

Ink and Terminal are available as explicit opt-ins in OINK 1.2.0:

```yaml
params:
  ui:
    preset: paper
    preset_menu: [paper, slate, ink, terminal]
    dark_mode: true
```

Ink uses black/white surfaces, red markers, square panels and underlined prose
links. Terminal uses mono controls/headings, teal links, amber accents and
compact desktop navigation; its long-form prose stays sans-serif. Both support
light/dark mode and reuse existing fonts. The menu shows four compact style
buttons in a two-column grid, each with a colored icon and no experiment badge.
`preset_menu: true` offers Paper, Slate and the site default; it does not opt
into every experiment. Set `preset: ink` or `preset: terminal` to make an
experiment the site default, even without a reader menu. See the
[experiment record](/docs/design/research/2026-10-05-ink-terminal-experiment/)
for tested scope and remaining design work.

Custom dark brand rules using only `[data-bs-theme='dark']` have lower
specificity than Paper's dark palette. Retain Slate, or scope those rules to
`[data-td-preset='paper'][data-bs-theme='dark']`. Font configuration and section
`theme_color` overrides keep their precedence in every preset. Print remains
light on white paper.

## Light and dark mode {#dark-mode}

The theme does **not** show a light/dark control by default. To enable it:

```yaml {title="hugo.yml"}
params:
  ui:
    dark_mode: true
```

The sun/moon icon shows the current state: sun for light, moon for dark.
Click Appearance in the navbar or footer to open the Light / Dark / System
radio group. It supports touch and keyboard; on phones it opens a bottom
sheet. The preference is saved locally and synchronized across tabs. No saved
choice means follow `prefers-color-scheme`. The inline head script applies the
resolved mode before the stylesheet loads.

To enable the dark palette without the control, set
`dark_mode: { show_menu: false, enable: true }`. The default,
`dark_mode: false`, enables neither.

Custom components need readable hover, focus, disabled and selected states in
both modes, with at least 4.5:1 contrast for body text and 3:1 for large text.

## Footer {#footer}

```yaml {title="hugo.yml"}
params:
  ui:
    footer_style: fat # fat | slim | none
  copyright:
    authors: '[The product team](https://example.com/)'
    from_year: 2026
    to_year: present
  footer_center_info: 'Powered by [Oink](https://oink.pgsty.com)'
```

- `fat` (the default): a multi-column link grid plus the copyright line;
- `slim`: the copyright line only;
- `none`: no footer at all.

Page front matter (including a section cascade) can override it; this site's
documentation section uses `footer_style: slim`. An unrecognized value warns
and falls back to `fat` in ordinary preview; strict publishing rejects the
warning.

The grid's data lives in `data/footer/<language>.yaml` — see
[Navigation and menus](/docs/customize/navigation/#footer). With `fat`
configured but no data, it degrades to `slim` automatically, so it can be
enabled before the content exists.

`params.copyright` accepts a Markdown string, or a map of `authors` /
`from_year` / `to_year` (`present` means this year). `footer_center_info` is
inline Markdown in the centre of the footer, and setting it explicitly to an
empty string hides that region.

## SCSS entry points, and what not to do {#scss}

The site's SCSS overrides join the theme's single style bundle. A production
build still emits one fingerprinted stylesheet with an integrity attribute.
Put the three entry files under the site's `assets/scss/`:

| File | When to use it |
| --- | --- |
| `_variables_project.scss` | Sass variables set before Bootstrap and the OINK defaults (`$primary`, the font variables) |
| `_variables_project_after_bs.scss` | Variables or maps that depend on Bootstrap's own definitions |
| `_styles_project.scss` | Selectors and CSS custom properties written after the theme's component styles |

The compilation order is: Bootstrap functions → project variables → OINK
defaults and Bootstrap → post-Bootstrap project variables → OINK components and
the brand layer → project styles.

The CSS interface has a defined boundary. The eight font roles in
[Fonts](#fonts) and the `--td-brand-*` properties are public. The theme preserves
their names and meanings across minor versions. Component aliases such as
`--td-asciinema-font-family` work only within their component. Undocumented
variables, such as `--td-shell-*`, are implementation details. They may be
renamed or removed at any time.

What not to do:

- Do not edit any file inside the theme directory (`hugo mod` overwrites it);
- Do not `@import` the theme's internal partials individually. They are not a public Sass interface, and their import order may change;
- Do not override `baseof.html` to change one color. If a design variable exists, use it. Otherwise, write the narrowest selector that works;
- Do not reference a remote stylesheet or a font CDN.

For additional third-party CSS, publish a local resource through
`layouts/_partials/hooks/head-end.html`. Do not write a `<link>` in Markdown.

## Accent colour and palette {#colors}

Color has two layers. Bootstrap's semantic colors use Sass variables at
compile time. OINK's brand layer uses CSS custom properties at run time.

First change the semantic colors. They determine the colors of buttons, links,
and callouts:

```scss {title="assets/scss/_variables_project.scss"}
$primary: #315f8f;
$secondary: #b4762e;
$success: #2c7a4b;
$warning: #9a6700;
$danger: #b42318;
```

The theme loads this file **before** Bootstrap and the OINK defaults. Override
Sass variables here. If you need a variable or map already defined by Bootstrap,
use `_variables_project_after_bs.scss` instead.

The brand layer uses CSS custom properties. You **must override light and dark
in pairs**. Otherwise, one mode retains the original color:

```scss {title="assets/scss/_styles_project.scss"}
:root {
  --td-brand-copper: #a66722;
  --td-brand-mark-from: #1d588c;
  --td-brand-mark-to: #a66722;
}

[data-bs-theme='dark'] {
  --td-brand-copper: #e0a35c;
  --td-brand-mark-from: #7fb8e8;
  --td-brand-mark-to: #e0a35c;
}
```

Available brand properties include `--td-brand-elev` for overlay backgrounds
and `--td-brand-silk` for secondary text. The accent and muted accent use
`--td-brand-copper` and `--td-brand-copper-dim`. Rules use `--td-brand-line-strong`,
and the navbar background uses `--td-brand-header-bg`. Shadows use
`--td-brand-shadow-sm` / `--td-brand-shadow-md`. The brand gradient uses
`--td-brand-mark-from` / `--td-brand-mark-to` / `--td-brand-mark-gradient`.

## Verify {#verify}

```bash
hugo --printPathWarnings
```

- The build prints `Total in …` with no ERROR and no WARN;
- The page source has `data-td-typography="technical"` (or your chosen preset) on `<html>`;
- In the browser the navbar shows your logo and site name, and the tab shows your favicon;
- Switch to dark mode and look again at body text, tables, callouts, code blocks and focus rings. A colour change is easy to verify in only one mode;
- Switch language and confirm the site name changes with it.

To verify the font change, inspect a paragraph's `font-family` in the browser's
developer tools. It should include your declared family. Check the rendered
font as well to confirm that the local file or system fallback is being used.

## Related {#related}

- [Configuration](/docs/customize/config/#identity) — types and defaults of the brand settings
- [Navigation and menus](/docs/customize/navigation/) — navbar menu, page actions and footer data
- [Layouts and page types](/docs/customize/layout/) — shells, sidebar, table of contents and page width
- [Images](/docs/components/image/) — images in the body, light/dark pairs and captions
- [Home and landing pages](/docs/customize/home/) — hero, sections and landing data

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/customize/brand.md)
