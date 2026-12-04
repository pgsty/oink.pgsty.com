---
title: Components
linkTitle: Components
description: Find each writing component, from simple examples to detailed examples, with its output matrix, parameters, and limits.
weight: 40
icon: fa-solid fa-cubes
search_keywords: [components, cheatsheet, Markdown syntax, shortcode, native form]
cascade:
  categories: [Components]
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

The *Form* column uses three labels. Native means Markdown syntax plus an attribute line.
Fence means a fenced block with a language tag. Shortcode means `{{</* … */>}}`.
The *Runtime* column shows whether the component loads JavaScript on the page.

| Component | In one line | Shortest form | Form | Runtime |
| --- | --- | --- | --- | --- |
| [Callouts](/docs/components/callout/) | Separate prerequisites, warnings and asides from the prose | `> [!NOTE]` | native | none |
| [Images](/docs/components/image/) | Captions, sizing, zoom, numbering and build-time processing | `![alt](oink.webp)` | native | site switch |
| [Code Blocks](/docs/components/code/) | Highlighting, titles, copy, folding, linkable lines | ```` ```sh ```` | fence | per page |
| [Tabs](/docs/components/tabs/) | One thing, several platforms or languages | attribute `{tab="Linux"}` | native + shortcode | per page |
| [Tables](/docs/components/table/) | Plain tables plus full-width, matrix, caption and numbering | `{.full-width}` | native | tabs or `.expand` only |
| [Fields](/docs/components/fields/) | Parameter lists with type / required / default chips | `{.fields meta="type default"}` | native + shortcode | none |
| [Steps](/docs/components/steps/) | A procedure with an order | `{.steps}` | native + shortcode | none |
| [Cards](/docs/components/cards/) | A set of parallel destinations | `{.cards}` | native + shortcode | none |
| [FileTree](/docs/components/filetree/) | Directory structure with an aligned comment column | ```` ```filetree ```` | fence | per page |
| [Math](/docs/components/math/) | KaTeX inline and display formulas | `$$ … $$` | native | none |
| [Mermaid](/docs/components/mermaid/) | Flowcharts, sequence diagrams, Gantt charts | ```` ```mermaid ```` | fence | per page |
| [PlantUML](/docs/components/plantuml/) | UML diagrams; local rendering in OINK 1.4.0 | ```` ```plantuml ```` | fence | site switch |
| [Markmap](/docs/components/markmap/) | A Markdown outline becomes a mind map | ```` ```markmap ```` | fence | site switch |
| [Draw.io](/docs/components/drawio/) | Diagrams that stay editable; needs a server | `![alt](arch.drawio.svg)` | native | site switch |
| [ECharts](/docs/components/echarts/) | Declarative statistical charts | ```` ```echarts ```` | fence | per page |
| [Infographic](/docs/components/infographic/) | AntV infographics | ```` ```infographic ```` | fence | per page |
| [Gallery](/docs/components/gallery/) | A set of images sharing one zoom dialog | ```` ```gallery ```` | fence | site switch |
| [Badge](/docs/components/badge/) | Inline status markers | `{{</* badge text="Beta" */>}}` | shortcode | none |
| [Kbd](/docs/components/kbd/) | Key names and chords | `{{</* kbd "Ctrl" "K" */>}}` | shortcode | none |
| [Includes](/docs/components/include/) | Pull in files, print site parameters, drop build-time notes | `{{</* include file="parts/x.md" */>}}` | shortcode | none |
| [Asciinema](/docs/components/asciinema/) | Terminal recordings | `{{</* asciinema file="images/x.cast" */>}}` | shortcode | per page |
{.wide .expand}

Four notes on the *Runtime* column:

- A code block loads `code-block.js` only if a block on the page has a copy or fold control.
  A file tree loads `filetree.js` only if it has a comment column. This runtime lets readers drag the splitter.
- Images and galleries share one zoom dialog runtime. It needs site-level `ui.image_zoom` and at least one eligible image on the page.
- KaTeX renders mathematics to HTML and MathML at build time. The page loads a KaTeX stylesheet and fonts, but no script.
- Draw.io loads only on pages whose rendered content has PNG or SVG candidates. It inspects each distinct image URL once.

Every component defines its behavior in four outputs: HTML, print, Markdown, and RSS. See *Output* on each component page.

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

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/components/_index.md)
