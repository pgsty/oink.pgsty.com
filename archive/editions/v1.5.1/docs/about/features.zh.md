---
title: 特性
linkTitle: 特性
description: "逐项查看 OINK 在普通 Hugo 主题之上增加了什么、用哪个配置打开，以及去哪篇指南了解详情。"
weight: 10
search_keywords: [特性, Features, 亮点, Markdown 原生组件, 本地优先, 四态输出, 双语, 命令面板, 键盘导航, llms.txt]
aliases:
  - /docs/about/local-first/
---

下面这些能力都随主题提供。有的只要页面用到就会生效，其余的只差一个配置项，每节都写明了这个配置项以及讲解它的指南。如果还在判断 OINK 是否适合你的项目，先读 [OINK 是什么](/zh/docs/about/)。

## 组件写在 Markdown 里 {#native-components}

提示块是 `> [!NOTE]` 块引用（十种语义类型加一个中性折叠块），参数表是表格加一行 `{.fields}`，步骤与卡片是列表加 `{.steps}` / `{.cards}`，图注是图片下面一行 `{caption="…"}`。标签页是几个相邻围栏各带一个 `{tab="…"}`；文件树、画廊、Mermaid、ECharts 是以语言命名的数据围栏。这些写法在 GitHub 或普通 Markdown 阅读器中退化为块引用、表格、列表与代码块，内容不丢失。

29 个 shortcode 覆盖原生形态表达不了的场景：卡片带图标与图片、参数表条目正文是多段 Markdown。

→ [组件总览](/zh/docs/components/)

## 用 Hugo 构建 {#hugo-only}

Hugo Extended 0.168.0 或更新版本负责构建站点资源。SCSS 由 Hugo 内置 LibSass 编译，主题不调用 `postCSS`，也不需要 npm 或 webpack。用 Hugo Module 方式安装主题还需要 Go，并能通过网络或本地缓存取得模块依赖。离线归档或 submodule 准备就绪后，仅使用 Hugo Extended 即可构建站点，无需 Go 或外部 Sass 编译器。

界面交互在浏览器中执行 JavaScript：搜索、命令面板、图表、标签页都是页面脚本。这些脚本随主题分发，按页面用到的功能下发。

→ [十分钟上手](/zh/docs/start/)

## 本地优先 {#local-first}

浏览器需要的资源全部提交在主题仓库里：Bootstrap、Font Awesome、四款字体、Lunr、Mermaid、KaTeX、Markmap、Swagger UI、Redoc、Asciinema、ECharts、Infographic，以及本地 PlantUML 引擎。`VENDOR.json` 逐项记录各依赖的版本、来源、许可证文件与 SHA-256 校验值，更新某个运行时要同时更新产物、许可证与校验值。

OINK 1.4.0 启用 PlantUML 后，无需端点即可在浏览器内渲染；显式配置端点时继续使用服务端模式。

对可能引起网络请求的功能，主题让它保持关闭而不是静默连出去：Diagrams.net 缺 `params.drawio.drawio_server`、Algolia 缺 `appId` / `apiKey` / `indexName`，都会告警并保持禁用。

本地优先不覆盖作者自己添加的内容。以下都是显式的网络选择：外部链接、远程图片与视频、iframe、远程 API 规范；Algolia、Google 自定义搜索这类托管搜索；分析、评论与其它 SaaS 集成；作者主动配置远程渲染器的 PlantUML 与 Diagrams.net。启用这些功能的页面在运行时需要访问网络。

→ [开源许可与致谢](/zh/docs/about/license/) · [配置总览](/zh/docs/customize/config/)

## 一份内容，四种输出 {#four-outputs}

每个组件在四种输出里都有确定的形态，页面无论出现在哪里都能正确阅读：交互式 HTML；去掉缩放与复制控件、所有折叠块全部展开的打印视图；纯 Markdown；RSS。打印视图按栏目整份生成（本栏目是 `/zh/_print/docs/about/`），页面的 Markdown 版本就是页面地址加 `index.md`。

站点在 `outputs` 里列出要发布的输出，主题不会自行添加。

→ [打印支持](/zh/docs/customize/print/) · [Agent 支持](/zh/docs/customize/agents/)

## 双语与 32 个界面语言 {#multilingual}

多语言走 Hugo 原生机制：译文路由、按权重排序的语言选择器、缺译回退、RTL，
以及 canonical 与 alternate 元数据。界面文案有 32 份语言包，共用 235 条消息
schema：Docsy 支持的 31 个 locale 文件名，再加通用 `zh`。每份语言包都使用目标
语言覆盖完整 OINK 界面，不再保留英文占位块；`zh` 与 `zh-cn` 使用简体中文，
`zh-tw` 使用繁体中文。开启 `params.ui.compare: true` 后，读者还可以在当前页面旁打开已有译文，并排同步阅读两个语言版本。

