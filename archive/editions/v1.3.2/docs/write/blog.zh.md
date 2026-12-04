---
title: 博客与文章
linkTitle: 博客与文章
description: "写带日期、署名、系列与封面图的博客文章，并决定博客索引、RSS Feed 与分享栏如何呈现它们。"
weight: 40
search_keywords: [博客, 文章, blog, post, RSS, Feed, 封面图, featured image, 作者, 日期, 分页]
---

博客文章与文档页的正文写法相同，区别在外壳：文章带日期、作者、标签与封面图，列表按日期倒序排列，栏目带 RSS。本页覆盖博客栏目的建立、文章 front matter、封面图、列表分页与 Feed。

## 写一篇文章 {#front-matter}

在博客栏目里，每篇文章一个 Markdown 文件，放在哪个子目录都可以。文件路径决定 URL；文章出现在列表的哪个位置，由 `date` 决定，而不是由目录决定：

```yaml {title="content/blog/release/2.4.0.zh.md"}
---
title: 2.4 版发布：并行恢复与更快的 VACUUM
linkTitle: v2.4.0             # 侧栏与翻页器里的短名
date: 2026-08-14              # 发布日期，决定列表顺序
lastmod: 2026-08-14
description: >-
  2.4 版支持并行恢复大型集群，把追加型表的 VACUUM 时间减半，
  并为每条升级命令加上了演练模式。
author: 项目维护者
categories: [发布]
tags: [发布, 备份]
---
```

和文档页相比，文章里有四个键更要紧：

