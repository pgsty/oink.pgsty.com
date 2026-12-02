---
title: Brand and appearance
linkTitle: Brand and appearance
description: "Give the site your name, logo, favicon, accent color and fonts, choose a visual preset, and add your own CSS."
weight: 20
search_keywords:
  [brand, appearance, logo, favicon, accent colour, palette, dark mode, fonts, typography, scss]
aliases:
  - /docs/appearance/
  - /docs/appearance/typography/
  - /docs/appearance/styling/
  - /docs/appearance/customize/
---

A site starts to look like your own once it carries your name, your logo and
your color. All three are settings in `hugo.yml`, so a first pass at a brand is
one edit and a reload:

```yaml {title="hugo.yml"}
title: Acme DB Docs

params:
  logo: images/acme-mark.svg # under assets/ or static/
  ui:
    theme_color: '#0f766e'
    dark_mode: true
```

Fonts, the overall look and the footer are settings too. For anything a
setting cannot reach, write plain CSS in
[`assets/css/project.css`](#scss), which loads after the theme's stylesheet.
Leave the theme's own files alone, because the next `hugo mod get` replaces
them.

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

## Accent color {#theme-color}

The accent color marks where the reader is: the selected sidebar row and hover
backgrounds, the outline's current-section marker and its rail, tag and chip
hovers, card borders and share buttons on hover, text selection, focus rings,
and each section's mark in the sidebar switcher. Set it with one hex value:

```yaml {title="hugo.yml"}
params:
  ui:
    theme_color: '#0f766e'
    theme_color_dark: '#5eead4' # optional
```

It is most useful per section. Put the pair in a section root's `cascade` and
the whole section, its index page included, takes that color, so readers can
tell Docs from Blog at a glance while the rest of the site keeps the default:

```yaml {title="content/blog/_index.md"}
cascade:
  theme_color: '#6d28d9'
  theme_color_dark: '#a78bfa'
```

Prose links, external URLs and inline code keep the preset's colors in every
section, because a reader should recognize a link or an identifier the same
way everywhere. To change those, override the [palette](#colors).

`theme_color_dark` is optional. Without it, the theme lightens the light color
toward white until it reaches AA contrast for body text on the dark canvas;
set it yourself when the derived shade drifts from your brand. The light color
is required: a `theme_color_dark` on its own, or next to an invalid
`theme_color`, is ignored with a warning, so a page is colored in both modes or
in neither.

To return one page to the default palette, set `theme_color: false` in its
front matter; that drops the inherited dark color too, without a warning. Any
other value that is not a `#rgb` or `#rrggbb` hex, such as a number, `true` or
a color name, warns and keeps the default. Hugo merges parameters key by key,
so a page that overrides only `theme_color` still inherits the section's
`theme_color_dark`: override both or neither.

The theme checks each color you write against its own canvases and warns when
contrast falls below 4.5:1, the AA level for body text. The color is still
applied, since a custom canvas or a fixed brand color may justify it, and the
warning carries an ID you can add to Hugo's `ignoreLogs` once you have checked
it on the real background. A color that only just passes deserves a second
look on interactive surfaces that use it for text over a 12% wash of itself,
such as a linked badge; pick a darker shade if those read poorly.

## Fonts {#fonts}

The typography policy is selected at build time; visual preset switching chooses its bundled faces:

```yaml {title="hugo.yml"}
params:
  ui:
    typography: technical # technical | system
```

- `technical` (the default): Paper uses IBM Plex Sans for interface, body and display text; Slate uses Inter for interface/body and Chakra Petch for display. Both use Chakra Petch for the wordmark and IBM Plex Mono for code. Chinese and emoji use platform fallbacks. Plex Sans and Inter include local Latin, Cyrillic, Greek and Vietnamese subsets. No Google Fonts request is made.
- Experimental fonts: Ink uses Inter for UI, prose and headings; Terminal uses IBM Plex Mono for controls/headings and Plex Sans for prose. Both reuse existing code fonts. Explicit `fonts.ui` still supplies the main face; use `fonts.body` for a separate prose face.
- `system`: interface, display, metadata, print, and monospace roles use the platform stack. The browser requests no brand font. Font files remain bundled with the theme, but the output does not reference them.

If the value is invalid, the theme warns and falls back to `technical`. Normal
`hugo server` preview remains usable. The selected value appears in
`<html data-td-typography="…">`. Check it in the browser.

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
To change only font families, use `params.ui.fonts`. You do not need a stylesheet:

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

```css {title="assets/css/project.css"}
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

```css {title="assets/css/project.css"}
body.td-blog {
  --td-body-font-family: 'My Serif', 'Noto Serif SC', serif;
  --td-heading-font-family: var(--td-body-font-family);
}
```

A monospace stack needs a CJK fallback, or mixed code blocks fail to align:

```css {title="assets/css/project.css"}
:root {
  --td-code-font-family: 'My Mono', 'Sarasa Mono SC', 'Noto Sans Mono CJK SC', monospace;
}
```

Sass font variables no longer reach the theme, because the theme contains no
Sass. This covers Docsy's `$td-fonts-serif`, `$font-family-sans-serif`,
`$font-family-base`, `$headings-font-family`, `$font-family-code`,
`$td-font-family-monospace` and `$font-family-monospace`, and its three Google
Fonts variables. Set the roles with `params.ui.fonts` or the role properties
above.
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

The `page_width` key controls the overall shell width. Override it per page or
per section through a cascade. Book pages also support `reading_width` (`slim` /
`normal` / `wide`), which changes the body's reading width instead of the shell.
If either key has an invalid value, the theme warns and uses a fallback.

## Visual presets {#visual-presets}

OINK 1.2.0 defaults to Paper: warm paper backgrounds,
ink text, blue links, Plex Sans and framed tables. Slate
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
    authors: '[The Acme DB team](https://example.com/)'
    from_year: 2026
    to_year: present
  footer_center_info: 'Powered by [Oink](https://oink.pgsty.com)'
```

| `footer_style` | Footer |
| --- | --- |
| `fat` (default) | A grid of link columns above the copyright line |
| `slim` | The copyright line only |
| `none` | No footer |

The link columns come from `data/footer/<language>.yaml`, described in
[Navigation and menus](/docs/customize/navigation/#footer). Until that file
exists, a `fat` footer renders as `slim`, so you can switch it on before you
write the links. Front matter, or a section's `cascade`, can set a different
style; this site's documentation section uses `slim`. An unknown value warns
and uses `fat`.

`params.copyright` is either a Markdown string or a map of `authors`,
`from_year` and `to_year`, where `present` means the current year.
`footer_center_info` is inline Markdown for the middle of the copyright line;
set it to an empty string to leave that space blank.

## Project stylesheet, and what not to do {#scss}

The theme's stylesheet is plain CSS, and a site build compiles nothing. A
site's own rules are plain CSS too, under `assets/css/`:

| File | When to use it |
| --- | --- |
| `project.css` | Selectors and CSS custom properties, loaded after the theme's stylesheet |
| `project/*.css` | Optional further files, appended to `project.css` in path order |

The theme publishes them as one stylesheet, fingerprinted and with an integrity
attribute in production, in a separate request after its own. Editing site
styles leaves the theme's stylesheet and its cache entry unchanged.

Write CSS, not SCSS. Hugo minifies the file and does not transform it: `//`
comments, Sass variables, mixins, `@extend`, and `&-suffix` selectors are
invalid here, and native CSS nesting reaches the browser as written. A relative
URL resolves from `/css/`, so `../webfonts/my-font.woff2` is the site's
`static/webfonts/my-font.woff2`.

The three SCSS hooks under `assets/scss/` are retired. If one remains, the
build warns and ignores it. See
[Retired SCSS hooks](/docs/admin/upgrade/#sass-hooks) for how to convert it.

The CSS interface has a defined boundary. The eight font roles in
[Fonts](#fonts) and the `--td-brand-*` properties are public. The theme preserves
their names and meanings across minor versions. Component aliases such as
`--td-asciinema-font-family` work only within their component. Undocumented
variables, such as `--td-shell-*`, are implementation details. They may be
renamed or removed at any time.

### Styles for a site-owned shell {#bundles}

A page with its own layout, such as a hand-built home page, can use parts of
the theme's styling without the reading shell. Instead of `main`, the
stylesheet every OINK page loads, such a layout asks for a smaller stylesheet
by name:

| Name | Contents |
| --- | --- |
| `chrome` | Tokens, typography, the four palettes, the site navbar, and the language, theme and appearance controls |
| `landing` | The Landing sections; load it after `chrome` |
| `search` | The command palette and local search |
| `compare` | Duo View |

```go-html-template {title="layouts/_partials/my-head.html"}
{{ with partial "css/bundle.html" "chrome" }}
  <link rel="stylesheet" href="{{ (. | minify | fingerprint).RelPermalink }}">
{{ end }}
```

The partial returns a Hugo resource published as `css/<name>.css`, one
directory below the site root, where its `../webfonts/…` references resolve;
your layout minifies and fingerprints it. An unknown name warns. These
stylesheets follow the pinned theme version, so ask for them by name rather
than copying them into the site, and do not read the layer files under the
theme's `assets/css/td/`, which can change in any release.

## Accent colour and palette {#colors}

Color has two layers, and both are CSS custom properties that you override at
run time in the project stylesheet. The theme's stylesheet is plain CSS, so
Sass variables such as `$primary` no longer exist.

Bootstrap's semantic colors tint Bootstrap components such as buttons and
utilities. Override the properties, and the components that carry the color as
a fixed value:

```css {title="assets/css/project.css"}
:root,
[data-bs-theme='light'] {
  --bs-primary: #315f8f;
  --bs-primary-rgb: 49, 95, 143;
}

.btn-primary {
  --bs-btn-bg: #315f8f;
  --bs-btn-border-color: #315f8f;
  --bs-btn-hover-bg: #2a5179;
  --bs-btn-hover-border-color: #274c72;
}
```

Link and accent colors do not follow `--bs-primary`. They come from the visual
preset, the brand layer below, and [`theme_color`](#theme-color). A site that
set Sass variables before can convert them once; see
[Retired SCSS hooks](/docs/admin/upgrade/#sass-hooks).

The brand layer also uses CSS custom properties. You **must override light and
dark in pairs**. Otherwise, one mode retains the original color:

```css {title="assets/css/project.css"}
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

- The build ends with `Total in …` and reports no ERROR. Read any warnings: a
  rejected color, font value or preset name is reported there and replaced by
  the default.
- The navbar shows your logo and site name, the browser tab shows your
  favicon, and switching language switches the site name.
- `<html>` carries the `data-td-typography` and `data-td-preset` values you
  set.
- In dark mode, body text, tables, callouts, code blocks and focus rings are
  still readable. Check every color change in both modes and in each preset
  you offer.
- In the browser's developer tools, a paragraph's `font-family` lists your
  family, and the rendered font is the file or system font you expect.

## Related {#related}

- [Configuration](/docs/customize/config/#identity) — types and defaults of the brand settings
- [Navigation and menus](/docs/customize/navigation/) — navbar menu, page actions and footer data
- [Layouts and page types](/docs/customize/layout/) — shells, sidebar, table of contents and page width
- [Images](/docs/components/image/) — images in the body, light/dark pairs and captions
- [Home and landing pages](/docs/customize/home/) — hero, sections and landing data

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/customize/brand.md)
