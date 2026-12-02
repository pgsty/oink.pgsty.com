---
title: Mermaid
linkTitle: Mermaid
description: 用 `mermaid` 围栏把文本写成流程图、时序图、甘特图、类图与状态图，本地渲染、跟随深浅色、diff 友好。
weight: 110
search_keywords: [Mermaid, 流程图, 时序图, 甘特图, 类图, ER 图, 状态图, flowchart, sequence, gantt, classDiagram, erDiagram, stateDiagram, 图表]
aliases:
  - /docs/components/diagrams/
---

`mermaid` 围栏用几行文本画出流程图、时序图、甘特图、类图、ER 图或状态图。图以文本形式写在页面里，改动在评审时是一段看得懂的 diff，站内搜索也能搜到图里的文字，这些都是截图做不到的。Mermaid 引擎随主题提供，在读者浏览器里渲染，图的内容不会经过任何外部服务。需要像素级控制的示意图，画成 SVG 后按[图片](/zh/docs/components/image/)插入。

## 最简例子 {#minimal}

````markdown {title="源码"}
```mermaid
flowchart LR
  app["应用"] --> pool["PgBouncer"]
  pool --> primary[("主库")]
  primary -->|流复制| replica[("从库")]
```
````

```mermaid
flowchart LR
  app["应用"] --> pool["PgBouncer"]
  pool --> primary[("主库")]
  primary -->|流复制| replica[("从库")]
```

不需要任何开关，把围栏语言写成 `mermaid` 即可。只有包含这种围栏的页面才加载 Mermaid 运行时，而且无论页面里有几张图，都只加载一次。

## 时序图 {#sequence}

`sequenceDiagram` 描述参与者之间按时间发生的消息，适合说明请求链路与加载顺序。

````markdown {title="源码"}
```mermaid
sequenceDiagram
  autonumber
  participant 读者 as 读者浏览器
  participant CDN as 静态托管
  participant JS as 页面脚本包
  读者->>CDN: GET /zh/docs/components/mermaid/
  CDN-->>读者: HTML（含 <pre class="mermaid">）
  读者->>CDN: GET 本页的脚本包
  CDN-->>读者: mermaid.min.js
  JS->>JS: 把围栏源码渲染成 SVG
  Note over JS: 未使用的运行时不下载
```
````

```mermaid
sequenceDiagram
  autonumber
  participant 读者 as 读者浏览器
  participant CDN as 静态托管
  participant JS as 页面脚本包
  读者->>CDN: GET /zh/docs/components/mermaid/
  CDN-->>读者: HTML（含 <pre class="mermaid">）
  读者->>CDN: GET 本页的脚本包
  CDN-->>读者: mermaid.min.js
  JS->>JS: 把围栏源码渲染成 SVG
  Note over JS: 未使用的运行时不下载
```

## 甘特图 {#gantt}

`gantt` 在时间轴上画区间。下面是 PostgreSQL 各大版本从发布日算起的五年社区支持期，`1825d` 即五年。

````markdown {title="源码"}
```mermaid
gantt
  title PostgreSQL 大版本的五年社区支持期
  dateFormat YYYY-MM-DD
  axisFormat %Y
  section PG 15
  发布于 2022-10-13 :2022-10-13, 1825d
  section PG 16
  发布于 2023-09-14 :2023-09-14, 1825d
  section PG 17
  发布于 2024-09-26 :2024-09-26, 1825d
  section PG 18
  发布于 2025-09-25 :active, 2025-09-25, 1825d
```
````

```mermaid
gantt
  title PostgreSQL 大版本的五年社区支持期
  dateFormat YYYY-MM-DD
  axisFormat %Y
  section PG 15
  发布于 2022-10-13 :2022-10-13, 1825d
  section PG 16
  发布于 2023-09-14 :2023-09-14, 1825d
  section PG 17
  发布于 2024-09-26 :2024-09-26, 1825d
  section PG 18
  发布于 2025-09-25 :active, 2025-09-25, 1825d
```

