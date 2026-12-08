---
title: Components
linkTitle: Components
description: Pick the component that fits what you are writing and look up its shortest syntax, its form and whether it loads a script.
weight: 40
icon: fa-solid fa-cubes
search_keywords: [components, cheatsheet, Markdown syntax, shortcode, native form]
cascade:
  categories: [Components]
# The body's task map links every child page; the generated card list
# would repeat it. The Markdown output still lists the children.
no_list: true
---

Components are what a documentation page needs beyond paragraphs: a warning
the reader must not skip, install commands for three platforms, a diagram, a
chart, a terminal recording. Most of them are ordinary Markdown with one
attribute line, so the source still reads cleanly on GitHub, and the theme
turns it into the richer version when Hugo builds the site. Pick one from the
table below; each component's page opens with the shortest source and its
result, then the variations, then every parameter.
[Component presentation](/docs/components/presentation/) shows the most common
ones side by side in each visual preset.

## Cheatsheet {#cheatsheet}

*Form* says how you write it: **native** is Markdown syntax plus an attribute
line, **fence** is a code fence with a language tag, **shortcode** is
`{{</* … */>}}`. *Runtime* says whether the reader's browser downloads a script
for it: **none**, **per page** (only on pages that use it), or **site switch**
(off until you enable it in `hugo.yml`, then per page).

### Writing & structure {#writing}

| Component | Shortest form | Form | Runtime | Use it for |
| --- | --- | --- | --- | --- |
| [Callouts](/docs/components/callout/) | `> [!NOTE]` | native | none | A prerequisite, warning or aside the reader must not miss |
| [Code Blocks](/docs/components/code/) | ```` ```sh ```` | fence | per page | Commands and source with a filename, exact copy, folding and line links |
| [Tabs](/docs/components/tabs/) | `{tab="Linux"}` | native + shortcode | per page | The same instructions for several platforms or languages |
| [Tables](/docs/components/table/) | `{.full-width}` | native | tabs or `.expand` only | Comparisons and matrices, full-width, captioned or numbered |
| [Fields](/docs/components/fields/) | `{.fields meta="type default"}` | native + shortcode | none | Parameter lists with type, required and default chips |
| [Steps](/docs/components/steps/) | `{.steps}` | native + shortcode | none | A procedure the reader carries out in order |
| [Badge](/docs/components/badge/) | `{{</* badge text="Beta" */>}}` | shortcode | none | A one- or two-word status beside a name, such as Beta |
| [Kbd](/docs/components/kbd/) | `{{</* kbd "Ctrl" "K" */>}}` | shortcode | none | Key names and keyboard shortcuts |
| [Includes](/docs/components/include/) | `{{</* include file="parts/x.md" */>}}` | shortcode | none | Reuse a file, print a site parameter, keep a note out of the output |
{.fields}

### Diagrams, charts & math {#diagrams}

| Component | Shortest form | Form | Runtime | Use it for |
| --- | --- | --- | --- | --- |
| [Mermaid](/docs/components/mermaid/) | ```` ```mermaid ```` | fence | per page | Flowcharts, sequence diagrams and Gantt charts drawn from text |
| [PlantUML](/docs/components/plantuml/) | ```` ```plantuml ```` | fence | site switch | UML diagrams, rendered in the browser or by your own server |
| [Draw.io](/docs/components/drawio/) | `![alt](arch.drawio.svg)` | native | site switch | Diagrams readers can open in the Draw.io editor; needs an editor address |
| [ECharts](/docs/components/echarts/) | ```` ```echarts ```` | fence | per page | Bar, line and pie charts declared as data |
| [Infographic](/docs/components/infographic/) | ```` ```infographic ```` | fence | per page | AntV infographics that show order, hierarchy or comparison |
| [Markmap](/docs/components/markmap/) | ```` ```markmap ```` | fence | site switch | A Markdown outline drawn as a mind map |
| [FileTree](/docs/components/filetree/) | ```` ```filetree ```` | fence | per page | A directory layout with an aligned comment beside each entry |
| [Math](/docs/components/math/) | `$$ … $$` | native | none | Inline and display formulas, rendered by KaTeX at build time |
| [Maps](/docs/components/map/) | ```` ```map ```` | fence | site switch | Places as a list, plus an interactive map when enabled |
{.fields}

### Media & showcase {#media}

