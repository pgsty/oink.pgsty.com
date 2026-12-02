---
title: 版本升级
linkTitle: 版本升级
description: 固定主题版本、升级到 1.5.1、迁移旧内容或 Docsy 站点，并保留回滚路径。
weight: 50
search_keywords: [升级, 迁移, 版本, Hugo Module, hugo mod get, oink06, Docsy, jQuery, 破坏性变更, upgrade, migration]
aliases:
  - /docs/upgrade/
  - /docs/upgrade/upgrade/
  - /docs/upgrade/from-docsy/
  - /docs/upgrade/v0-4/
---

升级 OINK 是换一个固定的模块版本，再确认站点仍能生产构建。内容多数不用改；
0.4 shortcode 改成当前 Markdown 原生形态时，有一套默认干跑的迁移工具，不必手改
几百个文件。

升级会改变渲染结果。先建一个升级分支再动手，回退的代价就是丢弃一个分支。

> [!IMPORTANT] 当前 Hugo 基线
> 维护中的站点统一使用 Hugo Extended 0.168.0 及其内置 LibSass，无需安装外部 Sass。
> 不要启用 `--panicOnWarning` 或 `HUGO_PANICONWARNING`；Hugo 内置 LibSass 的弃用告警属于预期输出。
> 升级时请同步更新 Hugo workflow 固定版本；下方旧版本章节中的要求仅说明当时的发布状态。

## 先读发布说明 {#release-notes}

