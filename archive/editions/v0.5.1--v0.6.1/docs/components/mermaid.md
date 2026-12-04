---
title: Mermaid
linkTitle: Mermaid
description: "Use a `mermaid` fence for flowcharts, sequence diagrams, Gantt charts, class diagrams, and state diagrams. Bundled Mermaid follows the color scheme; source diffs show changes."
weight: 110
search_keywords: [Mermaid, flowchart, sequence, gantt, classDiagram, erDiagram, stateDiagram, diagram]
aliases:
  - /docs/components/diagrams/
---

A `mermaid` fence turns a few lines of text into a flowchart, sequence
diagram, Gantt chart, class or ER diagram, or state diagram. Because the
diagram lives in the page as text, a change to it shows up in review as a
readable diff and site search finds the words in it, which a screenshot cannot
offer. The Mermaid engine ships with the theme and runs in the reader's
browser, so no external service sees your diagrams. When a picture needs
pixel-level control, draw it as SVG and add it as an
[image](/docs/components/image/).

## Shortest form {#minimal}

````markdown {title="Source"}
```mermaid
flowchart LR
  app["Application"] --> pool["PgBouncer"]
  pool --> primary[("Primary")]
  primary -->|streaming replication| replica[("Replica")]
```
````

```mermaid
flowchart LR
  app["Application"] --> pool["PgBouncer"]
  pool --> primary[("Primary")]
  primary -->|streaming replication| replica[("Replica")]
```

There is nothing to turn on: name the fence `mermaid`. Only pages that contain
such a fence load the Mermaid runtime, and they load it once however many
diagrams they hold.

## Sequence diagrams {#sequence}

`sequenceDiagram` describes messages between participants over time, which suits
request paths and load order.

````markdown {title="Source"}
```mermaid
sequenceDiagram
  autonumber
  participant Reader as Reader's browser
  participant CDN as Static hosting
  participant JS as Page script bundle
  Reader->>CDN: GET /docs/components/mermaid/
  CDN-->>Reader: HTML (containing <pre class="mermaid">)
  Reader->>CDN: GET this page's bundle
  CDN-->>Reader: mermaid.min.js
  JS->>JS: render the fence source into SVG
  Note over JS: runtimes the page never used are not downloaded
```
````

```mermaid
sequenceDiagram
  autonumber
  participant Reader as Reader's browser
  participant CDN as Static hosting
  participant JS as Page script bundle
  Reader->>CDN: GET /docs/components/mermaid/
  CDN-->>Reader: HTML (containing <pre class="mermaid">)
  Reader->>CDN: GET this page's bundle
  CDN-->>Reader: mermaid.min.js
  JS->>JS: render the fence source into SVG
  Note over JS: runtimes the page never used are not downloaded
```

## Gantt charts {#gantt}

`gantt` draws intervals on a time axis. This chart shows the five years of
community support each PostgreSQL major version receives from its release
date; `1825d` is five years.

````markdown {title="Source"}
```mermaid
gantt
  title Five-year community support per PostgreSQL major version
  dateFormat YYYY-MM-DD
  axisFormat %Y
  section PG 15
  released 2022-10-13 :2022-10-13, 1825d
  section PG 16
  released 2023-09-14 :2023-09-14, 1825d
  section PG 17
  released 2024-09-26 :2024-09-26, 1825d
  section PG 18
  released 2025-09-25 :active, 2025-09-25, 1825d
```
````

```mermaid
gantt
  title Five-year community support per PostgreSQL major version
  dateFormat YYYY-MM-DD
  axisFormat %Y
  section PG 15
  released 2022-10-13 :2022-10-13, 1825d
  section PG 16
  released 2023-09-14 :2023-09-14, 1825d
  section PG 17
  released 2024-09-26 :2024-09-26, 1825d
  section PG 18
  released 2025-09-25 :active, 2025-09-25, 1825d
```

## Class and ER diagrams {#class-and-er}

Use `classDiagram` for types, their members and how they relate, and
`erDiagram` for entities and cardinality; both explain a data model faster
than a paragraph can.

