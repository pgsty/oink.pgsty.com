---
title: Infographic
linkTitle: Infographic
description: "Turn a title and a short list of items into a flow, timeline, funnel, grid or hierarchy graphic with an `infographic` fence and an AntV template."
weight: 160
search_keywords: [Infographic, AntV, flow, timeline, funnel, template]
---

An infographic turns a short list into a picture of its structure: three
steps in a row, five years on a timeline, stages that narrow like a funnel, a
two-level hierarchy. You write the title and the items as plain data in an
`infographic` fence, name one of the AntV templates on the first line, and the
browser draws it; on GitHub the fence stays readable as text.

Reach for an infographic when the shape of the information is the message.
When readers need axes and exact numbers, use [ECharts](/docs/components/echarts/);
for a flow with conditions and branches, use [Mermaid](/docs/components/mermaid/).

## Shortest form {#minimal}

The first line is `infographic <template>`, followed by a `data` block with a
`title` and an `items` list in which every item has at least a `label`.

````markdown {title="Source"}
```infographic
infographic list-row-simple-horizontal-arrow
data
  title Upgrading to a new PostgreSQL major version
  items
    - label Back up
      desc Take a base backup and prove it restores
    - label Upgrade
      desc Run pg_upgrade on a replica first
    - label Switch over
      desc Promote the upgraded node, retire the old one
```
````

```infographic
infographic list-row-simple-horizontal-arrow
data
  title Upgrading to a new PostgreSQL major version
  items
    - label Back up
      desc Take a base backup and prove it restores
    - label Upgrade
      desc Run pg_upgrade on a replica first
    - label Switch over
      desc Promote the upgraded node, retire the old one
```

Indentation defines the structure, two spaces per level. Keep labels to a word
or two and put the explanation in `desc`, because long labels get squeezed or
cut off on a phone.

## Timelines {#timeline}

The `sequence-timeline-*` templates place items along a time axis: `label` is
the point in time and `desc` the event.

````markdown {title="Source"}
```infographic {height="420px"}
infographic sequence-timeline-simple
data
  title The last five PostgreSQL major versions
  items
    - label 2021
      desc 14: another round of parallel query and logical replication work
    - label 2022
      desc 15: the MERGE statement
    - label 2023
      desc 16: logical replication from a standby
    - label 2024
      desc 17: incremental backup and JSON_TABLE
    - label 2025
      desc 18: the asynchronous IO subsystem
```
````

```infographic {height="420px"}
infographic sequence-timeline-simple
data
  title The last five PostgreSQL major versions
  items
    - label 2021
      desc 14: another round of parallel query and logical replication work
    - label 2022
      desc 15: the MERGE statement
    - label 2023
      desc 16: logical replication from a standby
    - label 2024
      desc 17: incremental backup and JSON_TABLE
    - label 2025
      desc 18: the asynchronous IO subsystem
```

## Funnels {#funnel}

`sequence-funnel-simple` draws stages that narrow, such as the path from a
first visit to production use.

````markdown {title="Source"}
```infographic {height="420px"}
infographic sequence-funnel-simple
data
  title From first visit to production
  items
    - label Visited
      desc Landed on any page of the site
    - label Read Get started
      desc Opened the tutorial
    - label Installed
      desc Ran the installer on a test machine
    - label First cluster
      desc Created a cluster and connected to it
    - label In production
      desc Serves real traffic
```
````

```infographic {height="420px"}
infographic sequence-funnel-simple
data
  title From first visit to production
  items
    - label Visited
      desc Landed on any page of the site
    - label Read Get started
      desc Opened the tutorial
    - label Installed
      desc Ran the installer on a test machine
    - label First cluster
      desc Created a cluster and connected to it
    - label In production
      desc Serves real traffic
```

## Grid cards {#grid}

When the items have no order, `list-grid-*` lays them out as a grid of cards
instead of a sequence. A `desc` under `data` adds a subtitle.

````markdown {title="Source"}
```infographic {height="380px"}
infographic list-grid-compact-card
data
  title Four ways to install
  desc Pick the one that matches how you already run servers
  items
    - label Packages
      desc RPM and DEB from the project repository
    - label Containers
      desc One image per major version
    - label Ansible
      desc Playbooks that build whole clusters
    - label Source
      desc Build with your own flags
```
````

```infographic {height="380px"}
infographic list-grid-compact-card
data
  title Four ways to install
  desc Pick the one that matches how you already run servers
  items
    - label Packages
      desc RPM and DEB from the project repository
    - label Containers
      desc One image per major version
    - label Ansible
      desc Playbooks that build whole clusters
    - label Source
      desc Build with your own flags
```

## Items with values {#values}

Add `value` to an item for templates that show proportions, such as pies, doughnuts, or progress displays.

````markdown {title="Source"}
```infographic {height="400px"}
infographic chart-pie-donut-plain-text
data
  title How the 29 shortcodes break down
  items
    - label Core components
      value 14
    - label Book numbering and indexes
      value 10
    - label Releases and downloads
      value 3
    - label OpenAPI
      value 2
```
````

```infographic {height="400px"}
infographic chart-pie-donut-plain-text
data
  title How the 29 shortcodes break down
  items
    - label Core components
      value 14
    - label Book numbering and indexes
      value 10
    - label Releases and downloads
      value 3
    - label OpenAPI
      value 2
```

## Hierarchy and hand-drawn style {#hierarchy-and-theme}

Nest items with `children`. `hierarchy-mindmap-*` displays two levels of structure.
A top-level `theme` block sets the appearance. `type` accepts `light`, `dark`, or `hand-drawn`.

