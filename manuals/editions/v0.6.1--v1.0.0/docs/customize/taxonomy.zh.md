---
title: 分类体系
linkTitle: 分类体系
description: "用 tags / categories 给页面加一条横跨目录的索引：术语页、术语卡片、右栏分类云与顶栏分类面板都是自动的。"
weight: 110
search_keywords:
  [分类体系, 分类法, 标签, 分类, 术语页, 标签云, taxonomy, taxonomies, tags, categories, term]
aliases:
  - /docs/content/taxonomy/
---

目录树只有一条路径，分类体系（taxonomy）给页面加第二条：同一篇 PostgreSQL 备份文档既在「运维」目录下，又能从「备份」标签页找到。启用它只需要 Hugo 的 `taxonomies:` 配置，术语页、筛选芯片、右栏分类云与顶栏分类面板都由主题自动生成，无需编写模板。

本页带着一个分类：标题下面的「分类: 定制站点」一行，以及右栏目录下面那组带计数的芯片，都不需要在页面上写配置。

## 启用分类法 {#enable}

分类法是 Hugo 的功能，主题没有额外的开关。在 `hugo.yml` 的 **顶层** 写 `taxonomies:`，键是单数名，值是复数名：

```yaml {title="hugo.yml"}
taxonomies:
  tag: tags
  category: categories
```

- 这是完整列表，不是在 Hugo 默认值上追加：一旦写了 `taxonomies:`，只有列出来的 `tags`、`categories` 才存在。
- 复数名同时是 URL 段：`/zh/tags/`、`/zh/categories/`。
- `disableKinds: [taxonomy, term]` 关闭全部分类法。

再按产品模块归类：

```yaml {title="hugo.yml"}
taxonomies:
  tag: tags
  category: categories
  module: modules
```

`tags`、`categories`、`modules`、`authors`、`series` 及其单数形式，在主题的每个语言文件里都有译名（中文分别是「标签」「分类」「模块」「作者」「系列」）。其它分类法以复数名命名（`products` 显示为 `Products`）。要自己定名称，在 `content/<复数名>/_index.md` 及其译文（例如 `_index.zh.md`）里写 `title` / `linkTitle`，这个名称优先：

```yaml {title="content/modules/_index.zh.md"}
---
title: 产品模块
linkTitle: 模块
---
```

## 为页面添加标签 {#assign}

front matter 里的键用 **复数名**（`taxonomies` 的值那一侧），值始终是列表，只有一个术语也要写成列表：

```yaml {title="content/docs/ha/patroni.zh.md"}
---
title: Patroni 高可用
description: 用 Patroni 管理 PostgreSQL 主从切换。
categories: [高可用]
tags: [PostgreSQL, Patroni, 故障切换]
---
```

整个分区共用一个分类时，在分区索引页的 `cascade` 里写一次，不必每页重复：

```yaml {title="content/docs/customize/_index.zh.md"}
---
title: 定制站点
linkTitle: 定制站点
icon: fa-solid fa-sliders
cascade:
  categories: [定制站点]
---
```

本站文档的六个分区都是这样配置的。页面自己写的 `categories:` 会替换 cascade 下来的值，而不是合并，所以要在分区分类之外再加一个分类，两个都要写上。

## 页面上的术语行 {#page-header}

文档页与博客页在标题和摘要下方列出本页的术语，每个术语链接到对应的术语页；本页的这一行是「分类: 定制站点」。要单独调样式，选择容器 `.taxonomy-terms-article` 以及每种分类法附加的 `.taxo-<复数名>` 类。

这一行默认列出 **所有** 分类法，只有 `authors` 与 `series` 除外：它们的术语已经出现在署名行和系列横幅里，再列成芯片等于把同一件事说两遍。只想显示其中几种、并固定顺序时，在 `page_header` 中列出；在这里写上 `authors` 或 `series`，它们也会重新出现：

```yaml {title="hugo.yml"}
params:
  taxonomy:
    page_header: [categories]
```

