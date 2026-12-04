---
title: Fields 与 Field
linkTitle: "参数表"
description: 使用响应式语义 HTML 描述配置、参数、属性与响应字段。
weight: 40
---

`fields` 与 `field`
子项用于记录具名值及其元数据。组件使用响应式定义列表，而不是固定宽度的大表格，因此长名称和长描述在窄屏上仍然可用。

## 适用场景 {#when-to-use}

Fields 适合配置键、命令或 API 参数、对象属性与响应字段。如果读者需要按相同列横向比较大量条目，请使用普通 Markdown 表格；如果条目表达的是步骤而不是定义，请使用正文。

## 快速开始 {#quick-start}

### 源码 {#source}

```go-html-template
{{</* fields label="搜索配置" */>}}
  {{</* field name="offlineSearch" type="boolean" required=true default=true */>}}
  构建 **本地** 搜索索引与命令面板。
  {{</* /field */>}}

  {{</* field name="offlineSearchMaxResults" type="integer" default=10 */>}}
  限制可见结果数量。
  {{</* /field */>}}
{{</* /fields */>}}
```

### 渲染结果 {#rendered-result}

<!-- prettier-ignore-start -->

{{< fields label="搜索配置" >}}
  {{< field name="offlineSearch" type="boolean" required=true default=true >}}
  构建 **本地** 搜索索引与命令面板。
  {{< /field >}}
  {{< field name="offlineSearchMaxResults" type="integer" default=10 >}}
  限制可见结果数量，同时保留键盘导航能力。
  {{< /field >}}
  {{< field name="searchPlaceholder" type="string" default="" >}}
  设置可选占位文字。空字符串默认值仍然会明确显示。
  {{< /field >}}
  {{< field name="theme.components.media.previewMaximumWidthInCharacters" type="string" default="auto" >}}
  这个刻意加长的字段名用于演示正常换行，而不会撑宽页面。
  {{< /field >}}
{{< /fields >}}

<!-- prettier-ignore-end -->

描述可以使用 Markdown，包括链接、强调、行内代码与列表。每段描述应保持独立完整，因为 Markdown 输出会把它放在对应元数据下方。

## Fields 参数 {#fields-parameters}

<!-- prettier-ignore-start -->

{{< fields label="fields 参数" >}}
  {{< field name="label" type="string" >}}
  与完整定义列表关联的非空可见标签。
  {{< /field >}}
{{< /fields >}}

<!-- prettier-ignore-end -->

容器至少要有一个直接 `field` 子项。直接放在 `fields`
中的普通文字或其他短代码会让构建停止。

## Field 参数 {#field-parameters}

<!-- prettier-ignore-start -->

{{< fields label="field 参数" >}}
  {{< field name="name" type="string" required=true >}}
  标识字段的非空字符串。
  {{< /field >}}
  {{< field name="type" type="string" >}}
  非空类型标签，例如 `boolean`、`string[]` 或 `duration`。
  {{< /field >}}
  {{< field name="required" type="boolean" default=false >}}
  为 true 时添加字面量 `required` 标记，该标记不做本地化。
  {{< /field >}}
  {{< field name="default" type="scalar" >}}
  字符串、布尔值、整数或浮点数；`false`、`0` 与 `""` 都会保留。
  {{< /field >}}
{{< /fields >}}

<!-- prettier-ignore-end -->

每个 `field` 还必须包含非空正文，并且必须是 `fields`
的直接子项。参数名称与类型在构建时校验，未知参数会被视为错误。

## 语义与回退 {#semantics-and-fallback}

HTML 使用 `dl`、`dt` 与 `dd`。每个条目上下两行：第一行是字段名，随后依次是
`type`、`required` 与 `default`
标记，描述在下一行；条目之间以细分隔线分隔。`required` 与 `default`
标记在所有语言下都保持英文原文。可选标签会为辅助技术命名整个定义列表。Markdown 输出为带缩进的项目列表，名称、类型与默认值使用代码格式；打印与 RSS 保留所有定义。组件不会加载 JavaScript。

## 有意保留的边界 {#deliberate-limits}

第一版不实现 `kind`、`deprecated`、`since`、`location`
或字段级链接，也不会在 Hugo 内解析 TypeScript 或 API
schema。将来可以由外部生成器输出这些短代码，把编译器与 schema 运行时留在主题之外，同时保持当前输出契约。

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/components/fields.zh.md)