````markdown {title="Source"}
```mermaid
classDiagram
  class Cluster {
    +string name
    +int port
    +failover()
  }
  class Instance {
    +string host
    +string role
    +promote()
  }
  class Database {
    +string name
    +string owner
    +backup()
  }
  Cluster "1" --> "1..*" Instance : runs on
  Cluster "1" --> "0..*" Database : hosts
```
````

```mermaid
classDiagram
  class Cluster {
    +string name
    +int port
    +failover()
  }
  class Instance {
    +string host
    +string role
    +promote()
  }
  class Database {
    +string name
    +string owner
    +backup()
  }
  Cluster "1" --> "1..*" Instance : runs on
  Cluster "1" --> "0..*" Database : hosts
```

````markdown {title="Source"}
```mermaid
erDiagram
  pg_database ||--o{ pg_namespace : "contains schemas"
  pg_namespace ||--o{ pg_class : "contains relations"
  pg_class ||--o{ pg_attribute : "has columns"
  pg_class ||--o{ pg_index : "is indexed by"
  pg_class {
    oid oid PK
    name relname
    char relkind
  }
  pg_attribute {
    oid attrelid FK
    name attname
    smallint attnum
  }
```
````

```mermaid
erDiagram
  pg_database ||--o{ pg_namespace : "contains schemas"
  pg_namespace ||--o{ pg_class : "contains relations"
  pg_class ||--o{ pg_attribute : "has columns"
  pg_class ||--o{ pg_index : "is indexed by"
  pg_class {
    oid oid PK
    name relname
    char relkind
  }
  pg_attribute {
    oid attrelid FK
    name attname
    smallint attnum
  }
```

## State diagrams {#state}

`stateDiagram-v2` shows states and the events that move between them, here the
roles a PostgreSQL instance passes through in a high-availability cluster.

````markdown {title="Source"}
```mermaid
stateDiagram-v2
  [*] --> Provisioning
  Provisioning --> Replica : base backup restored
  Replica --> Primary : promoted after failover
  Primary --> Replica : rejoined with pg_rewind
  Replica --> Lagging : lag above 1 GB
  Lagging --> Replica : caught up
  Replica --> [*] : decommissioned
```
````

```mermaid
stateDiagram-v2
  [*] --> Provisioning
  Provisioning --> Replica : base backup restored
  Replica --> Primary : promoted after failover
  Primary --> Replica : rejoined with pg_rewind
  Replica --> Lagging : lag above 1 GB
  Lagging --> Replica : caught up
  Replica --> [*] : decommissioned
```

## Per-diagram title and configuration {#per-diagram-config}

Start the fence body with Mermaid's own YAML header (it belongs to the diagram,
not to Hugo's front matter). `title` captions the diagram, and `config`
overrides Mermaid settings for this diagram alone. Leave `config.theme` out:
a diagram that sets it no longer follows the reader's light or dark mode.

````markdown {title="Source"}
```mermaid
---
title: Choosing a restore source
config:
  flowchart:
    curve: linear
---
flowchart TD
  Loss[Data lost] --> When{Restore to when?}
  When -->|latest state| Promote[Promote a replica]
  When -->|a point in time| PITR[Base backup plus WAL replay]
  When -->|one table| Dump[Restore that table from pg_dump]
```
````

```mermaid
---
title: Choosing a restore source
config:
  flowchart:
    curve: linear
---
flowchart TD
  Loss[Data lost] --> When{Restore to when?}
  When -->|latest state| Promote[Promote a replica]
  When -->|a point in time| PITR[Base backup plus WAL replay]
  When -->|one table| Dump[Restore that table from pg_dump]
```

## Light and dark {#dark-mode}

The theme reads the current colour scheme when the page initializes: in dark
mode it uses Mermaid's `dark` theme, in light mode the theme the site
configured. Mermaid cannot be re-initialized, so switching the colour scheme
**reloads the whole page** and the diagrams come back in the new colours.

For that reason, keep Mermaid diagrams off pages that must preserve input
state — a page with a form, for instance.

