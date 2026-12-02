---
title: 从零建站与其它安装方式
linkTitle: 从零建站
description: 从空目录搭一个最小 OINK 站点，以及 Module / submodule / 离线归档 / 固定版本源码副本四种安装方式的取舍。
weight: 30
search_keywords:
  [
    从零建站,
    安装,
    hugo mod init,
    hugo mod get,
    submodule,
    离线,
    vendor,
    go.work,
    from scratch,
    install,
    Hugo Module,
  ]
aliases:
  - /docs/tutorial/install/
  - /docs/tutorial/create-site/
  - /docs/tutorial/configuration/
---

这是推荐路径 [OINK Starter](/zh/docs/start/starter/) 的手工替代方案。本页从空目录
搭建一个最小 OINK 站点：一份精简 `hugo.yml` 加一条 `hugo mod get`，得到一个可预览
的单语站点。代价是首页、示例内容、部署 workflow 与每种组件用法都要自己组装。

已有 Hugo 站点时，按下方[接入现有站点](#existing-site)操作；已有 Docsy 站点见[版本升级](/zh/docs/admin/upgrade/)。

后半部分是四种安装方式的取舍：Hugo Module、Git submodule、离线归档、固定版本源码副本。
当前开发与验收统一使用 Go 1.27.3 与 Hugo Extended 0.168.0。
Hugo 默认基线保持固定，不再测试或适配旧版本。

> [!NOTE] OINK 1.4.0 构建要求
> 维护中的站点使用 Hugo Extended 0.168.0 及其内置 LibSass，无需安装外部 Sass。
> 上游 LibSass 弃用告警保持可见并接受审阅；不要启用 `--panicOnWarning`
> 或 `HUGO_PANICONWARNING`。

在已有 Hugo 模块站点中，运行下面的命令固定此版主题，然后检查依赖图。

```sh
hugo mod get github.com/pgsty/oink@v1.4.0
hugo mod graph
```

这个示例使用 Hugo Extended 的内置 LibSass 编译主题 SCSS。原站的 `hugo.yml` 声明 Hugo 0.168.0；本版修订稿已用 Hugo Extended 0.169.0 构建。

## 从空目录到第一页 {#scaffold}

1. ### 建骨架并获取主题 {#skeleton}

   ```bash
   hugo new site --format yaml my-docs
   cd my-docs
   git init
   hugo mod init github.com/example/my-docs
   hugo mod get github.com/pgsty/oink@v1.4.0
   ```

   `hugo mod init` 后面跟的是你自己站点的模块路径，通常就是仓库地址。`hugo mod get` 会写出 `go.mod` 与 `go.sum`，两个都要提交。

   构建前创建 `.gitignore`，避免把生成文件加入 Git。完成首个提交前，保持 `enableGitInfo` 关闭：

   ```gitignore {title=".gitignore"}
   /public/
   /resources/
   /.hugo_build.lock
   /.hugo_cache/
   ```

   最新版本号在 [GitHub Releases](https://github.com/pgsty/oink/releases)；本页出现的 `v1.4.0` 是本站当前固定的版本。生产站点固定到发布标签，不要跟随 `main`：`@latest` 是一次性解析动作，不是版本策略。

1. ### 写 `hugo.yml` {#config}

   仅对这个新站：把生成的 `hugo.yaml` 改名为 `hugo.yml`（Hugo 两者都接受），再用下面内容替换。已有站点应合并所需配置，不要整份覆盖：

   ```yaml {title="hugo.yml" collapse=30}
   title: Product Docs
   baseURL: https://docs.example.com/
   defaultContentLanguage: en
   # enableGitInfo: true        # 页面「最后修改」时间来自 git，完成首次 Git 提交后再打开

   languages:
     en:
       label: English
       locale: en-US
       weight: 1
       title: Product Docs
       params:
         description: Everything about running Product in production
       menus:
         main:
           - { name: Docs, pageRef: /docs, weight: 20 }
           - { name: Blog, pageRef: /blog, weight: 50 }

   # 三项 Goldmark 前置：OINK 的原生 Markdown 组件全靠它们
   markup:
     goldmark:
       renderer:
         unsafe: true # 允许内容里的行内 HTML
       parser:
         attribute:
           block: true # {.steps} {.cards} {caption=} 这类属性行
         wrapStandAloneImageWithinParagraph: false # 块级图片才能带属性行
     highlight:
       noClasses: false # 代码配色跟随深浅色模式

   params:
     offline_search: true
     github_repo: https://github.com/example/product-docs
     copyright:
       authors: '[Example Inc.](https://example.com/)'
       from_year: 2026
     ui:
       dark_mode: true
       sidebar_menu_foldable: true
       section_index: cards

   outputs:
     home: [HTML, markdown, LLMS]
     page: [HTML, markdown]
     section: [HTML, RSS, print, markdown]

   module:
     imports:
       - path: github.com/pgsty/oink
     hugoVersion:
       extended: true
       min: '{{< param hugoMinVersion >}}'
   ```

   五段分别管什么：

   | 段 | 管什么 | 少了会怎样 |
   | --- | --- | --- |
   | 顶层 + `languages` | 站名、域名、语言与顶栏菜单 | `baseURL` 不对，线上所有绝对链接指错 |
   | `markup.goldmark` | 三项组件前置 | 属性行变成正文里的一行 `{.steps}` |
   | `params` | 搜索、仓库链接、外壳开关 | 交互功能默认关闭，主题不替站点决定 |
   | `outputs` | 每页的 `.md`、`llms.txt`、打印页 | 页面菜单里没有「复制 Markdown」，也没有打印视图 |
   | `module` | 引用主题、声明 Hugo 下限 | 构建时找不到主题 |

   写公式还需要 Goldmark 的 passthrough 扩展，见[公式](/zh/docs/components/math/)。每个键的完整含义与默认值见[配置总览](/zh/docs/customize/config/)。

1. ### 写第一页 {#first-page}

   `content/` 下的每个一级目录是一个分区，目录结构就是侧栏结构。文档分区至少要有一个 `_index.md`：

   ```markdown {title="content/docs/_index.md"}
   ---
   title: Docs
   linkTitle: Docs
   description: Everything about running Product in production.
   weight: 20
   ---

   从[安装](/docs/install/)开始。
   ```

   ````markdown {title="content/docs/install.md"}
   ---
   title: Install
   description: Install Product on a fresh machine.
   weight: 10
   ---

   ## Prerequisites {#prerequisites}

   > [!IMPORTANT]
   > Product 需要 PostgreSQL 18 或更高版本。

   ## Install {#install}

   ```bash
   curl -fsSL https://get.example.com | bash
   ```
   ````

   标题写显式 `{#id}`：后续加译文时两种语言的锚点才能对应。页面写法见[编写页面](/zh/docs/write/pages/)。

1. ### 预览 {#preview}

   ```bash
   hugo server
   ```

   打开 <http://localhost:1313/docs/>，Docs 分区中应列出 Install。添加首页内容之前，根地址的首页仍为空。修改 Install 页面，确认预览随之更新。
{.steps}

## 接入现有站点 {#existing-site}

在一个分支上操作，原有的配置文件和内容保持不动，不需要 `hugo new site`。

1. 站点没有 `go.mod` 时，用自己仓库的模块路径执行 `hugo mod init`；已经有的话保持不变。
1. 执行 `hugo mod get github.com/pgsty/oink@v1.4.0`。
1. 在配置里把旧主题的引用换成 `module.imports` 下的 OINK 条目，无关的导入保持原样。再从[下方示例](#config)合并三项 `markup.goldmark` 设置与 `markup.highlight.noClasses: false`。只合并这几项，不要整份复制：示例是一个全新站点的完整配置，会冲掉你自己的设置。
1. 找出仍在沿用旧主题行为的地方：站点自己 `layouts/` 与 `assets/` 下的模板和资源、旧主题的短代码，以及 front matter 里的 `type`、`layout`。哪里坏了改哪里，内容不要动。
1. 执行 `hugo`，再用 `hugo server` 打开一篇有代表性的现有页面，检查导航、图片和代码块。确认无误后再开启可选的 OINK 功能，最后按[验证](#verify)收尾。
{.steps}

## 其它安装方式 {#install-methods}

Hugo Module 是默认推荐，因为版本解析和 `go.sum` 校验都由 Hugo 自动完成。另外三种方式适用于特定约束：网络无法访问 Go 模块代理、构建平台不提供 Go，或组织要求把审查过的主题副本放进自己仓库。除 `hugo mod vendor` 外，它们都改用 `theme: oink` 替代 `module.imports`，版本跟踪与完整性校验由你自行负责。

### 四种方式对比 {#comparison}

| 方式 | 需要 Go | 版本可审计 | 主题源码进你的仓库 | 适用场景 |
| --- | --- | --- | --- | --- |
| **Hugo Module** | 是 | `go.sum` 自动校验 | 否 | 默认推荐 |
| Git submodule | 否 | 仓库记录精确 commit | 以引用形式 | 不用 Go 且希望在 Git 中固定引用 |
| 离线归档 | 否 | 手工核对 checksum | 是 | 隔离网络 / 离线构建与部署 |
| 固定版本源码副本 | 否 | 记录标签与校验值 | 是 | 托管平台要求仓库包含完整文件树 |

### Hugo Module（推荐） {#hugo-module}

```bash {title="终端"}
hugo mod init github.com/example/product-docs
hugo mod get github.com/pgsty/oink@v1.4.0
```

```yaml {title="hugo.yml"}
module:
  imports:
    - path: github.com/pgsty/oink
```

用 `hugo mod graph` 查看实际解析到的版本，用 `hugo mod get -u` 升级。每台构建机器都需要安装 Go。

### Git submodule {#git-submodule}

站点仓库记录主题的确切 commit：

```bash {title="终端"}
git submodule add https://github.com/pgsty/oink.git themes/oink
git -C themes/oink fetch --tags
git -C themes/oink checkout v1.4.0
git add .gitmodules themes/oink
```

```yaml {title="hugo.yml"}
theme: oink
```

CI 在运行 Hugo 之前必须初始化 submodule，否则 `themes/oink` 是空目录：

```bash {title="CI 检出步骤"}
git submodule update --init --recursive
```

### 离线归档 {#offline-archive}

网络隔离环境使用。两条路径，都先在联网机器上准备，再整体搬入。

**用 `hugo mod vendor`**：把已解析的主题源码固化进站点目录，之后构建既不联网也不需要 Go。

```bash
hugo mod vendor          # 生成 _vendor/，里面是主题的完整源码树
tar czf ../my-docs.tgz . # 把归档写到正在打包的目录之外
```

`_vendor/` 存在时 Hugo 优先使用它（`hugo mod graph` 输出 `+vendor`），`hugo.yml` 里的 `module.imports` 保持不变。这一步需要 Go，之后的构建不需要。升级主题要回到联网环境重新执行 `hugo mod get` 与 `hugo mod vendor`。

`_vendor/` 只收主题挂载出来的目录（`assets` `data` `i18n` `layouts` `static`）以及 `hugo.yaml` 与 `theme.toml`，不含 `LICENSE`、`NOTICE` 与 `VENDOR.json`。要对外分发这份归档，把这三个文件从主题仓库一并取来。

**用 tag 源码归档**：不建 Go 模块，直接把某个版本的主题解压到 `themes/oink/`。

```bash
curl -L -o oink.tar.gz \
  https://github.com/pgsty/oink/archive/refs/tags/v1.4.0.tar.gz
mkdir -p themes/oink
tar xzf oink.tar.gz -C themes/oink --strip-components=1
```

```yaml {title="hugo.yml"}
theme: oink
```

主题仓库的根目录就是模块根目录，解压出来直接是 `layouts/`、`assets/`、`i18n/`、`static/` 这一层，不需要再进入下一级。重新分发时必须保留 `LICENSE`、`NOTICE` 与 `VENDOR.json`。最后一个记录了每个第三方运行时的版本、来源、许可证路径与 SHA-256，是离线审计的依据。

跨机器传输时，在联网侧从不可变标签生成归档与校验值：

```bash
git clone --branch v1.4.0 --depth 1 \
  https://github.com/pgsty/oink.git oink
git -C oink archive --format=tar.gz --prefix=oink/ \
  --output=../oink-v1.4.0.tar.gz v1.4.0
shasum -a 256 oink-v1.4.0.tar.gz \
  > oink-v1.4.0.tar.gz.sha256
```

把归档与 `.sha256` 一起传入隔离环境，先校验再解压：

```bash
shasum -a 256 -c oink-v1.4.0.tar.gz.sha256
mkdir -p themes
tar -xzf oink-v1.4.0.tar.gz -C themes
```

离线构建前，请确认以下 11 项顶层文件与目录完整无缺：

```filetree {title="themes/oink/"}
- oink/
  - go.mod              # 模块路径声明，Hugo Module 方式解析用
  - hugo.yaml           # 主题默认参数与 Hugo 版本下限
  - theme.toml          # 主题元数据，theme: oink 方式需要
  - LICENSE             # Apache-2.0
  - NOTICE              # 上游署名，再分发时必须保留
  - VENDOR.json         # 第三方运行时清单：版本、来源、许可证路径、SHA-256
  - assets/             # SCSS、JS 与随主题分发的第三方运行时
  - layouts/            # 模板、partial、shortcode、render hook
  - static/             # 字体文件，原样发布
  - i18n/               # 32 份界面语言文件
  - data/               # 页尾出处行用的 SPDX 许可证表
```

### 固定版本源码副本 {#pinned-clone}

如果构建平台要求主题文件直接提交在站点仓库里，按[上文](#offline-archive)准备已校验的标签归档，解压到 `themes/oink/`，设置 `theme: oink`，连同标签与 SHA-256 校验记录一起提交。

不要直接 `git clone` 到 `themes/oink` 后提交：嵌套的 `.git` 目录会让 Git 只记录一个未初始化的 gitlink 指针，实际文件并没有进仓库。需要按引用跟踪时请用 [Git submodule](#git-submodule)。

## 用本地主题 checkout 开发 {#local-theme-checkout}

只有同时修改主题和站点时才需要这一节。把两个仓库克隆到同级目录：

```text {title="同级目录布局" copy=false}
~/pgsty/
├── oink/            # 主题
└── product-docs/    # 你的站点
```

`HUGO_MODULE_REPLACEMENTS` 只对当前这条命令把 Hugo 指向本地 checkout，`go.mod` 保持不变：

```bash
cd ~/pgsty/product-docs
HUGO_MODULE_REPLACEMENTS='github.com/pgsty/oink -> ../oink' hugo server
```

由 Starter 创建的站点已经把它封装成 `make dev`（checkout 不在 `../oink` 时设置 `THEME_DIR`），而 `make serve` 与 `make build` 仍然使用已发布的版本。Go workspace（`go work init` 加 `HUGO_MODULE_WORKSPACE=go.work`）能起到同样的作用。

两种做法都只影响你的本机，CI 与生产构建使用的始终是 `go.mod` 里的版本。不要提交 `go.work`，因为其中的路径只存在于你的机器上。要确认一次构建实际用的是哪个版本，见[同时开发主题](/zh/docs/admin/preview/#theme-workspace)。

## 验证 {#verify}

```bash
hugo mod graph                                       # 主题实际解析到哪一版
hugo --gc --minify --printPathWarnings
```

构建以 `Total in …` 结束、没有 `WARN` / `ERROR` 即通过。再确认：

- `/docs/` 打得开，侧栏里有你写的页面
- 顶栏有搜索框，搜得到刚写的标题
- 深浅色切换按钮在，切换后代码块配色跟着变（说明 `markup.highlight.noClasses: false` 生效）
- `git status --short` 只列出源码修改，生成产物已被忽略。Module 方式提交 `go.mod` 与 `go.sum`；其它安装方式保留各自的主题源码或 submodule 记录。

## 相关 {#related}

- [快速上手](/zh/docs/start/) — 在 Starter、既有 Hugo 站点与迁移之间选择
- [OINK Starter](/zh/docs/start/starter/) — 新站点的推荐路径
- [Starter 仓库导览](/zh/docs/start/anatomy/) — 模板中每个文件的职责
- [配置总览](/zh/docs/customize/config/) — `hugo.yml` 每个键的含义与默认值
- [编写页面](/zh/docs/write/pages/) — 第一页之后怎么继续写
- [版本升级](/zh/docs/admin/upgrade/) — 升级主题模块、从 Docsy 迁移

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/start/from-scratch.zh.md)