| Component | Shortest form | Form | Runtime | Use it for |
| --- | --- | --- | --- | --- |
| [Images](/docs/components/image/) | `![alt](oink.webp)` | native | site switch | Screenshots and figures with captions, sizing, zoom and numbering |
| [Gallery](/docs/components/gallery/) | ```` ```gallery ```` | fence | site switch | A set of images browsed in one shared zoom dialog |
| [Video](/docs/components/video/) | `![name](demo.mp4)` | native | per page; players need a site switch | Video files, looping demos, YouTube and Bilibili cards |
| [Audio](/docs/components/audio/) | `![name](episode.mp3)` | native | per page | Podcast episodes and voice samples in a titled player |
| [Asciinema](/docs/components/asciinema/) | `{{</* asciinema file="images/x.cast" */>}}` | shortcode | per page | Terminal sessions replayed as selectable text |
| [Social](/docs/components/social/) | ``> [!SOCIAL] Name `@handle` `` | native | none | Quote a social post without contacting its platform |
| [Cards](/docs/components/cards/) | `{.cards}` | native + shortcode | none | A few parallel destinations for the reader to choose from |
| [Timeline](/docs/components/timeline/) | `{.timeline}` on a definition list | native | none | Dated or ordered events on an axis |
| [Update](/docs/components/update/) | `## v1.7 {.update date="2026-11-28"}` | native | none | Changelog entries that stay headings in the table of contents |
{.fields}

A few *Runtime* entries depend on what is on the page:

- A code block loads `code-block.js` only when some block on the page has a
  copy or fold control. A file tree loads `filetree.js` only when it has a
  comment column, which the reader can resize by dragging.
- Images and galleries share one zoom dialog. It needs
  `params.ui.image_zoom: true` and at least one image on the page that can be
  zoomed.
- Math loads the KaTeX stylesheet and fonts but no script, because the
  formulas are already HTML and MathML when the page is built.
- Draw.io loads only on pages with PNG or SVG images, and it downloads each
  distinct image once to look for an editable copy.
- Video and audio share `media.js`, loaded on any page with a local audio or
  video player (the theme's control row, with native controls left only
  without JavaScript, and one audible player at a time) or a card whose
  platform is in `params.video_embeds`. A map loads Leaflet only when `params.map` is
  enabled (`enable: true` with valid `tiles` and `attribution`); otherwise it
  stays a list of places.

No component loads a script in print, Markdown or RSS output. Each component
page says what those outputs contain when it differs from what you would
expect.

## Two forms {#two-forms}

Prefer the native form: a blockquote, list, table, image or fence, followed
by a `{…}` attribute line. It stays readable on GitHub and in any Markdown
editor, and the page's Markdown output keeps your source instead of rendered
HTML.

Shortcodes cover what Markdown cannot express, such as tabs that hold prose,
parameter lists whose descriptions contain code blocks, cards with icons and
badges, and terminal recordings. They follow the same rules everywhere:

- Write every shortcode as `{{</* name */>}}`. Only `{{%/* steps */%}}` uses
  `%`, because its body is page-level Markdown with headings.
- Child shortcodes (`tab`, `card`, `field`) work only inside their parent.
- Parameters such as titles, labels and captions are plain text, not
  Markdown. Only bodies are Markdown: the bodies of `tab`, `card` and `field`,
  files pulled in by `include`, and the Book `fig`, `tbl` and `eg` bodies.
- A wrong parameter never stops the build. Hugo prints a warning with the
  file and line, and the component falls back to the behavior its page
  documents or leaves the unsafe part out, so read the warnings before you
  publish. See
  [When a value is wrong](/docs/customize/config/#principles).

## Site prerequisites {#prerequisites}

Components rely on three Goldmark settings. Hugo does not take `markup`
settings from a theme, so they must be in your site's own configuration. OINK
Starter already has them; on a site you set up yourself, add:

```yaml {title="hugo.yml"}
markup:
  goldmark:
    renderer:
      unsafe: true # keep HTML that content emits
    parser:
      attribute:
        block: true # enable {…} attribute lines
      wrapStandAloneImageWithinParagraph: false # standalone images are not wrapped in <p>
```

- `renderer.unsafe: true` keeps raw HTML in the rendered content. Without it,
  Goldmark drops that HTML and markup inside component bodies disappears.
- `parser.attribute.block: true` turns on attribute lines. Without it,
  `{.steps}` and `{caption="…"}` show up as literal text.
- `parser.wrapStandAloneImageWithinParagraph: false` stops Goldmark from
  wrapping an image that stands alone in a `<p>`, which is what lets it become
  a captioned figure with an attribute line.

A few components need more. Math written with `$$`, `\[…\]` or `\(…\)` needs
Goldmark's passthrough extension. PlantUML, Markmap, Draw.io, the image zoom dialog,
in-page video players and maps each have a site switch, and Draw.io also needs
an editor address. Each component page shows its setting, and
[Configuration](/docs/customize/config/#goldmark) has the complete `markup`
block.
