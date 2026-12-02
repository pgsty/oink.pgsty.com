---
title: "组件"
linkTitle: 组件
description: 写文档时可用的全部组件，一个组件一页，例子由浅入深，参数表在页尾。
weight: 40
icon: fa-solid fa-cubes
search_keywords: [组件, components, 速查, cheatsheet, Markdown 语法, shortcode, 原生形态]
cascade:
  categories: [组件]
---

文档页面光有段落是不够的：一条读者绝不能跳过的警告、三个平台各自的安装命令、一张架构图、一张统计图、一段终端录像，这些都靠组件来写。多数组件就是普通 Markdown 加一行属性，源码在 GitHub 上照样清晰可读，Hugo 构建站点时再由主题渲染成完整的样子。先在下表里挑一个；每个组件页都以最短的源码和渲染结果开头，接着是各种变化，最后是全部参数。[组件呈现](/zh/docs/components/presentation/)把最常用的几种放在各个视觉预设下并排对照。

## 速查表 {#cheatsheet}

「形态」列的取值：原生 = Markdown 语法加属性行；围栏 = 带语言标记的代码围栏；shortcode = `{{</* … */>}}`。「运行时」列说明这个组件是否往页面上下发 JavaScript。

| 组件 | 一句话 | 最短写法 | 形态 | 运行时 |
| --- | --- | --- | --- | --- |
| [提示块](/zh/docs/components/callout/) | 把前提、警告与折叠说明从正文中分离 | `> [!NOTE]` | 原生 | 无 |
| [图片](/zh/docs/components/image/) | 图注、尺寸、缩放、编号与构建期图片处理 | `![说明](oink.webp)` | 原生 | 需站点开关 |
| [代码块](/zh/docs/components/code/) | 高亮、标题、复制、折叠、行链接 | ```` ```sh ```` | 围栏 | 按页加载 |
| [标签页](/zh/docs/components/tabs/) | 同一件事的多个平台或语言版本 | 属性行 `{tab="Linux"}` | 原生 + shortcode | 按页加载 |
| [表格](/zh/docs/components/table/) | 普通表格，加满宽、矩阵、标题与编号 | `{.full-width}` | 原生 | 标签页或 `.expand` 时加载 |
| [参数表](/zh/docs/components/fields/) | 参数清单，带类型 / 必填 / 默认值芯片 | `{.fields meta="type default"}` | 原生 + shortcode | 无 |
| [步骤](/zh/docs/components/steps/) | 有先后的流程 | `{.steps}` | 原生 + shortcode | 无 |
| [卡片](/zh/docs/components/cards/) | 一组并列的去处 | `{.cards}` | 原生 + shortcode | 无 |
| [文件树](/zh/docs/components/filetree/) | 目录结构与对齐的注释列 | ```` ```filetree ```` | 围栏 | 按页加载 |
| [公式](/zh/docs/components/math/) | KaTeX 行内与块级公式 | `$$ … $$` | 原生 | 无 |
| [Mermaid](/zh/docs/components/mermaid/) | 流程图、时序图、甘特图 | ```` ```mermaid ```` | 围栏 | 按页加载 |
| [PlantUML](/zh/docs/components/plantuml/) | UML 图；OINK 1.4.0 支持本地渲染 | ```` ```plantuml ```` | 围栏 | 需站点开关 |
| [思维导图](/zh/docs/components/markmap/) | Markdown 列表变成思维导图 | ```` ```markmap ```` | 围栏 | 需站点开关 |
| [Draw.io](/zh/docs/components/drawio/) | 可回编辑的图；需要自建服务 | `![说明](arch.drawio.svg)` | 原生 | 需站点开关 |
| [ECharts](/zh/docs/components/echarts/) | 声明式数据图表 | ```` ```echarts ```` | 围栏 | 按页加载 |
| [Infographic](/zh/docs/components/infographic/) | AntV 信息图 | ```` ```infographic ```` | 围栏 | 按页加载 |
| [画廊](/zh/docs/components/gallery/) | 一组图片共用一个缩放对话框 | ```` ```gallery ```` | 围栏 | 需站点开关 |
| [徽章](/zh/docs/components/badge/) | 行内状态标记 | `{{</* badge text="Beta" */>}}` | shortcode | 无 |
| [按键](/zh/docs/components/kbd/) | 键位与组合键 | `{{</* kbd "Ctrl" "K" */>}}` | shortcode | 无 |
| [引用](/zh/docs/components/include/) | 引入文件、插入站点参数、构建期注释 | `{{</* include file="parts/x.md" */>}}` | shortcode | 无 |
| [Asciinema](/zh/docs/components/asciinema/) | 终端录像 | `{{</* asciinema file="images/x.cast" */>}}` | shortcode | 按页加载 |
{.wide .expand}