> [!NOTE] OINK 1.4.0 的本地 PlantUML
> 保留 `params.plantuml: true` 或 `plantuml.enable: true`，删除 `svg_image_url`，即可使用
> 随主题提供的两份浏览器脚本，无需额外软件或渲染服务。保留非空端点则继续使用
> 服务端模式。完全关闭渲染请设置 `params.plantuml: false` 或 `plantuml.enable: false`；
> 空端点现在会选择本地模式。切换已有图表前，请核对[不支持的 include、库与 CSP 要求](/zh/docs/components/plantuml/#limits)。

每个版本的变更、破坏性改动与升级要点都写在发布注记里，升级前先读一遍目标版本那篇：

- 本站的 [项目博客](/zh/blog/) 里的 release 系列
- GitHub 上的 [Releases 页面](https://github.com/pgsty/oink/releases)

注记说明这次要不要改内容、有没有配置键被移除、默认行为有没有变化。跳过这一步的代价是升级后对着一个变了样的页面猜原因。

## 升级 Hugo Module {#hugo-module}

生产站点固定已发布标签或主动选定的不可变 commit，不跟随分支，也不用 `@latest`。
下面升级到已发布的 `v1.5.1` 标签；选择后续版本时，先确认已经发布且模块可以解析，
再替换示例中的版本。

```bash {title="终端"}
hugo mod get github.com/pgsty/oink@v1.5.1   # 已发布的版本标签
hugo mod tidy
hugo mod graph | grep github.com/pgsty/oink
```

选择标签时，确认模块图显示的就是该版本。主动选定的不可变 commit 在 `go.mod`
中通常记录为 Go 伪版本。提交生成的 `go.mod` 与 `go.sum`。使用上面的公开标签时，
`go.mod` 包含：

```go {title="go.mod"}
module github.com/pgsty/oink.pgsty.com

go 1.27.3

require github.com/pgsty/oink v1.5.1
```

> [!DANGER] 本地模块替换会盖掉这个固定版本
> `make dev` 和 `make check` 只为当次命令设置 `HUGO_MODULE_REPLACEMENTS`，
> 使用同级主题 checkout。验证发布标签时，移除该环境变量替换，禁用 `GOWORK`
> 和 `HUGO_MODULE_WORKSPACE`，并检查是否存在持久 `replace` 指令或 `_vendor/`。参见
> [本地预览指南](/zh/docs/admin/preview/#theme-workspace)。

使用 Git submodule 时，先确认没有本地修改，再拉取标签并检出精确的公开版本，
不要跟随远端分支：

```bash {title="终端"}
git -C themes/oink fetch origin --tags
git -C themes/oink checkout --detach v1.5.1
git add themes/oink
```

验证后提交更新的 submodule 指针。离线归档与克隆则用选定版本的完整内容替换
`themes/oink/`，确认 `theme:` 的值仍与目录名一致。安装方式的取舍见
[从零建站与其它安装方式](/zh/docs/start/from-scratch/)。

## 升级后必做 {#after-upgrade}

```bash {title="终端"}
rm -rf public resources/_gen
env -u HUGO_MODULE_REPLACEMENTS GOWORK=off HUGO_MODULE_WORKSPACE=off \
  hugo --gc --minify --printPathWarnings --logLevel info
```

这条命令清掉可能还留着旧版本产物的缓存，只用固定的版本构建（不带本地替换或 workspace），并在告警之外打印信息级消息。其中 Hugo 的弃用提示说明未来的 Hugo 会移除什么；升级 Hugo 本身之前先处理它们，每一条有多紧急取决于具体功能。

构建通过后，亲眼看一遍结果：首页、一个文档页、一个博客页和 404，每种语言、两种配色，打印视图，以及站点定制过的每个地方。

## 验证 {#verify}

构建通过并不代表升级完成。按站点用到的表面逐项检查：

| 表面 | 看什么 |
| --- | --- |
| 文档 / Book | 侧栏顺序、翻页、标题、页面操作、编号与交叉引用 |
| 博客 | 按时间翻页、RSS 归属、顶部导航栏与页脚 |
| 首页 / Landing | 关闭 JavaScript 时的内容、紧凑菜单、打印 |
| 发布页 | 推导出的下载 URL、校验和、发布状态 |
| 组件 | 站点最常用的每个组件各看一页 |
| 无障碍 | 只用键盘操作、焦点顺序、两种配色、强制颜色模式 |
| 部署 | 所有站内链接与资源都保留了 base path 前缀 |
{.fields}

然后运行[站点可以执行的检查](/zh/docs/admin/troubleshooting/#site-checks)：生产构建、输出可信检查，有书籍时再加锚点检查。部署一份预览，在真实 URL 上用浏览器打开各个页面，同时留意网络请求。评审通过后再合并升级，上线后在生产环境做一次冒烟测试。

## 回滚 {#rollback}

回滚主题，就是恢复之前的固定版本：

```bash {title="终端"}
hugo mod get github.com/pgsty/oink@v1.5.0   # 示例：站点上一个已知可用的标签
hugo mod tidy
rm -rf public resources/_gen
hugo --gc --minify
```

- 保留升级前的模块固定、站点 commit 与已知可用的部署产物，回滚时三者一起恢复。
- 不要只回滚一部分。在新主题上塞回旧的布局副本，得到的混合状态比任何一个完整版本都更难诊断。
- 升级分支和验证中积累的结论都留着。回滚是为了先恢复线上，不是丢掉已经完成的升级工作。

重新发布上一个部署本身，见[发布上线](/zh/docs/admin/deploy/#rollback)。

## 升级到 1.5.1 {#preparing-1-5}

未设置 `params.ui.compare` 时，双列视图保持关闭。这个版本稳定了 1.5.0 引入的按需开启的[双列视图](/zh/docs/customize/i18n/#bilingual-view)，并修正了 RSS、打印、导航、校验、搜索与无障碍方面的行为，详见 [1.5.1 发布说明](/zh/blog/release/1.5.1/)。

开启 `params.ui.compare: true` 时：

- 译文与原文保持一致的显式 `{#id}` 标题锚点，「同步滚动」才能准确对齐章节。
- 某种语言既不显示阅读器入口、也不作为目标语言时，设置 `languages.<lang>.params.ui.compare: false`。
- 用 `window.OinkComparePane` 守住 `head-end.html` 里的自定义统计脚本，避免窗格加载被重复计数。开启对照期间，站点对 Hugo `google_analytics.html` partial 的本地覆盖不会被使用，见[分析与 SEO](/zh/docs/admin/analytics/#bilingual-view)。
- 在内容安全策略中允许同源 frame（`frame-src 'self'`），并确认服务器没有用 `X-Frame-Options: DENY` 或 `frame-ancestors 'none'` 禁止同源嵌入。
- 打开一篇有译文的 Docs、Book 或博客页面，确认「打开双列视图」（1.5.1 起由「打开双语视图」改名）能加载目标语言、按共同的标题同步滚动，并在窄屏下正确切换。

## 升级到 1.4.0 与 1.3.1 {#preparing-1-4}

如果站点用到了 PlantUML，1.4.0 可以在浏览器里直接渲染，不需要额外软件或渲染服务。要切换过去，保留 `params.plantuml: true` 或 `plantuml.enable: true`，删除 `svg_image_url`，随主题提供的两份浏览器脚本就会接管。要继续使用服务端模式，保留一个非空的端点，因为空端点现在会选择本地模式。要完全关闭渲染，设置 `params.plantuml: false` 或 `plantuml.enable: false`。切换已有的图表之前，先核对[不支持的 include、库与 CSP 要求](/zh/docs/components/plantuml/#limits)。

除此之外，1.4.0 保持仅依赖 Hugo 的构建方式，新增统一的图表阅读、更完善的本地搜索、按需开启的表格阅读器与博客画廊布局（[1.4.0 发布说明](/zh/blog/release/1.4.0/)）。固定到这个版本后，检查导航、图片查看与阅读器设置。以源码副本方式安装主题的站点，还要刷新复制过来的文件，因为修改 `go.mod` 不会更新 vendor 副本。

1.3.1 修复了 Markmap 文字对比度和固定目录与页脚之间的间距，并为技术表格与文件树长注释提供了按需开启的布局。已有内容保持原有外观；只在必须完整显示技术文字的地方开启[技术宽表布局](/zh/docs/components/table/#wide)或文件树的 `wrap=true`。提供全部四套风格的站点，继续使用 `preset: paper` 和显式的 `[paper, slate, ink, terminal]` 菜单。[1.3.1 发布说明](/zh/blog/release/1.3.1/)列出了这些修复以及贡献者致谢。

## 升级到 1.2.0 {#preparing-1-2}

> [!IMPORTANT] 默认外观改为 Paper
> 站点必须保留原有外观时，在采用 1.2.0 之前设置 `params.ui.preset: slate`。`preset_menu: true` 开启读者自选，默认仍为 false。Ink 与 Terminal 只有在被设为预设或写进菜单列表时才会出现，它们的按钮不带实验标记。自定义的深色品牌选择器按[品牌外观](/zh/docs/customize/brand/#visual-presets)中的说明检查。

除外观变化外，1.2.0 不需要迁移内容。请检查：

- 所选预设、深浅色图标、键盘与移动端菜单、已保存的偏好，以及自定义的字体与强调色。太阳表示浅色，月亮表示深色；切换风格不能改变已保存的深浅色偏好。
- 显式导航、隐藏的子树、页面链接、博客分页的 canonical，以及缺少译文的页面的 SEO 备用链接。
- 只命中关键词的 CJK 搜索摘要，以及标题含字面百分号的大纲链接。对比 Windows 上或挂载进来的内容的编辑、历史与新建子页链接，映射结果必须是仓库相对路径。
- 禁用或拦截 JavaScript 时的 Landing 内容、指标格式是否保留、弹窗与快捷键、复制回退、Draw.io 控件，以及窄屏下的编号公式。
- 生产构建中的图表端点与资源 alt 元数据：格式错误的值现在会告警并安全回退。要有意关闭渲染，设置 `params.plantuml: false` 或 `params.drawio.enable: false`。
- 发布 PDF 或转换内容时使用修订后的 PDF 与迁移工具。审查 PDF 的远程资源开关和迁移 diff，包括嵌套在列表中的代码示例。

## 从 1.0 升到 1.1 {#from-1-0}

从 1.0.0 升级到 1.1.0 不需要迁移源码，模块的 Go 1.27.0 声明与 1.0.0 相同。
当前升级统一使用 Hugo Extended 0.168.0 验证；历史工具链信息保留在
[1.1 发布说明](/zh/blog/release/1.1.0/)中。

选择新固定版本前，检查这些受影响的页面与行为：

| 范围 | 1.1 行为与升级检查 |
| --- | --- |
| 语言 | 32 份界面目录均具有相同的原生消息结构。检查站点语言标签、复数计数与 RTL 方向；正文译文仍由站点负责。 |
| 分类法 | 根页变成术语卡片目录，并提供分类法切换器。检查分类法模板或 CSS 覆盖、作者头像与本地化面包屑。 |
| 侧栏 | 缓存树保留页面有效设置，没有 JavaScript 时也可使用。检查折叠、悬停恢复、移动抽屉与键盘焦点，隐藏内容必须退出焦点顺序。 |
| 分组 | `sidebar_divider: true` 保留分区子文档。仅在明确不发布分组自身输出时添加 `build.render: never`；检查子导航、面包屑、翻页、Print 与 Book 目录。 |
| 根菜单 | 显式 `sidebar_root_menu: false` 对自根分区也生效；当前可链接的根仍作为位置标记显示。 |
| 自定义脚本 | 若还需支持 1.0.0，先检测 `OinkSidebar` 与 `OinkCommandPalette.registerSearchTail`。通过 API 恢复分支状态，不要直接修改 class 或 ARIA 属性。 |
| 文章复制 | 启用图片缩放时，以纯文本与富文本 HTML 复制图片和图注。预览提示不得进入文章复制内容，缩放与键盘操作仍需正常工作。 |
| Print 与 Redoc | 检查单页和 Book 聚合 Print、标题与标签页链接，以及真实部署前缀下的本地 Redoc 规范。本地规范路径相对于 `static/`。 |
{.fields}

`params.ui.image_zoom` 与 `params.offline_search` 仍默认关闭。新搜索钩子不会启用远程
服务，也不会添加查询遥测。`params.ui.scroll_spy` 与页面级 `scroll_spy` 在 1.x 中仍
作为 no-op 接受；移除无效补丁不影响普通大纲跟踪。

将受影响的站点级主题副本与新实现比较后再更新或移除。保留旧图片缩放脚本或侧栏
partial，会让站点继续使用旧实现，无法获得上游修复。

在文档站验证本地主题修改时，使用同级主题 checkout，不要提交文件系统模块替换：

```bash {title="终端 — 在 oink.pgsty.com 目录内"}
make check
make browser
make dev
```

这些命令验证的是本地 checkout。验收正式版本时，固定已发布标签，在没有模块替换的情况下
构建，并验证部署后的页面。创作与 API 细节见[内容分组](/zh/docs/write/organize/#group-only)、
[侧栏契约](/zh/docs/design/shell/#sidebar-runtime)、
[搜索动作](/zh/docs/customize/panel/#search-tail) 与[图片缩放](/zh/docs/components/image/#zoom)。

## 从 0.4 升级 {#from-0-4}

如果站点起步于 OINK 0.4，升级后某个页面多了或少了某项功能，先看这几项改变了的默认行为：

- 顺序翻页默认开启。`docs`、`book`、`blog` 页面末尾都有上一页 / 下一页；文档沿侧栏树排列，博客按时间排列。不属于任何序列的页面设 `pager: false`。
- 顶部导航栏在所有布局上都显示。紧凑状态只有一行图标导航，没有第二套移动端手风琴菜单，依赖旧移动菜单的本地脚本和测试要删掉。某个栏目不要导航栏时，在 cascade 里设 `navbar_enabled: false`。
- 页脚默认对全站使用 `fat`，只接受 `fat`、`slim` 或 `none`。页脚数据放在 `data/footer/<语言>.yaml`，单语言站点用 `data/footer.yaml`；`data/home` 里残留的 `footer` 键会告警并指出新位置。
- 单键导航默认开启：`/` 打开完整搜索，`\` 只进入命令模式。培训材料里描述旧行为的地方要更新。页面操作移到了面包屑旁边的拆分按钮上。
- 代码块的 DOM 变了：`.td-code` 外壳包在原来的 `.highlight` 外面，`.highlight` 与 `.chroma` 都还在。站点 CSS 里 `.td-content > .highlight` 这类子选择器，要改成后代选择器 `.td-content .highlight`。
- 两个 ICP 页脚键 `footer_icp` 与 `footer_icp_url` 合并为一个支持行内 Markdown 的字符串：

  ```yaml {title="hugo.yml"}
  params:
    footer_center_info: '[京ICP备00000000号](https://beian.miit.gov.cn/)'
  ```

- 数学公式需要在站点自己的配置里开启 Goldmark passthrough，因为 Hugo 不会合并主题的 `markup` 设置。站点用到 `\(…\)`、`\[…\]` 或 `$$…$$` 时，在它的 `hugo.yml` 里开启 passthrough，见[公式](/zh/docs/components/math/)。

上面每个键都在[配置总览](/zh/docs/customize/config/)与[布局与页面类型](/zh/docs/customize/layout/)中有说明。0.4 的 shortcode 用下面的迁移工具转换。

## 内容迁移工具 {#migration-toolkit}

如果内容里还在用 `alert`、`tabpane`、`imgproc` 这类 0.4 shortcode，用 `oink06.py` 转换，不必手改几百个文件。它随主题仓库提供，只依赖 Python 标准库：

```bash {title="终端"}
git clone https://github.com/pgsty/oink
cd oink
git checkout --detach v1.5.1

# 1. 只读盘点：一次看多个站点要改什么，可导出 Markdown / JSON 报告
python3 bin/migrations/oink06.py report --sites ~/sites/product-docs ~/sites/handbook --md report.md

# 2. 干跑：打印每个文件的 diff 与计数，不写任何东西
python3 bin/migrations/oink06.py migrate --site ~/sites/product-docs

# 3. 真改：原子写入
python3 bin/migrations/oink06.py migrate --site ~/sites/product-docs --write

# 4. 查残留：还有旧语法时退出码为 1
python3 bin/migrations/oink06.py check --site ~/sites/product-docs
```

- 默认就是干跑，只有 `--write` 才会改文件。先干跑，读 diff，再写入。
- 第二次运行必须零改动。第二次 `--write` 仍报告改动，说明有转换不收敛，停下来检查那些文件。
- 代码围栏里的文字不会被改动，文档中示范旧写法的代码块因此完好无损。
- 工具无法表达的构造原样保留，并附上 `file:line` 与原因列出来，作为手工处理的清单，而不是失败。

想一次只转一类，用 `--only` 加上语法映射表最后一列的键：

```bash {title="终端"}
python3 bin/migrations/oink06.py migrate --site ~/sites/handbook --only callout,tabs --write
```

转换之后重新构建，读一遍告警，再逐页看渲染结果。工具保证语法正确，每页是否仍表达了你的本意，要由你来确认。

## 0.4 → 当前语法映射 {#syntax-map}

| 0.4 的写法 | 当前写法 | `--only` 键 |
| --- | --- | --- |
| `{{%/* alert color= title= */%}}`、`{{%/* details */%}}`、`{{%/* pageinfo */%}}`、手写 `<details><summary>` | `> [!TYPE] 标题` / `> [!DETAILS]-` | `callout` |
| `{{</* tabpane */>}}` + `{{%/* tab header= */%}}`、`{{</* code-group */>}}` + `{{</* code-tab */>}}` | 相邻围栏加 `{tab= group= value=}`；正文型标签页用 `{{</* tabs */>}}` + `{{</* tab */>}}` | `tabs` |
| `{{</* filetree */>}}` 与 `filetree/folder`、`filetree/file` | `filetree` 数据围栏 | `filetree` |
| `{{</* gallery */>}}` 与 `gallery/image` | `gallery` 数据围栏 | `gallery` |
| `{{</* echarts */>}}`、`{{</* infographic */>}}` | 同名数据围栏（`$fn:` 不变，`js` 子围栏要挪到 `window.OinkEchartsFunctions`） | `datafence` |
| `doc-cards` / `doc-card`、`nav-cards` / `nav-card`、`card` / `cardpane`、`doc-carousel` | `{{</* cards */>}}` + `{{</* card */>}}`，或链接列表加 `{.cards}` | `cards` |
| `{{</* imgproc */>}}`、`{{</* image */>}}` | `![alt](src)` 加属性行 `{command= options= caption=}` | `image` |
| `{{</* readfile file= */>}}` | `{{</* include file= */>}}` | `include` |
| 围栏属性 `{filename="x"}` | `{title="x"}` | `fencetitle` |
| `{{</* badge outline= */>}}` | 去掉 `outline` 参数 | `badge` |
| `{{</* example */>}}` + 围栏、`{{</* book-figures kind="tbl" */>}}` | `{{</* eg */>}}…{{</* /eg */>}}`、`{{</* book-tables */>}}` | `eg` |
| `{{%/* _param x */%}}`、`iframe`、`conditional-text`、`blocks/*`、`netlify`、不带 kind 的 `xref` | 工具只报告，需要手工处理 | `reportonly` |
{.fields}

每种新写法的样子和参数，见[组件](/zh/docs/components/)中对应的页面。

## 从 Docsy 迁移 {#from-docsy}

OINK 是 Docsy 的硬分支：内容模型、`td-` 命名、Sass 变量、大部分 front matter 都还在。迁移的核心动作是删掉站点里复制的公共外壳，让主题的实现接管，而不是重写正文。

1. 固定目标版本。在 `go.mod` 里换成 OINK 的发布标签，或者用完整的版本化归档。评估期可以用不提交的 `go.work` 指向本地 checkout。

1. 清点覆盖项。把 `layouts/`、`assets/`、`static/` 下每个站点级文件归成四类：公共外壳的副本（验证后删）、OINK 已提供的组件（删或机械重命名）、品牌定制（保留，缩到最小 hook）、业务专属数据与交互（留在站点）。按引用关系删，不要清空 `layouts/`：首页、下载页这些地方可能还在调用你要删的 partial。

1. 搬配置。`title`、`languages.*`、`github_repo`、`github_branch`、`page_width`、`params.ui.*` 全部留在原来的语义位置，OINK 没有另起一套命名空间。搜索与 Logo 这类只要打开对应的键：

   ```yaml {title="hugo.yml"}
   params:
     logo: img/product.svg
     offline_search: true
   ```

   Docsy 的驼峰式检索键在 OINK 中已改名：`offlineSearch`、`offlineSearchIndex`、`offlineSearchMaxResults`、`offlineSearchOnServe`、`offlineSearchSummaryLength` 一律改为下划线形式。这一步要自己盯着改——那份「中断构建并报出新键名」的迁移登记表已经删除，旧键现在只是一个没人读的键，检索会一声不响地保持关闭。

1. 字体与样式的兼容点。站点的 `assets/scss/_variables_project.scss` 里那些 Docsy Sass 变量仍然生效，会作为字体角色的种子值，不用为了升级把它们删掉：`$td-fonts-serif`、`$font-family-sans-serif`、`$headings-font-family`、`$font-family-code` 各自喂给对应的字体角色。Docsy 的 Google Fonts 开关 `$td-enable-google-fonts`、`$td-google-font-name` 与 `$td-web-font-path` 主题已不再读取，留在文件里不影响构建，也不产生任何效果：OINK 自带 Inter、Chakra Petch 与 IBM Plex Mono，任何预设都不向 Google Fonts 发请求。想换字体走 token 层，见[品牌外观](/zh/docs/customize/brand/)。

1. 换 shortcode。Docsy 的 `alert`、`pageinfo`、`tabpane`、`card` 系列都有当前对应
   形态，用上面的[迁移工具](#migration-toolkit)批量转，`--only` 一类一类来。

1. 一次删一组，每组构建一次。在临时副本里演练，记下主题 commit、Hugo 版本、删了哪些文件、产出多少个 HTML；确认等价之后再在生产分支上重做一遍。
{.steps}

第二步里「验证后删」的那一类，通常是这些文件：

- `layouts/baseof.html` 与公共的 docs / blog `baseof*.html`；
- navbar、footer、sidebar、TOC、search、head CSS 的 partial 及其对应 hook；
- 旧的品牌文档外壳 partial；
- `asciinema`、`echarts`、`infographic`、`doc-carousel`、`details`、`tab` / `tabpane`、card 与 `param` 的 shortcode 副本；
- 只服务于上述实现的 JavaScript、Lunr 副本、轮播代码与 SCSS；
- 不再被任何站点资源需要的 PostCSS 与 Autoprefixer 步骤。

删完之后有两类问题会浮出来。

站点自己的脚本报 `$ is not defined`：主题不带 jQuery，它以前由 Docsy 在每个页面的 `<head>` 里加载。主题的功能都不需要它，仍然需要的站点自己引入：

```html {title="layouts/_partials/hooks/head-end.html"}
<script src="{{ (resources.Get "js/jquery.min.js").RelPermalink }}"></script>
```

用 Docsy `blocks/*` 搭的首页在 OINK 构建中报
`template for shortcode "blocks/cover" not found`：主题没有这一组 shortcode。改用
`data/home/<语言>.yaml` 的首页分区，或给页面写 `layout: landing`，见
[首页与落地页](/zh/docs/customize/home/)。

## 相关 {#related}

- [发布上线](/zh/docs/admin/deploy/) — 回滚部署
- [排错与检查](/zh/docs/admin/troubleshooting/) — 升级后如何读构建报错
- [本地预览](/zh/docs/admin/preview/) — 清缓存与对着本地主题预览
- [从零建站与其它安装方式](/zh/docs/start/from-scratch/) — 四种安装方式的取舍
- [组件总览](/zh/docs/components/) — 每个组件的当前写法

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/admin/upgrade.zh.md)
