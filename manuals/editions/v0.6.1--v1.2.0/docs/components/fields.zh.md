---
title: 参数表
linkTitle: 参数表
description: 用一张普通表格加 `{.fields}` 记录配置项、命令参数与 API 字段：名称、类型、默认值、说明各就各位，窄屏不挤，每条都能单独链接。
weight: 60
search_keywords: [参数表, Fields, field, 配置项, 参数, API 字段, meta, type, required, default, 定义列表, 锚点]
---

参数表（Fields）专门用来记录具名的设置项：配置键、命令行参数、API 字段。每个名称独占一行，旁边用小标签标出类型、是否必填和默认值，说明文字在下方占满整行。这样即使说明很长，在手机上也不会被挤进窄窄的一列；每一条还有自己的锚点，可以把某一个参数的链接直接贴进 issue 或聊天里。

参数表适合参考资料。读者需要按同一批列横向比较很多行时，保留普通表格；内容是一串操作时，用[步骤](/zh/docs/components/steps/)。

## 最简例子 {#minimal}

写一张至少两列的管道表格，紧接着的下一行写 `{.fields}`。第一列是名称，最后一列是说明，中间各列都是元数据。

```markdown {title="源码"}
| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `offline_search` | boolean | `false` | 构建本地搜索索引并启用命令面板 |
| `offline_search_max_results` | integer | `10` | 搜索结果条数上限 |
| `page_width` | string | `normal` | 正文栏宽度，可选 `normal` `wide` `full` |
{.fields}
```

| 参数 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `offline_search` | boolean | `false` | 构建本地搜索索引并启用命令面板 |
| `offline_search_max_results` | integer | `10` | 搜索结果条数上限 |
| `page_width` | string | `normal` | 正文栏宽度，可选 `normal` `wide` `full` |
{.fields}

每个元数据单元格显示成「表头: 值」。主题不会揣测表头的含义，这里的 `类型` 只是一个标签；想要标准的类型、必填、默认值标签，用下一节的 `meta` 指定列的角色。单元格支持代码、强调、链接等行内 Markdown，空的元数据单元格不显示。

## 语义列 `meta=` {#meta}

`meta` 按顺序说明每一个中间列扮演什么角色：`type`（类型）、`required`（必填）、`default`（默认值），或者 `-`（保留表头当标签）。有了它，表格形态渲染出的标签与 shortcode 形态一致。

```markdown {title="源码"}
| 参数 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `baseURL` | string | 是 | | 站点地址，含子路径 |
| `title` | string | 是 | | 站点名，出现在顶栏与页签 |
| `defaultContentLanguage` | string | | `en` | 默认语言，决定无前缀路径属于哪种语言 |
{.fields meta="type required default"}
```

| 参数 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `baseURL` | string | 是 | | 站点地址，含子路径 |
| `title` | string | 是 | | 站点名，出现在顶栏与页签 |
| `defaultContentLanguage` | string | | `en` | 默认语言，决定无前缀路径属于哪种语言 |
{.fields meta="type required default"}

规则：

- `meta` 应为每一个中间列写一个角色，个数等于总列数减二；写多写少时告警并忽略
  `meta`，严格发布构建拒绝这条警告。
- `required` 列是「非空即真」：单元格里写「是」「yes」「✔」都一样，渲染出来的是不翻译的 `required` 标签；可选项留空就不显示，写「否」或 `no` 同样会被视为必填。
- `type` 与 `default` 单元格如果本身没有行内标记，会自动套上代码格式，与 shortcode 形态对齐。
- 三种语义标签按 `type`、`required`、`default` 的顺序显示，与列的顺序无关；`-` 列跟在后面，按列顺序排。

`-` 可以和语义角色混用，用来保留一列自定义标签：

```markdown {title="源码"}
| 环境变量 | 类型 | 作用域 | 说明 |
| --- | --- | --- | --- |
| `HUGO_MODULE_WORKSPACE` | string | 构建 | 指向 `go.work`，让主题从本地 checkout 解析 |
| `HUGO_ENV` | string | 构建 | 选择生产模式，OINK 为 CSS/JS 资源生成指纹；HTML 压缩使用 `--minify` |
{.fields meta="type -"}
```

| 环境变量 | 类型 | 作用域 | 说明 |
| --- | --- | --- | --- |
| `HUGO_MODULE_WORKSPACE` | string | 构建 | 指向 `go.work`，让主题从本地 checkout 解析 |
| `HUGO_ENV` | string | 构建 | 选择生产模式，OINK 为 CSS/JS 资源生成指纹；HTML 压缩使用 `--minify` |
{.fields meta="type -"}

## 标签与容器 ID {#caption-id}

`caption` 在列表上方显示一个标签，同时作为列表的无障碍名称；`id` 设置外层容器的 ID，方便从别处链接到整张表，或在站点 CSS 里单独设置样式。

```markdown {title="源码"}
| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `image_zoom` | boolean | `false` | 打开图片缩放 |
| `featured_image` | string | `none` | 文章题图模式：`none`、`banner`、`wash` 或 `hero` |
{.fields caption="params.ui" id="zoom-params" meta="type default"}
```

| 参数 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `image_zoom` | boolean | `false` | 打开图片缩放 |
| `featured_image` | string | `none` | 文章题图模式：`none`、`banner`、`wash` 或 `hero` |
{.fields caption="params.ui" id="zoom-params" meta="type default"}

## 每一条都能单独链接 {#anchors}