## 类图与 ER 图 {#class-and-er}

`classDiagram` 画类型、成员以及它们之间的关系，`erDiagram` 画实体与基数。解释数据模型时，一张图往往比一段文字快得多。

````markdown {title="源码"}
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
  Cluster "1" --> "1..*" Instance : 运行于
  Cluster "1" --> "0..*" Database : 承载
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
  Cluster "1" --> "1..*" Instance : 运行于
  Cluster "1" --> "0..*" Database : 承载
```

````markdown {title="源码"}
```mermaid
erDiagram
  pg_database ||--o{ pg_namespace : "包含模式"
  pg_namespace ||--o{ pg_class : "包含关系"
  pg_class ||--o{ pg_attribute : "包含列"
  pg_class ||--o{ pg_index : "被索引"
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
  pg_database ||--o{ pg_namespace : "包含模式"
  pg_namespace ||--o{ pg_class : "包含关系"
  pg_class ||--o{ pg_attribute : "包含列"
  pg_class ||--o{ pg_index : "被索引"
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

## 状态图 {#state}

`stateDiagram-v2` 画状态以及触发状态迁移的事件。下面是高可用集群里一个 PostgreSQL 实例会经历的几种角色。

````markdown {title="源码"}
```mermaid
stateDiagram-v2
  [*] --> 初始化
  初始化 --> 从库 : 基础备份恢复完成
  从库 --> 主库 : 故障切换后被提升
  主库 --> 从库 : 用 pg_rewind 重新加入
  从库 --> 延迟 : 复制延迟超过 1 GB
  延迟 --> 从库 : 追上进度
  从库 --> [*] : 下线
```
````

```mermaid
stateDiagram-v2
  [*] --> 初始化
  初始化 --> 从库 : 基础备份恢复完成
  从库 --> 主库 : 故障切换后被提升
  主库 --> 从库 : 用 pg_rewind 重新加入
  从库 --> 延迟 : 复制延迟超过 1 GB
  延迟 --> 从库 : 追上进度
  从库 --> [*] : 下线
```

## 单张图的标题与配置 {#per-diagram-config}

围栏正文最前面可以写 Mermaid 自己的 YAML 头（它属于这张图，不是 Hugo 的 front matter）。`title` 给图加标题，`config` 只覆盖这一张图的 Mermaid 配置。不要在这里写 `config.theme`：写了它的图不再跟随读者的深浅色模式。

````markdown {title="源码"}
```mermaid
---
title: 选择恢复来源
config:
  flowchart:
    curve: linear
---
flowchart TD
  Loss[数据丢失] --> When{要恢复到什么时候？}
  When -->|最新状态| Promote[提升一个从库]
  When -->|某个时间点| PITR[基础备份加 WAL 重放]
  When -->|单张表| Dump[从 pg_dump 恢复这张表]
```
````

```mermaid
---
title: 选择恢复来源
config:
  flowchart:
    curve: linear
---
flowchart TD
  Loss[数据丢失] --> When{要恢复到什么时候？}
  When -->|最新状态| Promote[提升一个从库]
  When -->|某个时间点| PITR[基础备份加 WAL 重放]
  When -->|单张表| Dump[从 pg_dump 恢复这张表]
```

## 深浅色 {#dark-mode}

页面初始化时主题读取当前配色模式：深色模式下用 Mermaid 的 `dark` 主题，浅色模式下用站点配置的主题。Mermaid 不支持重新初始化，读者切换配色时会 **重载整个页面**，图的配色随之更新。

因此不要把 Mermaid 图放进需要保留输入状态的页面，例如带表单的页面。

站点级默认写在 `hugo.yml` 里，键名小写，主题按 Mermaid 的默认配置匹配回正确的大小写：

```yaml {title="hugo.yml"}
params:
  mermaid:
    theme: neutral
    flowchart:
      diagrampadding: 6
```

完整键表见[配置总览](/zh/docs/customize/config/)，可用值以 [Mermaid 配置文档](https://mermaid.js.org/config/schema-docs/config.html)为准。

## 放进标签页与步骤 {#compose}

把相邻代码围栏合成标签页的 `tab` 属性，对 `mermaid` 围栏不起作用。要让读者在两张图之间切换，把它们放进 `tabs` shortcode。

````markdown {title="源码"}
{{</* tabs */>}}
{{</* tab label="物理复制" */>}}
```mermaid
flowchart LR
  Primary[主库] -->|WAL 流| R1[从库 1]
  Primary -->|WAL 流| R2[从库 2]
```
{{</* /tab */>}}
{{</* tab label="逻辑复制" */>}}
```mermaid
flowchart LR
  Publisher[发布端] -->|orders 表| Reporting[报表库]
  Publisher -->|products 表| Search[搜索索引]
```
{{</* /tab */>}}
{{</* /tabs */>}}
````

{{< tabs >}}
{{< tab label="物理复制" >}}
```mermaid
flowchart LR
  Primary[主库] -->|WAL 流| R1[从库 1]
  Primary -->|WAL 流| R2[从库 2]
```
{{< /tab >}}
{{< tab label="逻辑复制" >}}
```mermaid
flowchart LR
  Publisher[发布端] -->|orders 表| Reporting[报表库]
  Publisher -->|products 表| Search[搜索索引]
```
{{< /tab >}}
{{< /tabs >}}

`{{%/* steps */%}}` 里的每一步都是普通的页面 Markdown，同样可以放 `mermaid` 围栏，见[步骤](/zh/docs/components/steps/)。

## 输出形态 {#outputs}

| 输出 | 呈现 |
| --- | --- |
| HTML | `<pre class="mermaid">` + 本地 Mermaid 运行时，浏览器画成 SVG |
| 打印 | 与 HTML 相同：打印视图同样加载运行时，图会画出来 |
| Markdown | 原样保留 `mermaid` 围栏与它的源码 |
| RSS | 输出 `<pre class="mermaid">` 包着的图表源码，订阅端看到的是文本 |

## 参数参考 {#reference}

围栏属性：没有。`mermaid` 围栏不读属性行，写 `{height=…}`、`{class=…}` 之类既不生效也不报错；尺寸由图自身与容器宽度决定。

站点参数（`hugo.yml`）：

| 参数 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `params.mermaid` | map | 未设置 | 整个映射传给 Mermaid 的 `initialize()`；键名写小写，主题按 Mermaid 的大小写匹配回去 |
| `params.mermaid.theme` | string | Mermaid 默认 | 浅色模式下的主题；深色模式下被强制为 `dark` |
{.fields meta="type default"}

单张图的配置写在围栏正文最前面的 YAML 头里（`title`、`config`），属于 Mermaid 语法，不是主题参数。

## 使用限制 {#limits}

- 切换深浅色会重载页面：Mermaid 不支持重新初始化，主题在渲染正确与不刷新之间选择了前者。
- 图不能编号、不能缩放：Mermaid 输出的是内联 SVG，不是 `<img>`，`{#id num=}` 编号与图片缩放都不适用；需要编号时导出成图片，按[图片](/zh/docs/components/image/)的编号写法使用。
- 围栏属性无效：宽度在图里控制（`flowchart` 的方向、`classDiagram` 的布局），或者用 CSS。
- 语法错误只在浏览器里可见：Hugo 不解析 Mermaid 语法，写错的图在页面上显示 Mermaid 的报错框，构建照样通过，发布前要在浏览器里确认。
- RSS 订阅者只能看到源码：结论要写在正文里，不要只画在图上。

## 相关 {#related}

- [PlantUML](/zh/docs/components/plantuml/) — UML 更全，但需要一个渲染服务
- [思维导图](/zh/docs/components/markmap/) — 大纲式的层级图
- [ECharts](/zh/docs/components/echarts/) — 有数值的统计图
- [图片](/zh/docs/components/image/) — 手绘 SVG、需要编号与缩放的图

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/components/mermaid.zh.md)
