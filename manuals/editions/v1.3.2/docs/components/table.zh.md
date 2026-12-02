---
title: 表格
linkTitle: 表格
description: 普通 GFM 表格加一行属性，就得到标题、兼容矩阵、参数表、编号表或标签页；宽表格自己横向滚动，不撑宽页面。
weight: 50
search_keywords: [表格, Table, matrix, 矩阵, full-width, 全宽, caption, 表格标题, 编号表, 横向滚动, GFM]
aliases:
  - /docs/components/tables/
---

表格就是普通的 GFM 管道表格，在 GitHub 和任何编辑器里都照常显示。OINK 补上长篇技术表格需要的东西：宽表格在自己的区域里横向滚动，不会把整页撑宽；表格下面再写一行属性，就能把它变成带标题的表、兼容矩阵、参数表、编号表，或者一组标签页中的一页。

GFM 没有合并单元格、排序和筛选，OINK 也不补这些。需要合并表头的数据，拆成两张表或改成矩阵通常更好读；单元格里要放多段文字或列表时，改用[参数表](/zh/docs/components/fields/)。

## 最简例子 {#minimal}

不写属性行就是一张普通表格。分隔行决定各列的对齐方式，表头单元格输出为 `th scope="col"`。

```markdown {title="源码"}
| 组件 | 端口 | 用途 |
| --- | :---: | --- |
| PostgreSQL | 5432 | 数据库 |
| Pgbouncer | 6432 | 连接池 |
| Patroni | 8008 | 高可用编排 |
```

| 组件 | 端口 | 用途 |
| --- | :---: | --- |
| PostgreSQL | 5432 | 数据库 |
| Pgbouncer | 6432 | 连接池 |
| Patroni | 8008 | 高可用编排 |

## 宽表格自己滚动 {#scroll}

比正文栏更宽的表格在自己的区域里横向滚动，手机上页面的其余部分不会跟着变宽。键盘用户用 Tab 进入这块区域，再用方向键滚动；读屏器按页面语言把它读作「可横向滚动的表格」。

```markdown {title="源码"}
| 集群 | 角色 | 版本 | 状态 | 延迟 | 连接数 | 大小 | 备份 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| pg-meta | primary | 18.1 | running | — | 42 | 12 GB | 2026-08-17 |
| pg-test | replica | 18.1 | streaming | 12 ms | 8 | 12 GB | 2026-08-17 |
```

| 集群 | 角色 | 版本 | 状态 | 延迟 | 连接数 | 大小 | 备份 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| pg-meta | primary | 18.1 | running | — | 42 | 12 GB | 2026-08-17 |
| pg-test | replica | 18.1 | streaming | 12 ms | 8 | 12 GB | 2026-08-17 |


技术表里的长标识符挤在一起时，把 `{.td-table--wide}` 紧贴最后一行。表格按内容分配列宽，读者可在表框内横向滚动。

## 题注 {#caption}