- `date` 必填，它决定文章在索引里的位置和 RSS 时间戳。日期在未来的文章到当天才会进入构建，用 `hugo server -F` 可以提前预览。
- `description` 会作为导语显示在正文上方，也出现在搜索结果里，所以要写成给读者看的一句话，而不是关键词堆砌。
- `author` 支持行内 Markdown，可以写成 `[Alice Chen](https://example.com/alice)`。需要多位作者、头像或作者主页时，改用 [`authors`](#authors)；写了 `authors` 的文章会忽略 `author`。
- 日期按 `params.time_format_blog` 的格式显示，默认是 ISO 格式 `2006-01-02`。想要本地化的写法，就按语言分别设置：

  ```yaml {title="hugo.yml"}
  languages:
    en:
      params:
        time_format_blog: January 2, 2006
    zh:
      params:
        time_format_blog: 2006年1月2日
  ```

正文可以使用文档页能用的全部[组件](/zh/docs/components/)，标题同样要写显式的英文 `{#id}`。`tags` 与 `categories` 会显示为标题下方的 chip、右栏的词云和顶部导航栏里的筛选菜单；如何启用、如何翻译标签名，见[分类体系](/zh/docs/customize/taxonomy/)。页尾的反馈、最后修改、翻页器与评论和[编写页面](/zh/docs/write/pages/#page-end)中描述的一致；博客通常关闭反馈、保留评论。

双语文章是一对文件：`2.4.0.md` 与 `2.4.0.zh.md`，两者的 `date`、`author`、`weight`、`aliases` 保持一致。标题、描述和标签要翻译，提交 ID、版本号、命令和 URL 不翻译。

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

默认情况下，解析出来的图片显示在列表行与社交卡片里。设置 `params.ui.featured_image`，即可把同一张图显示在文章里：

| 模式 | 文章里显示什么 |
| --- | --- |
| `none` | 文章不显示题图，主题默认值 |
| `banner` | 标题上方一张固定 16:9 的图，连着读一串文章时节奏统一 |
| `wash` | 图片淡化后铺在文章头部背后，在正文开始前渐隐 |
| `hero` | 占满页面宽度的沉浸式图片头部 |

```yaml {title="hugo.yml"}
params:
  ui:
    featured_image: banner
```

页面键是 `featured_image`，所以某个子栏目的 `cascade` 可以只为那棵树打开它，单篇文章也可以退出。没有图片的文章在任何模式下都不显示题图，因此只有部分文章配图的栏目也可以整体开启。这些模式无需额外脚本。

```yaml {title="content/blog/release/_index.md"}
cascade:
  featured_image: wash
```

## 作者与署名 {#authors}

博客有多位作者，或者读者需要看到某个人写过的全部文章时，用 `authors` 分类法。声明这个分类法就是全部开关，主题不为此增加任何参数：

```yaml {title="hugo.yml"}
taxonomies:
  category: categories
  tag: tags
  author: authors
```

文章按署名顺序写出作者：

```yaml
authors: [alice-chen, raj-patel]
```

文章头部按这个顺序显示头像与带链接的名字，索引行显示名字；博客 Feed 除了站点级的 `managingEditor`，还会列出每位作者。

作者主页就是分类法的 term 页，不需要另建 `data/authors` 文件：

```markdown {title="content/authors/alice-chen/_index.zh.md"}
---
title: Alice Chen
linkTitle: Alice
description: 负责备份与恢复工具的维护。
images: [portrait.webp]
---

正文是长介绍，显示在主页名字下方。
```

署名用的是 term 页的 `linkTitle`，没有时用 `title`，所以主页可以写全名，署名处只显示简短的名字。`description` 是一句话介绍，正文是长介绍。头像按文章[封面图](#featured-image)的同一套规则选取，`images:` 和页面包里的 `portrait.webp` 都可以。中文主页就是旁边的一个 `_index.zh.md`。文章里写了、却没有主页的作者照样有署名：名字、一个代替头像的首字母，以及指向其文章归档的链接。

## 系列 {#series}

系列是一条串起若干篇独立文章的阅读路径，例如分五篇讲透备份机制的连载。它比[书籍](/zh/docs/write/book/)轻：书籍还有章节编号、交叉引用和合并的打印视图。声明分类法即可启用：

```yaml {title="hugo.yml"}
taxonomies:
  series: series
```

文章写出所属系列，也可以给自己定个位置：

```yaml
series: [backup-internals]
series_weight: 20
```

文章正文上方随即出现一条横幅，写明系列名、本篇是第几篇、下一篇的链接，以及折叠在 `<details>` 里的完整列表，不需要 JavaScript。term 页 `content/series/<name>/_index.md` 是系列的引言，旁边放一个 `_index.zh.md` 就是双语。

写了 `series_weight` 的文章按该值升序排在前面，其余按日期从旧到新排在后面，同序时按内容路径排序。横幅与 term 页使用同一个顺序。一篇文章属于多个系列时只显示一条横幅，取它写在最前面的那个系列；只有一篇文章的系列不显示横幅。

`authors` 与 `series` 都不出现在文章的分类 chip 行里，因为它们在页面上各有自己的位置。想让其中某个也显示在那一行，就把它写进 `params.taxonomy.page_header`。

## 发布注记 {#release-notes}

版本公告就是普通文章，惯例放在 `blog/release/` 下，`linkTitle` 里写版本号（`v2.4.0`）。想加一张链接到 GitHub Release 与源码归档的卡片、一张带校验和的资产表，或者一个按时间排列的发布索引，见[发布与下载页](/zh/docs/write/releases/)。

## 文章里用组件 {#components}

提示块、标签页、代码块、图片、表格的用法与文档页相同，语法见[组件总览](/zh/docs/components/)。文章正文的标题同样写显式英文 `{#id}`。

文章末尾的反馈 / 最后修改 / 翻页器 / 评论四块与文档页一致，见[编写页面](/zh/docs/write/pages/#page-end)。博客通常关闭反馈、保留评论。

## 建立博客栏目 {#layout}

Starter 已经带了博客。要自己建一个，在 `content/` 下新建一个栏目并设置 `type: blog` 即可。可以按受众或用途分子栏目，但不必按年份分：索引会自己按 `date` 排序。

```filetree {title="content/blog/"}
- content/
  - blog/
    - _index.md                      # type: blog + cascade
    - _index.zh.md
    - engineering/                   # 设计笔记与性能测试
      - _index.md                    # cascade: images: [/images/engineering.webp]
      - parallel-restore.md
      - parallel-restore.zh.md
    - release/                       # 每个版本一篇
      - _index.md                    # cascade: images: [/images/release.webp]
      - 2.4.0.md
      - 2.4.0.zh.md
```

栏目根为整棵子树设定类型，以及所有文章共用的行为：

```yaml {title="content/blog/_index.zh.md"}
---
title: 博客
description: 工程笔记与版本公告
type: blog
icon: fa-solid fa-blog
sidebar_root_for: self      # 博客有自己的侧栏树
cascade:
  type: blog
  feedback: false           # 文章不问「这页有帮助吗」
  comments: true            # 但开放评论
---
```

`params.ui.blog_section`（默认 `blog`）告诉主题博客根在哪里。目录换了名字时，改这个参数，或者像上面那样保留 `sidebar_root_for: self`。

在侧栏里，博客栏目默认展开，文章按时间倒序排列。写了 `weight` 的文章会固定在侧栏里这些按日期排列的文章之上；文章索引不看 `weight`，始终按日期排序。

## 列表页与分页 {#list}

栏目 `_index.md` 的正文之后，主题自动接上文章列表：按日期倒序平铺，不按年份分组；每条显示标题、日期、所属子栏目、标签、缩略图与正文前 250 字的摘要。

列表与卡片默认每页 12 篇，用主题的 `blog_index_size` 在 `hugo.yml` 里调整：

```yaml {title="hugo.yml"}
params:
  ui:
    blog_index_size: 20
```

博客栏目 front matter 中的同名键可以覆盖站点值。主题会把这个大小显式传给 Hugo 分页器，因此 `pagination.pagerSize` 不控制这里的列表。

### 卡片形态 {#list-cards}

`params.ui.blog_index: cards` 把同一份列表渲染成内容卡片网格而不是行列表：文章题图的 16:9 裁切在上，标题、日期与子栏目行居中，下面三行摘要。

```yaml {title="hugo.yml"}
params:
  ui:
    blog_index: cards
    blog_index_columns: 3
```

列表与卡片共用日期排序、分页与 `manual_link` 的规则。列数只在 xl 断点以上生效；md 到 xl 之间为两列，md 以下一列。博客根目录的 front matter `blog_index` 或它的 `cascade` 可以按栏目设置。分类项页与分类法首页保持行列表。

单独使用 `blog_index: table` 且 `blog_index_toggle: false` 时，表格列出整个栏目，不分页。设置 `blog_index_toggle: true`，读者即可在列表、卡片、表格之间切换：

```yaml {title="content/blog/_index.zh.md"}
blog_index: cards
blog_index_toggle: true
```

开启切换时，三种形态显示同一页文章，都使用 `blog_index_size`。只有 `blog_index_toggle: false` 的独立表格才显示整个栏目；隐藏形态不会加载图片。

卡片题图只要资源可处理就走 Hugo 的 `.Fill`，一屏卡片不会为此下载一堆原图。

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

`params.ui.share` 在页尾最前面加一行分享链接。它默认为空，所以在你列出想要的目标之前什么都不显示；列出的顺序就是显示顺序：

```yaml {title="hugo.yml"}
params:
  ui:
    share: [x, bluesky, mastodon, reddit, hackernews, email, copy]
```

可选的目标共十六个：`x`、`bluesky`、`mastodon`、`facebook`、`linkedin`、`reddit`、`hackernews`、`telegram`、`whatsapp`、`line`、`pinterest`、`weibo`、`chatgpt`、`claude`、`email`、`copy`。未知的名字会告警并被丢弃。没有 `discord`，因为 Discord 不提供可以拼出分享地址的公开链接，用 `copy` 代替即可。

页面键同样叫 `share`，所以 `cascade` 可以把分享栏限定在一棵树里，页面自己的列表会整体替换继承来的列表，`share: false` 则让单个页面不显示分享栏：

```yaml {title="content/blog/_index.zh.md"}
cascade:
  share: [x, bluesky, email, copy]
```

只有普通页面显示分享栏：列表页、term 页和首页没有一个具体可分享的对象；打印、Markdown 与 RSS 输出也都不带它。每个目标都是携带页面永久链接与标题的普通链接，外加一个本地复制按钮。分享栏不加载任何第三方脚本或样式表，只有读者点击某个链接时，对应的服务才会知道这个页面。

`chatgpt` 与 `claude` 把同一个永久链接交给 AI 助手，并附一句请它阅读这一页的提示。它们与页面操作菜单里的「在 ChatGPT 中打开」「在 Claude 中打开」是两回事：后两项在点击时发送浏览器里的实时 URL，因此由 `page_context_menu.assistant_links` 单独控制。

复制按钮就是内置的 `copy_link` 动作；无论有没有配置分享栏，命令面板在每一页上都提供它。

## 验证 {#verify}

```bash
hugo --printPathWarnings
```

构建应以 `Total in …` 结束且没有 ERROR。然后确认：

1. 文章出现在 `/zh/blog/` 中，日期顺序正确，日期格式符合预期；
2. `public/zh/blog/index.xml` 存在，包含这篇文章，链接是完整的绝对地址；
3. 文章在索引里有缩略图（没有的话，说明三种封面图来源都没有命中）；
4. 每个标签 chip 都能进入对应的标签页。

## 相关 {#related}

- [编写页面](/zh/docs/write/pages/) — 正文怎么写
- [页面参数](/zh/docs/write/frontmatter/#blog) — 全部博客相关键及其类型与默认值
- [组织内容](/zh/docs/write/organize/) — 目录与侧栏
- [分类体系](/zh/docs/customize/taxonomy/) — 标签与分类
- [发布与下载页](/zh/docs/write/releases/) — 版本卡片与资产表

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/write/blog.zh.md)
