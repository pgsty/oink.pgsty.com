---
title: 博客与文章
linkTitle: 博客与文章
description: 开一个博客栏目：目录约定、文章的 front matter、封面图、按年份分组的列表页与 RSS。
weight: 40
search_keywords: [博客, 文章, blog, post, RSS, Feed, 封面图, featured image, 作者, 日期, 分页]
---

博客文章与文档页的正文写法相同，区别在外壳：文章带日期、作者、标签与封面图，列表按日期倒序排列，栏目带 RSS。本页覆盖博客栏目的建立、文章 front matter、封面图、列表分页与 Feed。

## 一篇文章的 front matter {#front-matter}

```yaml {title="content/blog/release/0.4.0.zh.md"}
---
title: Oink 0.4.0 — 面向完整发布流程的场景组件体系
linkTitle: Oink v0.4.0        # 侧栏与翻页器里的短名
date: 2026-08-14              # 发布日期，决定排序与分组
lastmod: 2026-08-14
description: >-
  Oink 0.4.0 交付连续阅读与发布界面、可复用 Landing 页面、
  带稳定引用的 Book 出版能力，以及键盘优先的站点外壳。
author: OINK 维护者
categories: [发布]
tags: [Oink, Release]
---
```

与文档页不同的几点：

- `date` 必填。它决定文章在列表里的位置、年份分组与 RSS 时间。写在未来的日期默认不构建，`hugo server -F` 可以预览。
- `description` 渲染成正文上方的导语，不只是搜索摘要，因此写成给读者阅读的一句话。
- 用单数的 `author` 填写署名，支持行内 Markdown，例如 `author: '[Ada](/zh/about/)'`。
- 博客日期格式由 `params.time_format_blog` 决定，默认值为 `Monday, January 02, 2006`。可按语言设置本地日期格式。

双语文章成对存放，两种语言的 `date`、`author`、`weight`、`aliases` 保持一致；标题、描述、标签要翻译，提交 ID、版本号、命令和 URL 不翻译。

## 封面图 {#featured-image}

封面图既是文章在索引里那一行的缩略图，也是社交分享卡片上的图片。OINK 按下面的顺序取第一个找到的：

1. 文章 front matter 中 `images` 的第一项；
2. 文章页面包里文件名含 `featured` 或 `feature` 的图片，其次是含 `cover` 或 `thumbnail` 的图片；它会被裁切成合适的尺寸，图片资源自己的 `byline` 作为图注；
3. 从祖先栏目 `cascade` 继承来的 `images`，离得最近的优先。

第三种来源可以给整个栏目设一张默认图，没有自配图片的文章也能有缩略图：

```yaml {title="content/blog/release/_index.zh.md"}
cascade:
  images: [/images/release.webp]
```

要让某篇文章不继承这张图，在它的 front matter 里写 `images: []`；要让整个子栏目不继承，就写进子栏目的 `cascade`。这两种写法都不会屏蔽页面包自己提供的图片。站点级的 `params.images` 只用于分享卡片，不会成为索引缩略图。

### 文章正文中的显示效果 {#featured-image-article}

要在文章内显示图片，请在正文插入普通 Markdown 图片。

## 作者与署名 {#authors}

用单数的 `author` 填写署名，支持行内 Markdown，例如 `author: '[Ada](/zh/about/)'`。

## 系列 {#series}

用普通 Hugo 分类法归集相关文章，或在正文中按阅读顺序逐篇添加链接。

## 发布注记 {#release-notes}

带版本号的发布公告写成普通文章，惯例放在 `blog/release/` 下，`linkTitle` 带版本号（`Oink v0.4.0`）。需要发布卡片、资产表与校验和的下载页见[发布与下载页](/zh/docs/write/releases/)。

## 文章里用组件 {#components}

提示块、标签页、代码块、图片、表格的用法与文档页相同，语法见[组件总览](/zh/docs/components/)。文章正文的标题同样写显式英文 `{#id}`。

