---
title: Draw.io
linkTitle: Draw.io
description: "Publish a Draw.io export as an ordinary image that readers can open in the Draw.io editor, change and download."
weight: 140
search_keywords: [drawio-server, Draw.io, diagrams.net, drawio, mxfile, editable diagram, SVG, edit button]
---

A diagram exported from Draw.io can carry its own source. Put such an export
in a page as an ordinary Markdown image and the theme adds an edit button that
opens it in the Draw.io editor, so a reader or a teammate can change the
diagram and download the result instead of redrawing it from a screenshot.
There is no fence or shortcode: the only requirement is that you tick
"Include a copy of my diagram" when you export the SVG or PNG. A diagram that
only needs to be looked at is an ordinary [image](/docs/components/image/).

## Shortest form {#minimal}

The edit button appears once the site sets `params.drawio.enable: true` and
an editor address in `params.drawio.drawio_server`, as shown under
[The editor address](#server). Until then, every diagram is shown as a plain
image.

Write the diagram like any image. The `.drawio.svg` name is a convention that
helps you find the editable files; the theme does not look at the name.

```markdown {title="Source"}
![The Hugo build pipeline: content goes through Hugo and out as public](pipeline.drawio.svg)
{width="620" height="140"}
```

![The Hugo build pipeline: content goes through Hugo and out as public](pipeline.drawio.svg)
{width="620" height="140"}

A pencil button appears at the bottom right of the diagram when the pointer is
over it or keyboard focus reaches it; on touch screens and in forced-colors
mode it is always visible. The button opens the configured editor over the
whole page. When [image zoom](/docs/components/image/#zoom) is also on, Edit
and Zoom are two separate buttons, and Edit never opens the zoom dialog.

## How the copy is detected {#detection}

What decides is the content of the file: an export with an embedded Draw.io
copy gets the button, and any other image does not. This hand-drawn SVG uses
the same syntax and attribute line as the diagram above, but it carries no
copy, so it has no button:

```markdown {title="Source"}
![The three columns of the documentation shell: sidebar, article, table of contents](plain-shell.svg)
{width="620" height="140"}
```

![The three columns of the documentation shell: sidebar, article, table of contents](plain-shell.svg)
{width="620" height="140"}

## With a caption {#caption}

A Draw.io diagram is rendered by the ordinary image hook, so every
[image](/docs/components/image/) attribute applies. Add `caption` for a
captioned figure; the edit button stays on the image.

```markdown {title="Source"}
![The Hugo build pipeline](pipeline.drawio.svg)
{caption="Content, configuration and theme templates flow into Hugo and out as public/" width="620" height="140"}
```

![The Hugo build pipeline](pipeline.drawio.svg)
{caption="Content, configuration and theme templates flow into Hugo and out as public/" width="620" height="140"}

## As a numbered figure {#numbered}

Add `{#id num=…}` to make it a numbered figure that `xref` can refer to and
that appears in the list of figures:

```markdown {title="Source"}
![The Hugo build pipeline](pipeline.drawio.svg)
{#fig_pipeline num="1-1" caption="From content to a static site" width="620" height="140"}
```

![The Hugo build pipeline](pipeline.drawio.svg)
{#fig_pipeline num="1-1" caption="From content to a static site" width="620" height="140"}

[Publishing books](/docs/write/book/) has the complete numbering and
cross-reference rules.

## SVG or PNG {#svg-or-png}

Both are recognized. A Draw.io PNG export can carry the same copy in a text
chunk, and the runtime's test is identical.

```markdown {title="Source"}
![The Hugo build pipeline (PNG export)](pipeline.drawio.png)
{width="620" height="140"}
```

![The Hugo build pipeline (PNG export)](pipeline.drawio.png)
{width="620" height="140"}

Prefer SVG in documentation: it scales without loss, its text is real text
(searchable, readable by screen readers) and its diffs are legible. Use PNG when
the diagram is very complex or the target platform cannot take SVG. Only PNG can
go through Hugo's image processing; operations on SVG warn and leave the source
unchanged, and strict builds reject the warning.

## What the button does {#editing}

Edit hands the diagram to the editor and gives the reader a file back;
nothing on the site changes.

{{% steps %}}

### Lay an overlay over the page {#editing-overlay}

A full-screen `div.drawioframe` is inserted holding an iframe whose address is
the configured `drawio_server` plus a fixed query string
(`embed=1&ui=atlas&proto=json&saveAndEdit=1&noSaveBtn=1`).

### The diagram goes straight to the editor {#editing-load}

When the editor is ready, the reader's browser hands it the image together
with its embedded copy. The diagram does not pass through your web server.

### Saving downloads a new file {#editing-save}

Save in the editor, and the browser downloads the diagram in its original
format, SVG or PNG, under the original file name. Nothing is written back to
the site: to publish the change, replace the file in `content/` with the
download and commit it.

{{% /steps %}}

The button lets readers take a diagram away and change it; it is not an
online editor for the site.

## The editor address {#server}

```yaml {title="hugo.yml"}
params:
  drawio:
    enable: true
    drawio_server: https://drawio.internal.example/
```

- `enable: true` without `drawio_server` warns and disables editing; strict
  builds fail on that warning. The theme does not pick a public service.
- The address must be an HTTP(S) URL or a local path. Local paths honor the
  deployment subpath in `baseURL`. Whitespace, control characters, raw
  backslashes, protocol-relative URLs (`//host/`), and other schemes warn and
  disable editing; strict builds reject the warning.
- When editing has to stay inside the organization, deploy a
  [self-hosted editor](https://github.com/jgraph/docker-drawio) and point at it.
- The public endpoint `https://embed.diagrams.net/` works, and the reader's
  diagram then travels to a third-party page.

Both keys are defined in
[Configuration](/docs/customize/config/).

## Output {#outputs}

The diagram appears as an ordinary image in print, RSS and the page's
Markdown output; only the HTML page gets the edit button.

## Parameter reference {#reference}

Draw.io has no parameters of its own on the page. The attribute line is the
one from [Images](/docs/components/image/): `caption`, `width`, `height`,
`link`, `#id`, `num`, `command` and `options`.

Site parameters (`hugo.yml`):

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `params.drawio.enable` | bool | `false` | With it off no script loads and an image is just an image |
| `params.drawio.drawio_server` | string | none | The editor address; required when `enable: true` |
{.fields meta="type default"}

## Limits {#limits}

- The edit check runs only on pages with PNG or SVG images, and it reads each
  distinct image address once to look for an embedded copy.
- An export made without "Include a copy of my diagram" has no copy, so it
  gets no button.
- Editing needs the editor to be reachable. Offline, diagrams display
  normally but the editor cannot load.
- Saving only downloads a file; replacing it in the repository and committing
  is up to you.
- An exported SVG has fixed colors that do not follow light and dark mode.
  Use `none` fills and neutral gray lines and text, as the diagrams on this
  page do, so that the diagram reads well in both.

## Related {#related}

- [Images](/docs/components/image/) — captions, numbering, sizing and zoom in full
- [PlantUML](/docs/components/plantuml/) — the other integration that needs a server
- [Mermaid](/docs/components/mermaid/) — diagrams from text with no server at all
- [Configuration](/docs/customize/config/) — the full definition of `params.drawio.*`

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/components/drawio/index.md)