每个条目都有一个 `field-<名称>` 形式的锚点，鼠标悬停时名称旁边会出现链接图标。例如本页第一张表里的 `page_width` 就是 [#field-page_width](#field-page_width)。同一页的不同参数表使用相同名称时，第二个锚点加 `-2`，第三个加 `-3`（与重名标题的 `-1`、`-2` 不同）。

只有 HTML 会添加这些条目锚点。打印和 RSS 会合并多页内容，因此会省略条目 ID。

## shortcode 形态 {#shortcode}

表格单元格放不下段落、列表和代码块。说明需要这些内容时，改用 `fields` 与 `field` 两个 shortcode。

````markdown {title="源码"}
{{</* fields label="pig 命令常用参数" */>}}
{{</* field name="--config" type="path" required=true */>}}
配置文件路径。相对路径按当前工作目录解析。

如果同时设置了 `PIG_CONFIG` 环境变量，以命令行参数为准。
{{</* /field */>}}
{{</* field name="--log-level" type="string" default="info" */>}}
日志级别，从低到高：

- `debug`：打印每一次远程调用
- `info`：默认值
- `error`：只在失败时输出
{{</* /field */>}}
{{</* field name="--dry-run" type="boolean" default=false */>}}
只打印将要执行的动作，不做任何改动：

```bash
pig ext install pg_duckdb --dry-run
```
{{</* /field */>}}
{{</* /fields */>}}
````

{{< fields label="pig 命令常用参数" >}}
{{< field name="--config" type="path" required=true >}}
配置文件路径。相对路径按当前工作目录解析。

如果同时设置了 `PIG_CONFIG` 环境变量，以命令行参数为准。
{{< /field >}}
{{< field name="--log-level" type="string" default="info" >}}
日志级别，从低到高：

- `debug`：打印每一次远程调用
- `info`：默认值
- `error`：只在失败时输出
{{< /field >}}
{{< field name="--dry-run" type="boolean" default=false >}}
只打印将要执行的动作，不做任何改动：

```bash
pig ext install pg_duckdb --dry-run
```
{{< /field >}}
{{< /fields >}}

`required=true` 与 `default=false` 不要加引号，加了引号就成了字符串而不是布尔值。`default` 接受任何标量，`default=0` 与 `default=""` 都会如实显示，空字符串显示为 `""`；不写 `default` 就没有默认值标签。每个 `field` 必须有非空正文，并且直接放在 `fields` 里面。

## 两种形态的选择 {#which}

| 情况 | 用法 |
| --- | --- |
| 每条说明一句话，能放进表格单元格 | 表格 + `{.fields}` |
| 说明要分段、带列表或代码块 | `fields`/`field` shortcode |
| 读者需要按同一批列横向比较很多行 | 用普通表格，不转成参数表 |
| 内容是操作顺序 | 用[步骤](/zh/docs/components/steps/) |

放得下时优先用表格形态：它在 GitHub 上仍是一张可读的表，页面的 Markdown 输出也保留这张表。

## 输出形态 {#outputs}

| 输出 | 呈现 |
| --- | --- |
| HTML | `<div class="td-fields">` + 语义 `<dl>`；条目带 `#field-<名称>` 锚点与自链接 |
| 打印 | 完整定义列表，不带条目锚点 |
| Markdown | 表格形态保留源码表格；shortcode 形态输出「`名称` — 类型；required；default: 值」加缩进说明的项目符号列表 |
| RSS | 完整静态 `<dl>`，不带条目锚点 |

不加载任何脚本。

## 参数参考 {#reference}

表格属性行（写在表格下一行）：

| 参数 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `.fields` | 标记 | 无 | 必需；把表格渲染成参数表 |
| `meta` | 角色列表 | 无 | 空格分隔，取值 `type` `required` `default` `-`；个数等于中间列数；语义角色不可重复 |
| `caption` | 纯文本 | 无 | 可见标签，同时是列表的无障碍名称 |
| `id` | 标识符 | 无 | 外层容器的 ID |
| `class` | class 列表 | 无 | 透传给站点 CSS |
| `data-*` / `aria-*` | 字符串 | 无 | 透传 |
{.fields meta="type default"}

`fields` shortcode：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `label` | 非空字符串 | | 可见标签，作用同表格的 `caption` |
| `id` | 标识符 | | 外层容器 ID；不能含空白、引号、`<`、`>`、`&` |
| `class` / `data-*` / `aria-*` | 字符串 | | 与表格属性行同一套策略 |
{.fields meta="type required"}

`field` shortcode：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `name` | 非空字符串 | 是 | 字段名 |
| `type` | 非空字符串 | | 类型标签，如 `boolean` `string[]` `duration` |
| `required` | 布尔 | | `true` 时显示不翻译的 `required` 标签，默认 `false` |
| `default` | 标量 | | 字符串 / 布尔 / 整数 / 浮点；`false`、`0`、`""` 都会显示 |
{.fields meta="type required"}

## 使用限制 {#limits}

- 第一列必须非空，且在同一张表内唯一：重名或空名时告警并跳过该行，严格发布构建
  拒绝这条警告。
- `.fields` 不能与 `.matrix`、`.full-width`、`num` 组合，`meta` 不能用在没有 `.fields` 的表上。
- 表格单元格里放不下块内容：需要段落、列表、围栏就换 shortcode 形态。
- `required` 与 `default` 是不翻译的 API 词汇，在所有语言下都显示英文，它们是契约词，不是界面文案。
- 暂不支持 `kind`、`since`、`deprecated`、`location`、字段级链接与嵌套结构，也不会在构建时解析 TypeScript 或 OpenAPI schema。

## 相关 {#related}

- [表格](/zh/docs/components/table/) — 属性行的其它取值与互斥规则
- [配置总览](/zh/docs/customize/config/) — 站点参数全表就是用参数表写的
- [页面参数](/zh/docs/write/frontmatter/) — front matter 全表
- [步骤](/zh/docs/components/steps/) — 顺序动作不要写成参数表

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/components/fields.zh.md)