文章末尾的反馈 / 最后修改 / 翻页器 / 评论四块与文档页一致，见[编写页面](/zh/docs/write/pages/#page-end)。博客通常关闭反馈、保留评论。

## 建立博客栏目 {#layout}
博客是 `content/` 下的一个栏目，`type: blog` 使它使用博客外壳。子目录按发布方与受众划分，文章平铺其中。不要建年份目录，年份分组由列表页自动生成：

```filetree {title="本站的 content/blog/"}
- content/
  - blog/
    - _index.md                      # type: blog + cascade
    - _index.zh.md
    - oink/                          # 工程实践与公告
      - _index.zh.md                 # cascade: images: [/images/oink.webp]
      - oink-announcement.md
      - oink-announcement.zh.md
    - release/                       # 带版本号的发布注记
      - _index.zh.md                 # cascade: images: [/images/releasenote.webp]
      - 0.4.0.md
      - 0.4.0.zh.md
```

栏目根把类型下推给整棵子树，并设定该栏目共用的行为：

```yaml {title="content/blog/_index.zh.md"}
---
title: 博客
description: OINK 工程实践与发布注记
type: blog
icon: fa-solid fa-blog
sidebar_root_for: self      # 博客有自己的侧栏树
cascade:
  type: blog
  feedback: false           # 文章不问「这页有帮助吗」
  comments: true            # 但开评论
---
```

`params.ui.blog_section`（默认 `blog`）指明博客根的位置。目录另起名字时改这个参数，或按上面的写法用 `sidebar_root_for: self`。

侧栏里博客栏目默认展开，条目按日期倒序；给某篇文章写上 `weight` 会把它固定在最前。

## 列表页与分页 {#list}

栏目 `_index.md` 的正文之后，主题自动接上文章列表：按日期倒序平铺，不按年份分组；每条显示标题、日期、所属子栏目、标签、缩略图与正文前 250 字的摘要。

列表与卡片默认每页 12 篇，用主题的 `blog_index_size` 在 `hugo.yml` 里调整：

```yaml {title="hugo.yml"}
params:
  ui:
    blog_index_size: 20
```

博客栏目 front matter 中的同名键可以覆盖站点值。主题会把这个大小显式传给 Hugo 分页器，因此 `pagination.pagerSize` 不控制这里的列表。

### 文章列表行 {#list-cards}

博客索引用列表行展示文章。给每篇文章填写标题、日期和摘要，读者就能直接浏览。

## RSS {#rss}

哪些页面输出 Feed 由 `outputs` 决定。给 `section` 加上 `RSS`，每个栏目就有自己的 Feed：

```yaml {title="hugo.yml"}
outputs:
  home: [HTML, markdown, LLMS]
  page: [HTML, markdown]
  section: [HTML, RSS, print, markdown]
```

一旦写了 `outputs`，Hugo 的默认值就被整体替换，所以 `RSS` 必须显式写上。漏写的页面类型没有 Feed，构建也不会提醒你。

以上面的目录为例，`/zh/blog/index.xml` 包含全部文章（子栏目里的也算在内），`/zh/blog/release/index.xml` 只有版本公告。单篇文章没有自己的 Feed。每种语言各有一份 Feed，地址是该语言的路径加 `index.xml`；条目数上限由 Hugo 的 `services.rss.limit` 控制。在博客根和它的一级子栏目上，标题行的第一个按钮就是 RSS 链接，读者不必去猜地址。

全站都不要 Feed 时，直接关闭这一类输出，这比逐个页面类型删掉 `RSS` 更彻底：

```yaml {title="hugo.yml"}
disableKinds: [RSS]
```

组件在 Feed 里使用静态形态：折叠块展开，交互控件去掉。

## 分类与标签 {#taxonomy}

`tags` 与 `categories` 是 Hugo 的分类体系，主题把它们渲染成文章头部的 chip、右栏的标签云和顶栏的筛选菜单。启用、双语标签与按内容类型开关见[分类体系](/zh/docs/customize/taxonomy/)。

## 分享 {#share}

读者可以分享文章网址。站点如需提供特定分享入口，可在正文添加普通 Markdown 链接。

## 验证 {#verify}

打开博客列表、文章、对应译文和 RSS，分别核对日期、署名和链接。

## 相关 {#related}

- [编写页面](/zh/docs/write/pages/) — 正文怎么写
- [页面参数](/zh/docs/write/frontmatter/#blog) — 全部博客相关键及其类型与默认值
- [组织内容](/zh/docs/write/organize/) — 目录与侧栏
- [分类体系](/zh/docs/customize/taxonomy/) — 标签与分类
- [发布与下载页](/zh/docs/write/releases/) — 版本卡片与资产表

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/write/blog.zh.md)
