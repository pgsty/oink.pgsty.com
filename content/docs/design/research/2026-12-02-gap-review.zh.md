---
title: 缺口排查，2026-12-02
linkTitle: 缺口排查
description: 两个站点的构建成本与页面体积、OINK 尚未采用的 Hugo 与 Docsy 能力，以及主题源码中读者、版本、搜索、Agent 与 SEO 方面的缺口。
weight: 79
icon: fa-solid fa-magnifying-glass-chart
design_kind: research
design_status: dated-evidence
research_date: 2026-12-02
---

> [!NOTE] 带日期的非规范性排查
> OINK 在 Hugo 0.170.1 上构建没有弃用告警。本次排查找到三类缺口：大型多版本站点的构建与发布成本；[主题路线图](/zh/docs/design/proposals/theme-roadmap/#small-gaps)列出、源码里却还没有的八项读者侧小件；版本、搜索引擎与 Agent 方面没做完的工作。本页只记录证据，不做任何决定。

## 输入与方法 {#inputs}

2026-12-02 在配对的独立工作树中检出主题 `2e2cc65` 与文档站 `38ac227`。构建使用 Hugo 0.170.1，机器为 18 核 Apple M5 Max、128 GB 内存、macOS 27.2.1。Hugo v0.171.0 发布于 2026-11-30。主题 CI 已于 2026-12-01 在该版本上对 `69322a7` 通过，本次排查的构建都没有用它。[v0.171.0](https://github.com/gohugoio/hugo/releases/tag/v0.171.0)

共构建三个站点，各一次：

- 主题的回归夹具 `tests/site`，生产环境；
- 本文档站，生产环境，开启压缩，使用本地主题；
- 一份 Pigsty 手册检出，通过 Hugo 原生版本矩阵构建五个版本、两种语言。它为分区和单页都开启了 Print，本地搜索索引全文。这是一份没有公开提交的本地快照，数字只用来说明规模：其他维护者可以在自己的站点上重复这套方法，但无法复现这组结果。它的构建会报两条自身内容的错误，页面仍全部写出。

```sh
GOWORK=off HUGO_MODULE_WORKSPACE=off \
HUGO_MODULE_REPLACEMENTS='github.com/pgsty/oink -> <theme worktree>' \
/usr/bin/time -l hugo --source <site> --destination <scratch> \
  --environment production --minify --noBuildLock --logLevel info
```

手册另外构建了两次：一次设置 `HUGOxPARAMSxOFFLINE_SEARCH=false` 关闭本地搜索，一次把 `--logLevel info` 换成 `--templateMetrics`。体积按磁盘字节计，gzip 体积是单个文件按 9 级压缩的结果。外壳页面指 `_print` 之外、包含 `aside#td-shell-sidebar` 的 HTML 文件。它的各部分从开始标签量到第一个结束标签，分别是这个元素、`header.td-site-header`、`footer[data-td-shell-footer]` 和 `article.td-shell-article`。所有数字都是当天的快照。

关于主题的陈述取自 `2e2cc65` 的源码；标为“没有”的缺口，指在 `layouts/` 和 `assets/js/` 中做文本搜索没有结果。关于 Hugo 的陈述取自官方文档和 v0.128.0 至 v0.171.0 的发布说明，关于 Docsy 的陈述取自它 v0.10.0 至 v0.18.1 的更新日志。其他框架只在某一个页面明确写出该行为时才引用，每个链接的页面都在 2026-12-02 读过。更完整的[框架对比](/zh/docs/design/proposals/theme-roadmap/#framework-survey)已在 2026-11-21 的主题路线图中，本页不再重复。

## 构建成本与产物体积 {#build-and-output}

| 指标 | 文档站 | 五版本手册 |
| --- | --- | --- |
| 渲染页面数（内容页） | 1,412（1,310） | 9,434（4,724） |
| 耗时 | 5.4 秒 | 62.2 秒 |
| CPU 时间 | 19.8 秒 | 179.2 秒 |
| 峰值内存 | 1.1 GiB | 5.7 GiB |
| 产物 | 2,444 个文件，148 MiB | 10,940 个文件，1,208 MiB |
| HTML | 904 个文件，95 MiB | 7,175 个文件，964 MiB |
| 其中 Print | 56 个文件，18 MiB | 3,122 个文件，332 MiB |
| Markdown | 528 个文件，4.9 MiB | 3,134 个文件，44.8 MiB |
| 外壳页面 | 590 | 3,124 |
| 外壳页面中位数 | 121 KiB，gzip 后 23 KiB | 202 KiB，gzip 后 28 KiB |
| 侧栏、顶栏、页脚、正文的中位数 | 35、13、15、14 KiB | 116、20、13、21 KiB |
| 侧栏、顶栏与页脚占外壳页面字节 | 51%（70 MiB 中的 36 MiB） | 65%（631 MiB 中的 411 MiB） |
| 一个版本、一种语言的搜索索引 | 331–336 KiB，gzip 后 69–77 KiB | 0.76–1.32 MiB，另有 1.76–3.53 MiB 的正文文件 |

手册的渲染阶段，对十个站点求和后按输出格式拆分：

| 本地搜索 | HTML | Print | Markdown | 耗时 | CPU 时间 |
| --- | --- | --- | --- | --- | --- |
| 开启 | 23.1 秒 | 27.7 秒 | 1.6 秒 | 62.2 秒 | 179.2 秒 |
| 关闭 | 4.9 秒 | 20.0 秒 | 1.0 秒 | 33.1 秒 | 166.4 秒 |

### 本地搜索索引 {#search-index-cost}

关闭本地搜索后，耗时少了 29 秒，CPU 时间只少了 13 秒。`search/index-resources.html` 在 `partialCached` 里生成索引：调用 14 次，平均 1.4 秒，最长 2.3 秒。每个外壳页面都会执行的 `scripts.html` 和 `shell/search-dialog.html`，最长一次调用同样是 2.3 秒。这些数字符合这样的情形：索引由一个 worker 计算，其余页面在等它。它们具体等的是哪一把锁，没有用剖析工具确认。

gzip 之后，读者在手册里第一次搜索要下载 163–315 KiB，正文再下载 446 KiB 至 1.11 MiB。Pagefind 走的是另一条路：把索引拆成分片，一次搜索只加载其中一小部分。[Pagefind](https://pagefind.app/)

### Print {#print-cost}

Print 的渲染比 HTML 还慢：关闭本地搜索时是 20.0 秒对 4.9 秒。手册为单页和分区都开启了 Print，而[打印指南](/zh/docs/customize/print/)只为分区开启。分区聚合模板 `docs/list.print.html` 调用 502 次，平均 156 毫秒，最长一次 3.2 秒。两个 docs Print 模板合计调用 2,988 次，`print/page-content.html` 却执行了 9,982 次，因为分区的聚合页会包含下级分区的页面。

### 重复的外壳标记 {#shell-weight}

侧栏、顶栏和页脚占手册外壳页面字节的 65%，也就是 411 MiB 在重复同样的几棵树。整份产物为 1,208 MiB，而发布到 GitHub Pages 的站点不得超过 1 GB。Docsy 0.16.0 增加了实验性的 `shared` 外壳构建模式：顶部导航栏、页脚和左侧导航每种语言只渲染一次，目的是降低大型站点链接检查的开销。[GitHub Pages 限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) · [Docsy 0.16.0](https://www.docsy.dev/project/about/changelog/#v0.16.0)

### 单一样式表 {#stylesheet-weight}

脚本按能力拆分：`core` 为 18 KiB（gzip 后 5 KiB），另有 25 个 chunk 只在用到的页面加载。样式表则是每个页面都加载的一个文件，635 KiB（gzip 后 96 KiB），旁边还有 Font Awesome 的 96 KiB（gzip 后 22 KiB）。其中最大的几层是 `experimental-presets.css`（源码 70 KiB）、`landing.css`（60 KiB）和 `site-navbar.css`（31 KiB）。一个使用 Paper 的文档页也会加载四套实验预设和 Landing 的样式。在夹具中，`mermaid-en` 与 `mermaid-zh` 是两个独立的 chunk，SHA-256 却相同。

## 主题尚未使用的 Hugo 能力 {#hugo}

| 能力 | 起始版本 | 主题在 `2e2cc65` 的现状 | 可以用来做什么 |
| --- | --- | --- | --- |
| [`sites.complements`](https://gohugo.io/content-management/front-matter/#sites) | 0.153.0 | 未使用 | 缺失译文的可见回退；把页面借给另一个版本而不多写一份输出 |
| [角色](https://gohugo.io/configuration/roles/) | 0.153.0 | `Site.Role.Name` 进了缓存键；没有任何调用 `Rotate "role"`，也没有切换界面 | 社区版与企业版、公开手册与内部手册 |
| [文件名标识](https://gohugo.io/content-management/organization/)，例如 `about._version_v4.1_.md` | 0.161.0 | [版本指南](/zh/docs/customize/versions/)只讲挂载 | 某一页只在一个版本里不同时，不必为它建目录 |
| 按 `sites` 和 `output` 过滤的 [segments](https://gohugo.io/configuration/segments/) | 0.153.0 | 没有任何指南提到 `renderSegments` | 预览时只构建一个版本或一种语言，或者跳过 Print |
| [内容适配器](https://gohugo.io/content-management/content-adapters/)与 [`openapi3.Unmarshal`](https://gohugo.io/functions/openapi3/unmarshal/) | `getremote` 选项 0.153.0 | 主题里没有 `_content.gotmpl` | 每个 API 操作一个页面，即路线图的 [R3](/zh/docs/design/proposals/theme-roadmap/#openapi)；术语表页面 |
| [`Related`](https://gohugo.io/methods/pages/related/) 与索引选项 [`tokenize`](https://gohugo.io/configuration/related-content/) | 0.166.0 | 未调用 | 相关页面 |
| [AVIF 编码](https://gohugo.io/configuration/imaging/)、标准版内置的 WebP | 0.162.0、0.153.0 | 正文图片只有作者写了 `command` 和 `options` 才会处理 | 采用新格式的响应式图片 |
| [`images.QR`](https://gohugo.io/functions/images/qr/) | 0.141.0 | 未调用 | 微信分享用的二维码；打印页上的回链 |
| [`GitInfo.Ancestors`](https://gohugo.io/methods/page/gitinfo/) | 0.148.0 | 未调用 | 页面的修订历史 |
| [`Resource.Meta`](https://gohugo.io/methods/resource/meta/)、[`images.Meta`](https://gohugo.io/functions/images/meta/) | 0.155.3、0.171.0 | 未调用 | Expo 相册中的拍摄信息 |
| [`templates.Defer`](https://gohugo.io/functions/templates/defer/) | 0.128.0 | 未调用 | 让 `<head>` 按页面实际用到的内容选择样式表；它不能在 `partialCached` 之下执行 |
| [`css.ChromaStyles`](https://gohugo.io/functions/css/chromastyles/) 与明暗配对 | 0.165.0、0.164.0 | `assets/css/td/chroma/` 下四个固定文件 | 由站点选择语法配色 |

## 弃用与上游问题 {#hugo-risks}

- 三次构建都没有弃用告警。主题已经在读 `hugo.Data`、`hugo.Sites` 和 `Language.Locale`。
- `.Language.Lang` 在 102 个布局文件中出现 167 次。Hugo 文档自 0.158.0 起把它标为已弃用，替代是 `Name`；Hugo 0.170.1 不为它输出告警。[语言方法](https://gohugo.io/methods/site/language/)
- Hugo 有两个开放 issue 涉及多版本、多语言站点：某种语言在 `/404` 有内容时，所有语言的 404 页面都不再发布（[#15641](https://github.com/gohugoio/hugo/issues/15641)）；`resources.ExecuteAsTemplate` 与 `resources.Copy` 的缓存会跨语言冲突（[#15595](https://github.com/gohugoio/hugo/issues/15595)）。
- Hugo 有三项变更会影响消费站，升级指南和故障排查指南都没有提到。自 0.152.0 起，YAML 中不加引号的 `yes`、`no`、`on`、`off` 是字符串。自 0.162.0 起，`text/html` 内容文件默认被拒绝，除非 `security.allowContent` 放行。自 0.166.0 起，`resources.GetRemote` 是否遵循代理环境变量由 `security.http.proxyFromEnvironment` 决定，默认关闭。[v0.152.0](https://github.com/gohugoio/hugo/releases/tag/v0.152.0) · [安全配置](https://gohugo.io/configuration/security/)

## 0.15 之后的 Docsy {#docsy}

Docsy 的最新版本是 2026-11-01 的 v0.18.1。它仍然没有原生的多版本支持，对应 issue 开放在 27Q2 里程碑中。自 0.17.0 起它要求安装 Dart Sass。[更新日志](https://www.docsy.dev/project/about/changelog/) · [版本支持 issue](https://github.com/docsy/docsy/issues/114)

Docsy 有四样东西是 OINK 没有的：

- 上文提到的 0.16.0 `shared` 外壳构建模式；
- 0.18.0 起的 `params.docsy.plugins`，从站点配置管理四个可选脚本（Mermaid、MarkMap、标签页状态保持和点击复制）；
- 0.18.0 起，发布 `llms.txt` 的站点在页面 `<head>` 中带有 `rel="describedby"` 链接；0.17.0 起，每个页面正文开头有一条实验性的、指向 `llms.txt` 的隐藏指引；
- `conditional-text` 短代码。

在 Docsy 的开放 issue 中，GitLab 集成得到的赞同最多，[#375](https://github.com/docsy/docsy/issues/375) 有 13 个。OINK 的仓库链接有同样的局限，见[运维](#gap-operations)。

## 主题源码中的缺口 {#gaps}

路线图已经列出的项目，在名称后的括号里写明所属阶段；其余各项没有任何提案提到。

### 阅读 {#gap-reading}

| 缺口 | `2e2cc65` 的证据 |
| --- | --- |
| 站点公告（R1） | 没有模板，也没有配置键。`announce` 只是脚本里面向读屏器的一个函数 |
| 侧栏与标题区的页面状态（R1） | 没有任何模板读取页面状态键。Book 会在侧栏里标出草稿 |
| 带悬停释义的术语表（R1） | 没有 |
| 相关页面（R1） | 未调用 `Related`；已有静态反向链接 |
| 404 建议（R1） | `404.html` 只渲染标题、一句话和首页链接 |
| 在搜索结果打开的页面上高亮查询词 | 结果链接到标题锚点，不带高亮参数，也不带文本片段。Pagefind 提供 [`highlightParam`](https://pagefind.app/docs/highlighting/) |
| 链接悬停预览 | 没有 |
| 回到顶部的控件 | 没有 |
| 预取、Speculation Rules、视图过渡（[工程质量](/zh/docs/design/proposals/theme-roadmap/#engineering-quality)） | 没有；每次跳转都加载完整文档 |
| 离线阅读 | 没有 service worker。产物能否从 `file://` 打开没有测试 |

### 版本与语言 {#gap-versions}

| 缺口 | `2e2cc65` 的证据 |
| --- | --- |
| 旧版本的规范 URL 与收录 | `seo-alternates.html` 把每个页面的规范 URL 设为它自己；`head.html` 给所有生产环境的 HTML 页面写 `index, follow`，归档版本也不例外。Read the Docs 按默认版本推导规范 URL；Docusaurus 有按版本设置的 [`noIndex`](https://docusaurus.io/docs/api/plugins/@docusaurus/plugin-content-docs)。[Read the Docs](https://docs.readthedocs.com/platform/stable/canonical-urls.html) |
| “自 v4.2 起”这类可用性标记 | 没有短代码，也没有属性 |
| 跨版本搜索 | 索引及其结果只属于一个版本 |
| 对照同一页面的两个版本 | `ui.compare` 只配对译文 |
| 角色的界面 | 见 [Hugo 一表](#hugo) |
| 缺失译文的回退（R1） | 语言选择器打开目标语言的首页。Starlight 会显示默认语言的页面并附提示。[Starlight](https://starlight.astro.build/guides/i18n/#fallback-content) |
| `hreflang="x-default"` | `seo-alternates.html` 为每个译文写一条备用链接，没有 `x-default`。Starlight 在 0.39.0 加入了它。[更新日志](https://github.com/withastro/starlight/blob/main/packages/starlight/CHANGELOG.md) |
| 译文落后于原文的提示 | `translation_notice` 说明哪种语言是权威版本。原文在翻译之后有改动时，页面没有任何显示 |

### 搜索 {#gap-search}

| 缺口 | `2e2cc65` 的证据 |
| --- | --- |
| 索引生成拖住渲染 | [见上文实测](#search-index-cost) |
| 索引整体下载 | [见上文实测](#search-index-cost) |
| 上报没有结果的搜索 | 搜索脚本不调用任何分析函数，而 `feedback.js` 已经在调用 `gtag` |
| 全站同义词 | 只有页面级的 `search_keywords` |

### Agent 输出 {#gap-agents}

| 缺口 | `2e2cc65` 的证据 |
| --- | --- |
| 只给人看或只给 Agent 看的内容块（[Agent 输出](/zh/docs/design/proposals/theme-roadmap/#agent-output)） | 没有 |
| 提示词块（Agent 输出） | 没有 |
| `text/markdown` 备用链接之外的发现途径（Agent 输出，列为实验） | 没有 `rel="describedby"`，也没有 `.well-known` 文件 |
| 面向爬虫的规则 | `robots.txt` 只写一条 `Allow` 或 `Disallow`，外加站点地图 |
| 供浏览器 Agent 使用的页面工具 | 没有。Rspress 自 2.1.0 起默认开启 WebMCP，而 OINK 的搜索引擎本来就运行在页面里。[Rspress](https://rspress.rs/guide/basic/webmcp) |

### 搜索引擎与分享 {#gap-seo}

| 缺口 | `2e2cc65` 的证据 |
| --- | --- |
| 结构化数据 | 没有 `application/ld+json`。`head.html` 调用 Hugo 内置的 `schema.html`，它输出的是微数据 `meta` 元素。[内置模板](https://gohugo.io/templates/embedded/#schema) |
| 单个页面的 `noindex` | 没有对应的键；[分析指南](/zh/docs/admin/analytics/#robots)也这样写 |
| 服务器端重定向 | 别名是 Hugo 生成的 HTML 跳转页。主题不写 `_redirects` 文件，也不写服务器映射 |
| 生成社交图片（工程质量，排在最后） | 没有 |
| 分享栏中的微信 | 16 个分享目标里没有微信，它需要二维码 |

### 代码与内容 {#gap-content}

| 缺口 | `2e2cc65` 的证据 |
| --- | --- |
| 新增、删除与聚焦的行（R1） | 没有；[代码指南](/zh/docs/components/code/#limits)让作者改用 `diff` 围栏 |
| 引入文件的一部分 | `include` 只接受 `file`、`code` 和 `lang`。VitePress 可以引入具名区域。[VitePress](https://vitepress.dev/guide/markdown#import-code-snippets) |
| 同一份配置以 YAML、TOML 和 JSON 显示 | 没有。Hugo 官方文档用 [`code-toggle`](https://github.com/gohugoio/hugoDocs/blob/master/layouts/_shortcodes/code-toggle.html) 短代码来做 |
| 可排序表格（R1） | 没有；[表格指南](/zh/docs/components/table/#limits)也这样写 |
| 响应式图片 | `render-image.html` 给每张正文图片写一个 `src` 和 `loading="lazy"`，页面上的第一张也不例外，没有 `srcset` |
| 图片的明暗两个版本 | 没有 |
| 条件内容 | 没有；`param` 只做取值替换 |
| 选择语法配色 | 四个固定的 Chroma 文件 |

### 运维 {#gap-operations}

| 缺口 | `2e2cc65` 的证据 |
| --- | --- |
| GitHub 之外的仓库链接 | 配置键是 `github_*`，URL 用的是 GitHub 的 `/edit/`、`/commits/` 和 `/new/` 路径 |
| `gtag` 之外的反馈去向 | `feedback.js` 只调用 `gtag` |
| 分析与同意管理 | Google Analytics 走 Hugo 内置 partial；其他服务走 `hooks/head-end.html`；没有同意组件 |
| 严格的内容安全策略（工程质量） | `head.html` 中有内联脚本 |
| HTML 之外的 API 参考（R3） | Swagger UI 与 Redoc 只在 HTML 中渲染 |

## 证据指向的顺序 {#suggested-order}

下面的顺序是本次排查对证据的解读。没有维护者就此做过决定，每一项都需要各自的提案。

1. 构建规模排在最前，因为每增加一个版本都会把它放大：让索引生成离开页面等待的路径，写明单页开启 Print 的代价，复用外壳标记，并像拆脚本那样拆分样式表。
2. 旧版本的规范 URL 或 `noindex`，以及一份用 segments 做预览的指南。两件事都不大，却影响每一个多版本站点。
3. R1 中读者每天都会遇到的几项：公告、行标记、页面状态，以及基于 `sites.complements` 的译文回退。
4. 面包屑的结构化数据、`x-default`，以及单个页面的 `noindex`。
5. 响应式图片，以及 GitHub 之外的仓库链接。

## 局限 {#limits}

- 每次构建只跑了一遍，机器上还有别的任务。当天早些时候，同一份手册的一次构建用了 183 秒，那时有其他任务在运行，主题工作树里还有未提交的改动。表中用的是干净工作树的结果。
- 手册没有公开，它的 Print 和搜索设置是它自己的选择。
- 没有任何一次构建使用 Hugo 0.171.0。
- “没有”是通过搜索源码文本确认的，没有测试行为。本次没有做浏览器、无障碍或视觉方面的复查。
- 尚未发布的 CLI 只读了它的[契约页](/zh/docs/design/decisions/cli/)。它的链接、译文和排版检查也许已经覆盖作者的一部分需要。
- 其他框架每次只读一个页面，用来核对所引用的那句话。本页没有衡量读者多常需要某项缺失的功能。
