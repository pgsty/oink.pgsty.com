---
title: 组织内容
linkTitle: 组织内容
description: 目录结构就是侧栏树：`_index.md` 与 weight、栏目首页样式、图标与折叠、隐藏页面、把文档放在任意路径。
weight: 20
search_keywords: [组织内容, 目录结构, 侧栏, sidebar, weight, -index, section, 栏目, type, cascade, sidebar-root-for, organizing]
aliases:
  - /docs/content/organize/
---

`content/` 下的目录就是站点的导航：每个目录成为侧栏里的一组，每个 Markdown 文件成为一页，`weight` 决定顺序。所以搭侧栏靠的是摆放文件，而不是另外维护一份菜单。面包屑、上一页 / 下一页翻页器和每个栏目首页上的子页列表都由同一棵树生成，彼此始终一致。

## 目录就是侧栏 {#tree-is-sidebar}

一个目录在 Hugo 中叫一个分区（section），目录里的 Markdown 文件是它的页面，嵌套目录是子分区。侧栏按这棵树逐层渲染，条目标签取 `linkTitle`（没有时取 `title`），同级之间按 `weight` 排序。一个产品的文档可能是这样：

```filetree {title="content/docs/"}
- content/
  - docs/
    - _index.md                      # Docs 根：type: docs + cascade
    - install/                       # weight: 10
      - _index.md
      - requirements.md              # weight: 10
      - linux.md                     # weight: 20
      - kubernetes.md                # weight: 30
    - operate/                       # weight: 20
      - _index.md
      - backup.md                    # weight: 10
      - upgrade/                     # weight: 20，一个页面包
        - index.md
        - upgrade-dialog.webp
    - reference/                     # weight: 90
      - _index.md
      - configuration.md
```

