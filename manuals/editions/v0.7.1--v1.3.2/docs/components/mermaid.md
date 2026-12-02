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

`sequenceDiagram` shows messages passing between participants over time, which
suits request paths, handshakes and retries.

````markdown {title="Source"}
```mermaid
sequenceDiagram
  autonumber
  participant App as Application
  participant Pool as PgBouncer
  participant DB as PostgreSQL
  App->>Pool: BEGIN
  Pool->>DB: borrow a server connection
  App->>Pool: UPDATE accounts
  Pool->>DB: forward the statement
  DB-->>App: UPDATE 1
  App->>Pool: COMMIT
  Pool->>DB: COMMIT
  Note over Pool,DB: transaction pooling returns the connection after COMMIT
```
````

```mermaid
sequenceDiagram
  autonumber
  participant App as Application
  participant Pool as PgBouncer
  participant DB as PostgreSQL
  App->>Pool: BEGIN
  Pool->>DB: borrow a server connection
  App->>Pool: UPDATE accounts
  Pool->>DB: forward the statement
  DB-->>App: UPDATE 1
  App->>Pool: COMMIT
  Pool->>DB: COMMIT
  Note over Pool,DB: transaction pooling returns the connection after COMMIT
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

Diagrams follow the reader's color scheme: dark mode draws them with Mermaid's
`dark` theme, light mode with the theme your site configures. Switching
redraws them in place without a reload, and each diagram keeps its height
while it redraws, so the text around it does not jump.

Set site-wide defaults under `params.mermaid` in lowercase; the theme matches
each key back to Mermaid's own casing.

```yaml {title="hugo.yml"}
params:
  mermaid:
    theme: neutral
    flowchart:
      diagrampadding: 6
```

The [Mermaid configuration reference](https://mermaid.js.org/config/schema-docs/config.html)
lists the accepted keys and values.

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

## Enlarging a diagram {#zoom}

Mermaid centers diagrams and scales them to fit the column. Wide sequence diagrams can shrink to about one third on phones.
Hover or focus a diagram to reveal its corner control. Open it to render it again at full size.
Drag to pan. Zoom with the wheel, a pinch, or `+` and `-`. Press `0` to reset and `Esc` to close.
If fitting would shrink a diagram below half size, it opens at 1:1 from its starting corner instead of as a thumbnail.
Zooming out can always show the complete diagram, regardless of size.
The viewer is bundled with the fence. It downloads nothing extra and needs no switch.

## Output {#outputs}

| Output | Shape |
| --- | --- |
| HTML | A `figure` holding an empty stage and the fence source as JSON; the page's Mermaid runtime draws the SVG into it |
| Print | The source inside `<pre class="td-mermaid-source">`, static — no runtime runs there |
| Markdown | The `mermaid` fence and its source, kept as written |
| RSS | The source inside `<pre class="td-mermaid-source">` — subscribers see text |

## Parameter reference {#reference}

Site parameters (`hugo.yml`):

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `params.mermaid` | map | unset | The whole map is passed to Mermaid's `initialize()`; write keys in lowercase and the theme matches them back to Mermaid's casing |
| `params.mermaid.theme` | string | Mermaid's default | The light-mode theme; dark mode always uses `dark` |
{.fields meta="type default"}

Settings for one diagram (`title`, `config`) go in the YAML header at the
start of the fence body; they are Mermaid keys, not theme parameters.

Fence attributes accept only `class`, `data-*` and `aria-*`, which land on the
diagram's `<figure>` for site CSS. Any other key, such as `height` or `align`,
warns and is ignored: the diagram's own content and the column width set its
size, and it is always centered.

## Limits {#limits}

- Mermaid emits inline SVG instead of `<img>`, so `{#id num=}` numbering does not apply.
  If you need numbering, export an image and use [image](/docs/components/image/) numbering.
- Fence attributes have no effect. Control width through diagram syntax, such as flowchart direction or class-diagram layout, or CSS.
  There is no alignment attribute. Diagrams are always centered.
- Syntax errors appear only in the browser because Hugo does not parse Mermaid.
  Invalid diagrams display an alert with the parse error and source, but the build still passes. Check the browser before publishing.
- RSS, Markdown, and Print include source instead of pictures. State conclusions in prose as well as in diagrams.

## Related {#related}

- [PlantUML](/docs/components/plantuml/) — more complete UML, at the price of a rendering server
- [Markmap](/docs/components/markmap/) — outline-shaped hierarchies
- [ECharts](/docs/components/echarts/) — charts with numbers in them
- [Images](/docs/components/image/) — hand-drawn SVG and numbering

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/components/mermaid.md)