````markdown {title="Source"}
```infographic {height="320px"}
infographic hierarchy-mindmap-level-gradient-compact-card
theme
  type hand-drawn
data
  root
    label Theme repository
    children
      - label layouts
        desc templates
        children
          - label _markup
            desc render hooks
          - label _partials
            desc shell and helpers
      - label assets
        desc resources
        children
          - label scss
            desc tokens and component styles
          - label js
            desc browser runtimes
          - label third_party
            desc libraries shipped with the theme
```
````

```infographic {height="320px"}
infographic hierarchy-mindmap-level-gradient-compact-card
theme
  type hand-drawn
data
  root
    label Theme repository
    children
      - label layouts
        desc templates
        children
          - label _markup
            desc render hooks
          - label _partials
            desc shell and helpers
      - label assets
        desc resources
        children
          - label scss
            desc tokens and component styles
          - label js
            desc browser runtimes
          - label third_party
            desc libraries shipped with the theme
```

`theme` is part of the DSL, not a fence attribute. It does not follow the site's color scheme.
A diagram with `type dark` stays dark on light pages. Check contrast in both modes.

## Picking a template {#templates}

Template names read `structure-variant`, and each structure comes in several
visual variants. The common families:

| Structure prefix | What it expresses | Example |
| --- | --- | --- |
| `list-row-*` `list-column-*` | Items in a row or a column | `list-row-simple-horizontal-arrow` |
| `list-grid-*` | A grid, no order between items | `list-grid-compact-card` `list-grid-badge-card` |
| `list-pyramid-*` `sequence-funnel-*` | Narrowing stages | `sequence-funnel-simple` |
| `sequence-timeline-*` `sequence-roadmap-vertical-*` | Timelines and roadmaps | `sequence-timeline-simple` |
| `sequence-steps-*` `sequence-snake-steps-*` | Ordered steps | `sequence-steps-simple` |
| `compare-binary-horizontal-*` `compare-quadrant-*` | Binary comparison and quadrants | `compare-binary-horizontal-simple-vs` |
| `hierarchy-mindmap-*` `hierarchy-structure-*` | Hierarchy, with `children` | `hierarchy-mindmap-level-gradient-compact-card` |
| `chart-pie-*` `chart-bar-*` `chart-column-*` | Illustrative charts, with `value` | `chart-pie-donut-plain-text` |
| `relation-network-*` `relation-dagre-flow` | Networks and flows, with `relations` | `relation-dagre-flow` |

Pick the simplest form that shows the relationship. The
[AntV Infographic gallery](https://infographic.antv.vision/gallery) shows every
template; the names match the version bundled with the theme.

## Output {#outputs}

| Output | Shape |
| --- | --- |
| HTML | A canvas container inside `<div class="td-infographic">` plus the DSL; the local AntV runtime draws the SVG |
| Print | No diagram; the DSL source inside `<pre class="td-infographic-source">` |
| Markdown | The `infographic` fence and its DSL, kept as written |
| RSS | Same as print — source only |

Explain the diagram's information in prose. Print and RSS include only the DSL source.

## Parameter reference {#reference}

The fence attribute line (```` ```infographic {…} ````):

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `height` | `auto` or a CSS length | `auto` | A non-negative number plus `px` `rem` `em` `vh` `vw` `%`; anything else fails the build |
| `full` | bool | `false` | `true` drops the reading-column limit |
| `class` | space-separated classes | — | Passed through to the container |
{.fields meta="type default"}

Hugo removes `on*` before rendering. An unknown attribute stops the build. A `style` attribute that reaches the fence also stops it. An empty fence stops the build.

The DSL's top-level keys (AntV's, not the theme's):

| Key | Description |
| --- | --- |
| `infographic` / `template` | The template name, on the first line |
| `data` | `title`, `desc`, `items` (or `sequences`, `compares`, `nodes`, `values`, `relations`, `root`, depending on the structure), `order` |
| `theme` | `type` (`light` / `dark` / `hand-drawn`), `palette`, `colorPrimary`, `stylize` … |
| `width` / `height` | Canvas size at the DSL level; usually left to the fence's `height` |
| `design` | Per-part tuning; rarely needed |
{.fields}

Each entry under `items` accepts `label`, `desc`, `value`, `icon`, `children`,
`group` and `id`. The DSL is defined by the
[AntV Infographic documentation](https://infographic.antv.vision/learn); the
version shipped with the theme and its checksum are recorded in the theme's
`VENDOR.json`.

## Limits {#limits}

- A wrong template name does not fail the build: Hugo checks the fence
  attributes only, the DSL is parsed by the browser runtime, and a missing
  template shows a line of error text in the container. Check the page after
  changing a template name.
- No colour-scheme awareness: `theme` lives in the DSL, so check contrast in
  both modes.
- Print and RSS carry the DSL only, so the conclusion belongs in the prose.
- SVG is not a semantic structure: the order a screen reader gets is not
  necessarily the visual order. Prefer headings, lists and tables when they can
  say it.
- Keep labels short: long text is truncated or squeezed on a narrow screen, so
  check at phone width after editing.

## Related {#related}

- [ECharts](/docs/components/echarts/) — when you need axes and exact numbers
- [Steps](/docs/components/steps/) — when the reader has to follow the procedure
- [Cards](/docs/components/cards/) — a grid of clickable entry points
- [Mermaid](/docs/components/mermaid/) — flows with branches and conditions

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/components/infographic.md)