`upgrade/` 是一个页面包：目录里放 `index.md` 和这一页用到的文件。它在侧栏中的显示和 URL 都与单个文件完全相同，见[新建一页](/zh/docs/write/pages/#new-page)。

## 每个目录都要有 `_index.md` {#index-pages}

分区自己的页面是目录里的 `_index.md`（中文为 `_index.zh.md`）。缺了它，Hugo 仍会生成这个分区，但没有标题、描述、图标和 `weight`：侧栏里只显示目录名，位置也无法控制。

```yaml {title="content/docs/deploy/_index.zh.md"}
---
title: 部署上线
linkTitle: 部署
description: 把站点发布到 GitHub Pages、Cloudflare Pages 或自己的 Nginx。
weight: 50
icon: fa-solid fa-cloud-arrow-up
---
```

分区的 `_index.md` 还可以写 `cascade`，把 front matter 下推给它下面的每一页，整棵子树共用的设置只需写一次：

```yaml {title="content/docs/reference/_index.zh.md"}
---
title: 参考
weight: 90
cascade:
  pager: false        # 这个子树里的页面都不显示上一页 / 下一页
  search_boost: 0.8   # 参考页在搜索里排后一点
---
```

## 排序：weight 用 10 的倍数 {#weight}

同级页面按 `weight` 升序排列，只有权重相同时才依次按日期和 `linkTitle` 排。按 10 递增编号（10、20、30），以后在两页之间插入新页时，就不必改动其它页的编号。分区自身的 `weight` 写在它的 `_index.md` 里，决定它在同级中的位置。

没写 `weight` 的页面按 0 计，Hugo 把它们排在所有写了权重的页面之后，彼此再按日期和标题排列。这个顺序会随内容变化而漂移，所以每页都写上 `weight`。

## 单文件还是页面包 {#bundles}

没有自身资源的页面用单文件 `slug.md`；带图片、cast、示例文件的页面改成目录加 `index.md`，资源与它同放。两种形态在侧栏里没有区别，URL 也相同。详见[编写页面](/zh/docs/write/pages/#new-page)。

## 栏目首页显示子页列表还是卡片 {#section-index}

`_index.md` 正文之后，主题会自动列出该分区的子页，栏目首页不必手写目录。样式由站点选择：

```yaml {title="hugo.yml：全站默认"}
params:
  ui:
    section_index: cards # list | cards
```

`list` 是主题默认样式，每个子页一行，显示标题和描述。`cards` 是链接卡片网格，取每个子页的 `icon`、`linkTitle` 与 `description`，本栏目的首页就是例子。卡片样式下 `description` 就是卡片正文，控制在一句话、一行显示得下。某个分区需要另一种样式时，在它的 front matter 里覆盖：

```yaml {title="content/docs/reference/_index.zh.md"}
section_index: list
cascade:
  section_index: list   # 连同后代栏目一起
```

两个页面开关对两种样式都有效：`simple_list: true` 渲染只有标题的紧凑列表，`no_list: true` 不生成列表，适合正文已经自带导航的页面。卡片列数等站点级设置见[栏目首页样式](/zh/docs/customize/layout/#section-index)。

## 从侧栏里藏起来 {#hiding}

| front matter | 效果 |
| --- | --- |
| `toc_hide: true` | 页面不出现在侧栏树里，也不进入上一页 / 下一页序列；页面本身照常发布，链接照常可用 |
| `hide_summary: true` | 页面不出现在所在分区的子页列表里 |
| `sidebar_divider: true` | 这一项不再是链接，而是侧栏里的一条分组标题 |
| `manual_link: https://…` | 侧栏这一行指向别处；配合 `manual_link_title`、`manual_link_target: _blank` 使用 |

`toc_hide` 与 `hide_summary` 管的是两个不同的地方，只有两处都不该出现时才同时设置。

## 侧栏图标 {#icons}

在页面或分区的 front matter 里写一对 Font Awesome class，就能给它加图标：

```yaml {title="content/docs/deploy/_index.zh.md"}
icon: fa-solid fa-cloud-arrow-up
```

每个叶子页都带图标，长侧栏就很难扫读，所以由一项站点级策略决定哪些条目显示图标：

```yaml {title="hugo.yml"}
params:
  ui:
    sidebar_icon_policy: groups # all | groups | none
```

| 取值 | 效果 |
| --- | --- |
| `all` | 每个写了 `icon` 的条目都显示；未设置该键时即为此值 |
| `groups` | 只有根节点和有子项的条目显示图标，普通叶子页不显示 |
| `none` | 侧栏不显示条目图标 |

新站点建议显式写 `groups`：分区保留用于辨识的图标，叶子页保持简洁。本站用的就是 `groups`，所以侧栏里只有分区带图标。

## 展开与折叠 {#folding}

有子页的栏目在侧栏里带一个折叠箭头，读者的展开状态保存在本地。默认行为：当前页所在的那条路径展开，其余收起；博客类栏目默认展开。

```yaml {title="content/docs/reference/_index.zh.md"}
sidebar_expanded: true   # 这个栏目始终默认展开
```

站点级的折叠、紧凑模式、初始展开层数、宽度与截断在[布局与页面类型](/zh/docs/customize/layout/)里配；键的完整定义见[配置总览](/zh/docs/customize/config/)。

## 外壳由 `type` 决定，不是路径 {#type-and-shell}

文档外壳（侧栏、目录、面包屑、翻页器）与目录名无关，而是跟随页面的 `type`：下面四种内置类型都带这套外壳，它们也是 `params.ui.shell_types` 的默认值（修改这个列表前请先读[布局与页面类型](/zh/docs/customize/layout/#shell-types)）。

```yaml {title="hugo.yml：主题默认"}
params:
  ui:
    shell_types: [docs, book, blog, swagger]
```

因此文档可以放在任意路径，用 cascade 指定 `type: docs` 即可。例如把一套手册放在 `content/handbook/`，分区根这样写：

```yaml {title="content/handbook/_index.zh.md"}
---
title: 运维手册
type: docs
sidebar_root_for: self      # 侧栏树的根即本栏目，不回退到 /docs
cascade:
  type: docs                # 整棵子树都用文档外壳
---
```

> [!IMPORTANT]
> 文档目录不叫 `docs` 时，`type: docs` 之外还要写 `sidebar_root_for: self`。否则侧栏会按 `params.ui.docs_section`（默认 `docs`）去找根，读者在 `/handbook/` 下看到的却是 `/docs/` 的树。

## 多根侧栏 {#sidebar-roots}

侧栏树默认以读者所在的顶层栏目为根，树上方一行标出当前的根。规模较大的子树可以自己成为一个根，例如带版本的 API 参考或一本独立的手册：

```yaml {title="content/docs/api/v2/_index.zh.md"}
---
title: API 参考 v2
sidebar_root_for: self   # self | children
---
```

| 取值 | 含义 |
| --- | --- |
| `self` | 这个分区的首页及其全部后代都以它为侧栏根 |
| `children` | 首页仍留在父级树里，只有后代以它为根 |

根节点上方的切换器是全站的：它列出所有顶层栏目，加上站内所有 `sidebar_root_for: self` 的栏目。只有一个入口时它退化成一个普通链接，两个及以上才是下拉菜单。顶层栏目不出现在切换器里时，在它的 `_index.md` 写 `sidebar_root_menu: false`。

切换器下方，栏目首页仍是树里的第一个链接：切换器选择一棵树，根链接指向一篇文档。`sidebar_root_link_self: false` 让根那一行改为指向父级栏目。

## 验证 {#verify}

```bash
hugo --printPathWarnings
```

必须 `Total in …`，没有 ERROR / WARN。`--printPathWarnings` 报出两个页面指向同一输出路径的情况，改目录结构时较常出现。

在浏览器里逐项确认：

1. 侧栏里的顺序与写下的 `weight` 一致，新栏目出现在预期位置；
2. 栏目首页的子页索引齐全（缺项来自 `hide_summary` 或缺少 `_index.zh.md`）；
3. 面包屑与翻页器的顺序与侧栏一致，翻页器读的是同一棵树；
4. 换语言之后树的形状相同（每个 `_index.md` 都要有 `.zh.md` 对等文件）。

侧栏条目超过 `params.ui.sidebar_menu_truncate` 时构建给出警告，并指出应调到多少。这个警告不可忽略：被截断的条目不会出现在侧栏里。

## 相关 {#related}

- [编写页面](/zh/docs/write/pages/) — 单页怎么写
- [页面参数](/zh/docs/write/frontmatter/) — 这页出现的每个 front matter 键的完整定义
- [布局与页面类型](/zh/docs/customize/layout/) — 站点级的外壳、侧栏与目录设置
- [导航与菜单](/zh/docs/customize/navigation/) — 顶栏菜单、面包屑与翻页器
- [多语言](/zh/docs/customize/i18n/) — 双语目录树怎么保持一致

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/write/organize.zh.md)