「运行时」列的四条细则：

- 代码块只在块上有复制或折叠按钮时加载 `code-block.js`；文件树只在树带注释列时加载 `filetree.js`，它负责拖动那条分栏线。
- 图片与画廊共用一个缩放对话框运行时，需要站点开启 `ui.image_zoom`，且页面上确有候选图。
- 公式在构建期由 KaTeX 渲染成 HTML 与 MathML，页面上只多一份 KaTeX 样式表与字体，没有脚本。
- Draw.io 只在渲染内容含 PNG 或 SVG 候选图的页面加载，并且每个不同的图片 URL 只检查一次。

每个组件在 HTML、打印、Markdown、RSS 四种输出下都有确定形态，见各页的「输出形态」一节。

## 两种形态 {#two-forms}

优先用原生形态：块引用、列表、表格、图片或围栏，后面跟一行 `{…}` 属性。它在 GitHub 和任何 Markdown 编辑器里都可读，页面的 Markdown 输出保留的也是你的源码，而不是渲染后的 HTML。

Markdown 表达不了的场景用 shortcode，例如装着正文段落的标签页、描述里带代码块的参数表、带图标与徽章的卡片、终端录像。所有 shortcode 遵循同样的规则：

- 一律写成 `{{</* 名字 */>}}`。只有 `{{%/* steps */%}}` 用 `%`，因为它的正文是带标题的页面级 Markdown。
- 子 shortcode（`tab`、`card`、`field`）只能写在各自的父 shortcode 里。
- 标题、标签、图注这类参数是纯文本，不解析 Markdown。只有正文是 Markdown：`tab`、`card`、`field` 的正文，`include` 引入的文件，以及 Book 的 `fig`、`tbl`、`eg` 正文。
- 参数写错不会让构建失败。Hugo 会给出带文件与行号的警告，组件按其页面写明的方式回退，或者略去不安全的部分，所以发布前要看一遍警告。见[取值写错时](/zh/docs/customize/config/#principles)。

## 站点前置配置 {#prerequisites}

组件依赖三项 Goldmark 设置。Hugo 不会从主题读取 `markup` 配置，所以它们必须写在站点自己的配置里。OINK Starter 已经配好；自己搭建的站点加上这一段：

```yaml {title="hugo.yml"}
markup:
  goldmark:
    renderer:
      unsafe: true # 内容里的 HTML 不被剥掉
    parser:
      attribute:
        block: true # 启用 {…} 属性行
      wrapStandAloneImageWithinParagraph: false # 独立图片不再包进 <p>
```

- `renderer.unsafe: true` 让渲染结果保留原始 HTML。缺了它，Goldmark 会丢掉这些 HTML，组件正文里的标记随之消失。
- `parser.attribute.block: true` 是属性行的开关。缺了它，`{.steps}`、`{caption="…"}` 会原样显示成一行文字。
- `parser.wrapStandAloneImageWithinParagraph: false` 让独立成段的图片不再被包进 `<p>`，图片才能带着属性行成为有图注的 figure。

少数组件还有额外要求。用 `$$`、`\[…\]` 或 `\(…\)` 写公式需要 Goldmark 的 passthrough 扩展。PlantUML、思维导图、Draw.io、图片缩放对话框、页内视频播放器与地图各有一个站点开关，Draw.io 还需要编辑器地址。各组件页写明了自己的设置，完整的 `markup` 配置块见[配置总览](/zh/docs/customize/config/#goldmark)。

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/components/_index.zh.md)