`{caption="…"}` 给表格加一个纯文本的可见 `<caption>`。它不给表格编号；需要「表 9-1」这样的编号时用 [`num`](#numbered)。

```markdown {title="源码"}
| 设置 | 取值 |
| --- | --- |
| 端口 | 5432 |
| 数据目录 | `/var/lib/pgsql/18/data` |
| 许可证 | PostgreSQL License |
{caption="全新 EL 9 节点上的 PostgreSQL 默认值"}
```

| 设置 | 值 |
| --- | --- |
| 端口 | 5432 |
| 数据目录 | `/var/lib/pgsql/18/data` |
| 许可证 | PostgreSQL License |
{caption="全新 EL 9 节点上的 PostgreSQL 默认值"}

## 兼容矩阵 {#matrix}

`{.matrix}` 用于「什么支持什么」的对照表。第一列成为行表头（`th scope="row"`），无论横向还是纵向滚动，表头行和第一列都固定不动，因此大矩阵深处的单元格也看得到自己属于哪一行哪一列。单元格默认居中，分隔行另写了对齐方式时以分隔行为准。✅ 与 ❌ 只是你自己输入的普通字符，主题不赋予它们任何含义。

```markdown {title="源码"}
| OS / PG | PG18 | PG17 | PG16 | PG15 | PG14 |
| --- | :---: | :---: | :---: | :---: | :---: |
| EL 9 | ✅ | ✅ | ✅ | ✅ | ✅ |
| EL 8 | ✅ | ✅ | ✅ | ✅ | ✅ |
| Debian 13 | ✅ | ✅ | ✅ | ❌ | ❌ |
| Ubuntu 24.04 | ✅ | ✅ | ✅ | ✅ | ❌ |
{.matrix}
```

| OS / PG | PG18 | PG17 | PG16 | PG15 | PG14 |
| --- | :---: | :---: | :---: | :---: | :---: |
| EL 9 | ✅ | ✅ | ✅ | ✅ | ✅ |
| EL 8 | ✅ | ✅ | ✅ | ✅ | ✅ |
| Debian 13 | ✅ | ✅ | ✅ | ❌ | ❌ |
| Ubuntu 24.04 | ✅ | ✅ | ✅ | ✅ | ❌ |
{.matrix}

## 用整个画布 {#full-width}

`{.full-width}` 让表格越出正文栏，占满文章的全部宽度。列多而每列都短、否则就要横向滚动的表格适合用它。

```markdown {title="源码"}
| 语言 | 代码 | 侧栏 | 搜索 | 目录 | 打印 | 状态 |
| --- | --- | --- | --- | --- | --- | --- |
| 简体中文 | `zh` | ✅ | ✅ | ✅ | ✅ | 已审校 |
| English | `en` | ✅ | ✅ | ✅ | ✅ | 已审校 |
{.full-width}
```

| 语言 | 代码 | 侧栏 | 搜索 | 目录 | 打印 | 状态 |
| --- | --- | --- | --- | --- | --- | --- |
| 简体中文 | `zh` | ✅ | ✅ | ✅ | ✅ | 已审校 |
| English | `en` | ✅ | ✅ | ✅ | ✅ | 已审校 |
{.full-width}

## 参数表 {#fields}

`{.fields}` 把表格渲染成定义列表：第一列是名称，最后一列是说明，中间各列是元数据。配置项、命令参数、API 字段都适合这种形态，完整写法见[参数表](/zh/docs/components/fields/)。

```markdown {title="源码"}
| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `offline_search` | boolean | `false` | 构建本地搜索索引 |
| `page_width` | string | `normal` | 正文栏宽度 |
{.fields meta="type default"}
```

| 参数 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `offline_search` | boolean | `false` | 构建本地搜索索引 |
| `page_width` | string | `normal` | 正文栏宽度 |
{.fields meta="type default"}

## 编号表 {#numbered}

书籍和长篇手册按编号引用表格。加上 `num`，再按需写 `#id` 与 `caption`：表格会被包进一个 `<figure>`，带有按页面语言显示的「表 N.」标签，可以被 `xref` 引用，并进入全书的表格目录。编号由你决定，主题不自动计数；`id` 缺省为 `tbl-<num>`。

```markdown {title="源码"}
| 隔离级别 | 脏读 | 不可重复读 | 幻读 |
| --- | --- | --- | --- |
| 读已提交 | 否 | 是 | 是 |
| 可重复读 | 否 | 否 | 是 |
| 可串行化 | 否 | 否 | 否 |
{#tbl-iso num="9-1" caption="PostgreSQL 各隔离级别允许的异象"}

参见 {{</* xref tbl="9-1" anchor="tbl-iso" */>}}。
```

| 隔离级别 | 脏读 | 不可重复读 | 幻读 |
| --- | --- | --- | --- |
| 读已提交 | 否 | 是 | 是 |
| 可重复读 | 否 | 否 | 是 |
| 可串行化 | 否 | 否 | 否 |
{#tbl-iso num="9-1" caption="PostgreSQL 各隔离级别允许的异象"}

参见 {{< xref tbl="9-1" anchor="tbl-iso" />}}。

## 表格做成标签页 {#tabs}

连着的表格加 `{tab="…"}` 就组成一组标签页，规则与相邻围栏一致：第一张表上的 `group` 启用 hash、同步与持久化，此后每张表都要 `value`。完整规则见[标签页](/zh/docs/components/tabs/)。

```markdown {title="源码"}
| 目录 | 内容 |
| --- | --- |
| `content/` | 页面 |
| `data/` | 首页与发布数据 |
{tab="内容" group="repo-layout" value="content"}

| 目录 | 内容 |
| --- | --- |
| `assets/` | SSCSS 与图片资源 |
| `static/` | 原样拷贝的文件 |
{tab="资源" value="assets"}
```

| 目录 | 内容 |
| --- | --- |
| `content/` | 页面 |
| `data/` | 首页与发布数据 |
{tab="内容" group="repo-layout" value="content"}

| 目录 | 内容 |
| --- | --- |
| `assets/` | SSCSS 与图片资源 |
| `static/` | 原样拷贝的文件 |
{tab="资源" value="assets"}

## 输出形态 {#outputs}

| 输出 | 呈现 |
| --- | --- |
| HTML | `<div class="td-table-scroll">` 可聚焦滚动区 + `<table>`；矩阵与全宽是这个包装器上的修饰 class |
| 打印 | 保留完整静态内容；浏览器预览提供可键盘滚动的区域，打印媒体样式在实际打印时展开区域 |
| Markdown | 原样输出源码表格与属性行 |
| RSS | 完整静态表格 |

表格不加载任何脚本。

## 参数参考 {#reference}

表格下一行的属性行：

| 参数 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `.full-width` | 标记 | 无 | 越出正文栏宽，占满文章画布 |
| `.matrix` | 标记 | 无 | 第一列作行表头，表头与首列吸附，其余单元格居中 |
| `.fields` | 标记 | 无 | 渲染成定义列表，见[参数表](/zh/docs/components/fields/) |
| `caption` | 纯文本 | 无 | 可见表格标题；在 `.fields` 上是列表的标签 |
| `meta` | 角色列表 | 无 | 命名 `.fields` 中间列的语义，取值 `type` `required` `default` `-`；必须与 `.fields` 同用 |
| `#id` | 标识符 | 有 `num` 时为 `tbl-<num>` | `[A-Za-z][A-Za-z0-9_.:-]*`；写在 `<table>`（编号表则写在 `<figure>`）上 |
| `num` | 字符串 | 无 | `[0-9A-Za-z.-]+`；注册为 Book 表目标，标题前加「表 N.」 |
| `tab` / `group` / `value` | 见[标签页](/zh/docs/components/tabs/) | 无 | 相邻表格组成标签页 |
| `class` | class 列表 | 无 | 站点 CSS 用，原样留在 `<table>` 上 |
| `data-*` / `aria-*` | 字符串 | 无 | 透传 |
{.fields meta="type default"}

Hugo 在渲染前移除 `on*`。属性行上的 `style` 或未知键会触发告警并被忽略。

## 使用限制 {#limits}

- 互斥规则：`.fields` 不能和 `.matrix`、`.full-width` 或 `num` 一起用；`num` 与 `tab` 互斥；`group`/`value` 需要 `tab`；`meta` 需要 `.fields`。
- 属性行必须紧贴表格：中间空一行，它就变成正文里一段可见的花括号。Markdown 格式化工具常移动这一行，把它包进 `<!-- prettier-ignore-start -->` / `<!-- prettier-ignore-end -->`。
- 没有合并单元格、没有排序、没有筛选：GFM 管道表格能表达的就是全部。需要合并表头的复杂表请拆成两张表或改成一张矩阵。
- 单元格里放不下块内容：多段说明、列表、围栏要用 `fields`/`field` shortcode。
- `.matrix` 的居中由 CSS 实现：分隔行里写了对齐就以分隔行为准。

## 相关 {#related}

- [参数表](/zh/docs/components/fields/) — `{.fields}` 的完整写法
- [标签页](/zh/docs/components/tabs/) — 相邻表格组成标签页
- [书籍出版](/zh/docs/write/book/) — 编号表、交叉引用与表格目录
- [代码块](/zh/docs/components/code/) — 属性写在信息行而不是下一行

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/components/table.zh.md)