`page_header` 不能用来隐藏这一行，见[限制](#limits)。这个键收录在[配置总览](/zh/docs/customize/config/)中。

## 主题认识名字的两个分类法 {#authors}

`authors` 与 `series` 是普通的 Hugo 分类法，主题没有为它们增加任何参数。声明它们就是全部开关，因为主题为两者各准备了一套专门的呈现：

```yaml {title="hugo.yml"}
taxonomies:
  category: categories
  tag: tags
  author: authors
  series: series
```

| 复数名 | 声明之后打开了什么 | 术语页变成什么 |
| --- | --- | --- |
| `authors` | 文章头部的头像与带链接的姓名、列表行上的姓名、feed 中每位作者一条 `<dc:creator>` | 作者主页：显示名取 `linkTitle`，没有时取 `title`；`description` 是简短介绍，正文是详细介绍；头像由题图解析器选出 |
| `series` | 正文上方一条横幅，写明系列名、本篇的位置与下一篇，完整列表收在 `<details>` 里 | 系列引言，成员按 **阅读顺序** 排列，而不是最新在前 |

两者的完整说明以及各自需要的 front matter 见[写博客](/zh/docs/write/blog/#authors)。有两个设计取舍值得提前知道：

- 没有 `data/authors` 文件。术语页本身就是作者主页，因此永远不会有第二份数据与它冲突。
- 系列成员按阅读顺序排列：设置了 `series_weight` 的成员按升序排在前面，其余按日期升序排在后面。术语页无法把这种顺序交给 Hugo，所以主题计算一次，系列横幅和术语页共用同一结果。

## 标签页与分类页 {#term-pages}

每种分类法生成两级页面：

| 页面 | URL | 内容 |
| --- | --- | --- |
| 分类法列表页 | `/zh/categories/` | 标题是分类法的本地化名（「分类」），下面是全部术语的筛选芯片，每枚带计数，第一枚是「全部」 |
| 术语页 | `/zh/categories/定制站点/` | 标题是「分类: 定制站点」，下面按日期倒序列出该术语的全部页面，样式与博客列表一致 |

中文术语的 URL 使用中文字符（浏览器地址栏显示 `定制站点`，HTML 里是百分号编码），Hugo 不做拼音转写。需要 ASCII URL 时改用英文术语，再在 `content/categories/<术语>/_index.zh.md` 里用 `title` 给它一个中文显示名，这是 Hugo 的[术语页内容文件](https://gohugo.io/content-management/taxonomies/#add-custom-metadata-to-a-taxonomy-or-term)机制。

术语页在内容树里没有固定位置，它借用一个：某术语的成员全部位于同一个顶层栏目下时，术语页用那个栏目渲染侧栏树与根链接，读者从文档里点进标签仍留在文档导航中；成员跨栏目时回退到站点级的树。筛选芯片里的「全部」按同一规则处理：只有一个栏目时指向该栏目首页，跨栏目时指向分类法列表页。

筛选芯片只出现在分类法列表页；术语页上换成右栏的分类云。

## 右栏的分类云 {#rail-cloud}

文档页、博客页与术语页的右栏（目录下面）每种分类法一组，芯片带计数，可折叠。这一组是自动的，没有开关：定义了分类法且当前范围内有术语时就会出现。

计数 **不是全站计数**，而是按顶层栏目统计：先看页面的 `type` 有没有同名栏目（`type: docs` 的页面用 `/docs/` 这棵树），没有就用页面所在的顶层栏目。博客页上的「标签: release 4」说的是博客里有 4 篇，不是全站有 4 篇。

图标按复数名配置：

```yaml {title="hugo.yml"}
params:
  ui:
    taxonomy_icons:
      categories: fa-solid fa-folder
      tags: fa-solid fa-tags
      modules: fa-solid fa-cubes
```

`categories` 与 `tags` 的默认值就是上面那两个，其它分类法默认 `fa-solid fa-shapes`。图标是一对 Font Awesome class，与站点其它地方的图标写法一致。

## 顶栏菜单里的分类面板 {#navbar-panel}

主菜单中指向分类法列表页的条目，会展开一块术语芯片面板，带计数，用得最多的在前。不需要为它写下拉子项：

```yaml {title="hugo.yml"}
languages:
  zh:
    menus:
      main:
        - identifier: tags
          name: 标签
          pageRef: /tags
          weight: 60
```

旧式的 `url: /zh/tags/` 写法同样有效：主题会先把 URL 条目解析成它指向的站内页面，再判断该页面是不是分类法，因此现有菜单不必改写。菜单的其它写法见[导航与菜单](/zh/docs/customize/navigation/)。

## 双语标签 {#bilingual}

Hugo 按语言分别统计和链接分类法：`/categories/` 与 `/zh/categories/` 是两棵互不相干的树，中文页面只属于中文那一棵。术语要在各语言的 front matter 里分别写：

```yaml {title="content/docs/ha/patroni.md"}
categories: [High availability]
tags: [PostgreSQL, Patroni, failover]
```

```yaml {title="content/docs/ha/patroni.zh.md"}
categories: [高可用]
tags: [PostgreSQL, Patroni, 故障切换]
```

- 两种语言写同一个字符串（例如 `release`），仍然得到 `/categories/release/` 与 `/zh/categories/release/` 两个术语页，各自只统计本语言的页面。为了统一而在中文页面上写英文术语，得不到任何好处，只会让中文读者看到英文芯片。
- 内置复数名对应的分类法名称会随语言翻译，但 **术语名不会**：术语就是 front matter 里写的那个字符串。在英文页面上写 `高可用`，芯片上显示的就是 `高可用`。

多语言站点的其余内容见[多语言](/zh/docs/customize/i18n/)。

## 按内容类型开关 {#per-type}

右栏分类云是显示设置。要在文档中保留、在整个博客中隐藏，就在博客索引页上设置开关并 cascade 到所有文章：

```yaml {title="content/blog/_index.zh.md front matter"}
toc_taxonomies: false
cascade:
  toc_taxonomies: false
```

页面属于哪些分类是另一件事，由你分配的术语决定。例如，本站用分类区分分区，只在博客上使用标签：

| 内容 | categories | tags | 效果 |
| --- | --- | --- | --- |
| `content/docs/**` | 分区级 cascade（「定制站点」等六个） | 不打 | 术语行只有一行「分类」 |
| `content/blog/**` | 每篇写（`release`、`oink`） | 每篇写（`Oink`、`Release`） | 术语行两行，右栏两组芯片 |

要让整个分区退出某个分类法，删掉分区索引页 cascade 里的 `categories`。要让单个页面退出，在它的 front matter 里写 `categories: []`，空列表会覆盖 cascade。

## 验证 {#verify}

页面上看三处：

- 本页标题下面有一行「分类: 定制站点」；
- 右栏目录下面有按分类法分组的芯片，每枚带计数；
- 打开 [/zh/categories/](/zh/categories/) 能看到全部术语的筛选芯片，点任一枚进入术语页。

命令行上查产物：

```bash
hugo -d public
ls public/zh/categories/          # 每个术语一个目录
grep -c 'taxonomy-term' public/zh/docs/customize/index.html
```

主题仓库自带一个针对性检查，验证「不写 `taxonomies:` 就不生成分类页」与「术语页在中英文下标题正确」两件事：

```bash
cd ~/pgsty/oink && python3 bin/check-taxonomy.py
```

## 使用限制 {#limits}

- `page_header: []` **不会** 隐藏术语行：空列表被当作未设置，回落到「列出全部分类法」。要去掉这行，就不要给这些页面打标签，或在 `assets/scss/_styles_project.scss` 里隐藏 `.taxonomy-terms-article`。
- `toc_taxonomies: false` 可以隐藏右栏分类云，但配置不支持限制可见分类云的术语条数。
- 术语页没有跨语言对等关系：语言切换在术语页上不保证落到「同一个术语的另一种语言」。

## 相关 {#related}

- [页面参数](/zh/docs/write/frontmatter/) — `categories` / `tags` 与其它 front matter 键
- [博客与文章](/zh/docs/write/blog/) — 博客列表页与分类的配合
- [导航与菜单](/zh/docs/customize/navigation/) — 顶栏菜单条目怎么写
- [多语言](/zh/docs/customize/i18n/) — 分语言的内容与菜单
- [配置总览](/zh/docs/customize/config/) — `params.taxonomy.*` 与 `params.ui.taxonomy_icons` 的完整定义

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/customize/taxonomy.zh.md)
