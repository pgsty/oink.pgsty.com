---
title: Starter 仓库导览
linkTitle: 仓库导览
description: oink-starter 的文件级地图：身份、语言、首页、内容、导航、品牌、部署与固定主题分别由哪里管理。
weight: 20
search_keywords: [Starter 结构, 仓库导览, 目录结构, anatomy, hugo.yaml, content, data home, workflows]
aliases:
  - /docs/about/architecture/
---

本页说明从 [`pgsty/oink-starter`](https://github.com/pgsty/oink-starter)
创建的仓库，不再介绍大得多的 `oink.pgsty.com` 文档与回归测试仓库。主题源码不会
复制进任何一个站点：`go.mod` 以 Hugo Module 形式固定版本，Hugo 把解析结果存进
Go 模块缓存。

## 顶层地图 {#layout}

```filetree {title="oink-starter/"}
- oink-starter/
  - hugo.yaml                         # 身份、语言、输出、参数与模块导入
  - go.mod                            # 站点模块与精确 OINK 版本
  - go.sum                            # 模块校验和
  - examples/
    - hugo.single.yaml                # 仅英文的完整 profile
    - hugo.bilingual.yaml             # 英文 + 中文的完整 profile
  - data/
    - home/
      - en.yaml                       # 每种语言一份精简落地页
      - zh.yaml
      - fr.yaml
  - content/
    - _index.md                       # 各语言首页根
    - _index.zh.md
    - _index.fr.md
    - docs/                           # 简介、快速上手、教程、参考
    - blog/                           # 文章、设计记录、发布说明
    - book/                           # 介绍 Starter 的连续教程
  - assets/
    - icons/logo.svg                  # 经 Hugo 处理的项目 Logo
  - static/
    - favicon.svg                     # 原样复制到站点根
  - i18n/
    - fr.yaml                         # Starter 自有法语界面覆盖
  - .github/workflows/
    - github-pages.yaml               # 严格构建与 GitHub Pages 部署
    - cloudflare-pages.yaml           # 严格构建与 Cloudflare Direct Upload
  - README.md                         # 面向仓库维护者的操作摘要
  - LICENSE                           # 模板源码许可证
```

生成的 `public/`、`resources/`、`.hugo_build.lock` 与模块缓存是被忽略的构建状态，
不是源码。

## 最先修改什么 {#change-first}

| 路径 | 管什么 | 第一步 |
| --- | --- | --- |
| `hugo.yaml` | 身份、规范 URL、语言、输出、主题功能、可选集成 | 先定语言，再改两个标着 `CHANGE ME` 的值 |
| `data/home/` | 首页的标语、卡片与行动入口 | 先改好一种语言，再翻译到其它语言 |
| `content/` | 首页以外读者看到的一切 | 替换示例页面；决定整体删除某个部分之前，保留该栏目的 `_index.md` |
| `assets/icons/logo.svg` | 顶部导航栏里的 Logo | 有了正式图形再替换 |
| `static/favicon.svg` | 浏览器标签页图标 | 与 Logo 一起替换 |
| `hugo.yaml` 中的 `params.github_*` | 编辑、历史、新建页面与 issue 链接 | 仓库建好之后再取消注释 |

## 哪些必须保留 {#keep}

- **`go.mod` 与 `go.sum`。** 两者一起固定 OINK 版本并校验下载内容，都要提交。升级主题时单独做一次提交，便于审阅，也便于回退。
- **`hugo.yaml` 中的三项 Goldmark 设置与 `markup.highlight.noClasses: false`。** 步骤、卡片、参数表、图片属性和 Book 引用目标都写成 Markdown 属性行，缺了这些设置就会原样显示为文字。见 [Goldmark 前置设置](/zh/docs/customize/config/#goldmark)。
- **`outputs`。** 删掉 `markdown`、`LLMS` 或 `print`，就分别失去页面的 Markdown 版本、供 agent 使用的 `llms.txt` 索引，或打印视图。
- **两个 workflow 中的 `fetch-depth: 0`。** Starter 设置了 `enableGitInfo: true`；浅克隆时所有页面会显示同一个最后修改日期。
- **CI 中的 `GOWORK: off` 与 `HUGO_MODULE_WORKSPACE: off`。** 否则 Go workspace 可能用另一份副本替换已发布的主题版本，部署出去的站点就不是你验证过的那一个。

## 可选内容区 {#optional}

Docs、Blog 与 Book 是彼此独立的顶层内容区。安全删除其中一个的顺序是：

1. 删除对应的 `content/<surface>/` 内容树；
1. 删除首页指向它的卡片或链接；
1. 确认其它页面不再链接它；
1. 严格构建，并检查剩余顶部导航。
{.steps}

不要只删除某种语言的栏目根：那会形成难以区分「有意不对称」与「漏译」的语言专属导航
和回退行为。要么在所有已启用语言中删除整个内容区，要么明确记录这种不对称。

完成语言选择后，`examples/` 下两个配置 profile 可以删除，也可以作为参考保留；真正
生效的站点配置只有根目录 `hugo.yaml`。

## 内容与导航 {#content-navigation}

在 Docs 与 Book 中，目录结构和 `weight` 决定侧栏顺序，也决定上一页 / 下一页的顺序。顶部导航来自各栏目 `_index.md` 中的 `menus.main`：Docs 的子栏目声明了 `parent: docs`，因此成为 Docs 的下拉菜单。译文 `_index` 重复相同的 `identifier`、`parent` 与 `weight`，只翻译可见的标题。

Docs 采用一种常见的文档模型，每个栏目只回答一类问题：

- **简介** 说明项目做什么、为什么。
- **快速上手** 带新用户得到第一个可用结果。
- **教程** 完整地教会一项任务。
- **参考** 记录精确的、受支持的行为。

可以按项目需要改名或重组这些栏目，但要让不同类型的回答各归其位：读者想查一个参数，不应该被迫读完一篇教程。

## 语言模型 {#languages}

英文文件以 `.md` 结尾，中文和法语译文以 `.zh.md`、`.fr.md` 结尾，与原文并排放置。首页在 `data/home/` 下每种语言一个数据文件。`hugo.yaml` 的 `languages` 块设定每种语言的标签、locale、顺序、站名与站点描述；`i18n/fr.yaml` 调整少量主题界面文字的法语措辞。

`examples/` 下的两份 profile 仍然声明了它们禁用的语言，这样 Hugo 依旧把 `.zh.md`、`.fr.md` 认作译文，而不是多出来的英文页面。如何选择语言组合，见上手流程的[第一层](/zh/docs/start/starter/#languages)。

## OINK 在哪里 {#theme}

两个文件建立模块边界：

```yaml {title="hugo.yaml"}
module:
  imports:
    - path: github.com/pgsty/oink
  hugoVersion:
    extended: true
    min: '{{< param hugoMinVersion >}}'
```

```go-mod {title="go.mod"}
module github.com/OWNER/PROJECT-DOCS

go 1.26.0

require github.com/pgsty/oink v0.8.2
```

这份 [Starter 快照](https://github.com/pgsty/oink-starter/tree/46694989f178f14bad4b5de26e1baeaab1e8758f) 固定使用 `v0.8.2`。运行 `hugo mod graph` 可查看项目实际解析到的版本。

## 部署文件 {#deployment}

在[这次 Starter 提交](https://github.com/pgsty/oink-starter/tree/46694989f178f14bad4b5de26e1baeaab1e8758f)中，两条部署工作流都使用`go.mod` 中的 Go 版本（1.26.0） 和 Hugo Extended 0.165.0。

GitHub Pages workflow 在推送 `main` 后自动运行；仓库设置必须选择 GitHub Actions
作为 Pages Source。Cloudflare workflow 默认手动运行，只有仓库变量
`CLOUDFLARE_PAGES_ENABLED=true` 存在时才自动执行；所需账号 ID 与 API token 始终
保存在仓库 secrets 中。

只保留实际运营的部署路径。Cloudflare Direct Upload 与 Cloudflare Git integration
是同一个项目的两种所有权模型，不是应当同时运行的两道关卡。

## 安全的定制顺序 {#order}

1. 证明未修改的预览可用。
1. 先选择语言，再修改身份。
1. 替换一种首页，再补齐译文。
1. 替换内容并验证导航。
1. 品牌与阅读功能一次只改一组。
1. 启用完整的外部集成。
1. 执行严格生产构建。
1. 部署，再独立验证生产环境。
{.steps}

仓库已经属于自己后，每层之间做一次提交。小边界能让后续回归与回滚明确归因到一个决定。

## 验证 {#verify}

```bash
hugo mod graph | grep github.com/pgsty/oink
hugo --cleanDestinationDir --gc --minify --environment production \
  --printPathWarnings --panicOnWarning
git status --short
```

模块图应显示固定发布，构建没有警告或错误，Git 状态只包含源码修改而没有 `public/` 或
缓存。之后打开所有已启用语言的根，以及代表性的 Docs、Blog、Book 路由，再进入部署。

## 相关 {#related}

- [使用 OINK Starter](/zh/docs/start/starter/) — 逐层修改这些文件
- [从零建站](/zh/docs/start/from-scratch/) — 不采用这套内容模型，只接入 OINK
- [组织内容](/zh/docs/write/organize/) — 目录、`weight` 与 `_index.md` 如何构成侧栏
- [配置总览](/zh/docs/customize/config/) — 每个站点参数及其默认值
- [发布上线](/zh/docs/admin/deploy/) — 托管商、`baseURL` 与线上检查

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/start/anatomy.zh.md)