→ [多语言](/zh/docs/customize/i18n/) · [双列视图](/zh/docs/customize/i18n/#bilingual-view)

## 全文检索不出站 {#search}

打开 `params.offline_search` 后，Hugo 为每种语言生成一份索引，浏览器用本地 Lunr 检索拉丁文字、用子串回退检索中日韩文本，查询内容不发给任何第三方。页面可以用 `search_boost` 调权重、用 `search_keywords` 补同义词。

→ [全文检索](/zh/docs/customize/search/)

## 命令面板 {#command-palette}

`Cmd/Ctrl + K` 打开一个输入框，里面同时有页面、命令与页面动作，例如切换语言、切换主题、把页面复制为 Markdown，查找与操作共用一个入口。裸按 `/` 直接进入搜索；查询以 `>` 开头时只列出命令。

→ [命令面板](/zh/docs/customize/panel/)

## 键盘导航 {#keyboard}

默认开启，可按站点或按栏目关闭。`w` `s` 在侧栏树上下移动，`a` `d` 折叠展开，`q` `e` 上一篇下一篇，`j` `k` 沿页面目录跳转，`t` 切换深浅色，`l` 切换语言，有可用译文时按 `b` 打开或关闭双列视图，`h` 隐藏阅读外壳。输入框、文本域获得焦点或输入法处于组字状态时，单键快捷键全部让行。页脚最底层栏的问号按钮打开速查卡。

→ [键盘导航](/zh/docs/customize/keyboard/)

## 反向链接 {#backlinks}

打开 `params.ui.backlinks` 后，每个页面都会列出链接到它的页面。列表在构建时从你本来就写的普通链接中得出，没有新语法，也不需要 JavaScript。它显示在右栏的「反链」组里，超过八条会折叠；本站已经开启，看本页右侧即可。

→ [反向链接](/zh/docs/customize/navigation/#backlinks)

## 文档之外的四种内容 {#content-types}

有四类页面需要比普通文档更多的结构，主题都已内置：

- 书籍：章节自动编号；`{#id num=}` 为图、表、公式与示例编号，`xref` 做交叉引用，`book-toc`、`book-figures` 等 shortcode 生成索引，整本书可以作为一份文档打印。
- 发布与下载页：由 `data/download/*.yaml` 生成发布卡片、资产表与校验和，发布与否由数据决定。
- 落地页：用 `data/home/<lang>.yaml` 拼装首页分区；任意页面加上 `layout: landing` 也能使用 `data/landing/` 下的数据。
- API 参考：由随主题分发的 Swagger UI 与 Redoc 渲染，规范文件可以直接放在站内。

→ [书籍出版](/zh/docs/write/book/) · [发布与下载页](/zh/docs/write/releases/) · [首页与落地页](/zh/docs/customize/home/) · [API 文档](/zh/docs/write/openapi/)

## 面向 AI 助手的输出 {#agent-output}

在 `outputs` 里加上 `markdown`，每个页面就会多发布一份 `.md`：HTML 的 `<head>` 用 `rel="alternate"` 指向它，页面动作里也可以复制或查看它。`LLMS` 输出格式在站点根目录生成 `llms.txt` 内容清单（本站是 [https://oink.pgsty.com/zh/llms.txt](https://oink.pgsty.com/zh/llms.txt)）。

另有两种输出，服务于想一次拿到全部内容的 Agent。栏目开启 `LLMSFULL` 后，整个栏目拼成一份 `llms-full.txt`，Agent 一次请求即可取完；站点开启 `NAVJSON` 后，每种语言发布一份 `navigation.json`，把侧栏树作为数据提供。本站两者都已开启：[https://oink.pgsty.com/zh/docs/llms-full.txt](https://oink.pgsty.com/zh/docs/llms-full.txt) 与 [https://oink.pgsty.com/zh/navigation.json](https://oink.pgsty.com/zh/navigation.json)。

「在 ChatGPT / Claude 中打开」链接默认关闭，因为读者一点击，当前页面的 URL 就会交给第三方。站点需要显式打开 `params.ui.page_context_menu.assistant_links`。

→ [Agent 支持](/zh/docs/customize/agents/)

## 多版本 {#versions}

配置 `params.versions` 后，顶部导航栏会出现版本菜单。已归档的版本在页面顶部显示横幅，链接到当前版本；菜单是跳到对应页面还是跳到各版本首页，由站点决定。每个版本都是分别构建、分别部署的静态站点，不需要任何运行时服务。

→ [多版本](/zh/docs/customize/versions/)

## 自己验证 {#verify}

本站开启了上面的大部分特性，可以这样快速检查：

1. 在任意页面按 `Cmd/Ctrl + K`，输入 `postgres` 查看本地搜索结果；再以 `>` 开头输入，只看命令。
2. 在本页地址后加上 `index.md`，得到本页的 Markdown 版本。
3. 打开 [https://oink.pgsty.com/zh/llms.txt](https://oink.pgsty.com/zh/llms.txt)，这是给 AI 助手的站点清单，从中能找到文档栏目的 `llms-full.txt` 与 `navigation.json`。
4. 看本页右栏的「反链」组，它列出了链接到本页的页面。

## 相关 {#related}

- [OINK 是什么](/zh/docs/about/) — 定位、适用场景与对比
- [示例站点](/zh/docs/about/showcase/) — 这些特性在生产站点里怎么用
- [快速上手](/zh/docs/start/) — 从克隆到部署
- [配置总览](/zh/docs/customize/config/) — 上面提到的参数在哪查

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/about/features.zh.md)