Site-wide defaults go in `hugo.yml` with lowercase keys; the theme matches them
back to Mermaid's own casing:

```yaml {title="hugo.yml"}
params:
  mermaid:
    theme: neutral
    flowchart:
      diagrampadding: 6
```

The full key table is in
[Configuration](/docs/customize/config/); for accepted
values see the
[Mermaid configuration reference](https://mermaid.js.org/config/schema-docs/config.html).

## Inside tabs and steps {#compose}

The `tab` attribute that groups adjacent code fences into tabs does not apply
to `mermaid` fences. To let readers switch between two diagrams, put them in
the `tabs` shortcode.

````markdown {title="Source"}
{{</* tabs */>}}
{{</* tab label="Physical replication" */>}}
```mermaid
flowchart LR
  Primary -->|WAL stream| R1[Replica 1]
  Primary -->|WAL stream| R2[Replica 2]
```
{{</* /tab */>}}
{{</* tab label="Logical replication" */>}}
```mermaid
flowchart LR
  Publisher -->|orders table| Reporting[Reporting database]
  Publisher -->|products table| Search[Search index]
```
{{</* /tab */>}}
{{</* /tabs */>}}
````

{{< tabs >}}
{{< tab label="Physical replication" >}}
```mermaid
flowchart LR
  Primary -->|WAL stream| R1[Replica 1]
  Primary -->|WAL stream| R2[Replica 2]
```
{{< /tab >}}
{{< tab label="Logical replication" >}}
```mermaid
flowchart LR
  Publisher -->|orders table| Reporting[Reporting database]
  Publisher -->|products table| Search[Search index]
```
{{< /tab >}}
{{< /tabs >}}

A step of the `{{%/* steps */%}}` shortcode is ordinary page Markdown, so it can
hold a `mermaid` fence too; see [Steps](/docs/components/steps/).

## Output {#outputs}

| Output | Shape |
| --- | --- |
| HTML | `<pre class="mermaid">` plus the local Mermaid runtime; the browser draws the SVG |
| Print | Same as HTML: the print view loads the runtime too, so the diagrams are drawn |
| Markdown | The `mermaid` fence and its source, kept as written |
| RSS | The diagram source inside `<pre class="mermaid">` — subscribers see text |

## Parameter reference {#reference}

Fence attributes: none. A `mermaid` fence reads no attribute line; writing
`{height=…}` or `{class=…}` neither works nor errors. Size follows the diagram
itself and the container width.

Site parameters (`hugo.yml`):

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `params.mermaid` | map | unset | The whole map is passed to Mermaid's `initialize()`; write keys in lowercase and the theme matches them back to Mermaid's casing |
| `params.mermaid.theme` | string | Mermaid's default | The light-mode theme; dark mode forces `dark` |
{.fields meta="type default"}

Per-diagram configuration goes in the YAML header at the top of the fence body
(`title`, `config`). That is Mermaid syntax, not a theme parameter.

## Limits {#limits}

- Switching colour scheme reloads the page: Mermaid cannot be re-initialized,
  and the theme chose correct rendering over avoiding the reload.
- Diagrams cannot be numbered or zoomed: Mermaid emits inline SVG, not an
  `<img>`, so `{#id num=}` numbering and image zoom do not apply. Export to an
  image when you need a number and use the [image](/docs/components/image/)
  numbering.
- Fence attributes do nothing: control width inside the diagram (flowchart
  direction, class-diagram layout) or with CSS.
- Syntax errors show up only in the browser: Hugo does not parse Mermaid, so a
  broken diagram renders Mermaid's error box while the build still passes. Check
  in a browser before publishing.
- RSS subscribers see the source only: put the conclusion in the prose, not only
  in the picture.

## Related {#related}

- [PlantUML](/docs/components/plantuml/) — more complete UML, at the price of a rendering server
- [Markmap](/docs/components/markmap/) — outline-shaped hierarchies
- [ECharts](/docs/components/echarts/) — charts with numbers in them
- [Images](/docs/components/image/) — hand-drawn SVG, numbering and zoom

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/components/mermaid.md)
