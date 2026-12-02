---
title: 导航与菜单
linkTitle: 导航与菜单
description: 配置顶栏菜单与下拉、栏目切换器、面包屑、页面操作、翻页器和页脚链接。
weight: 40
search_keywords:
  [导航, 菜单, 顶栏, 下拉菜单, 面包屑, 翻页, 页脚, 页面操作, navigation, menu, navbar, breadcrumb, pager, footer]
aliases:
  - /docs/configure/navigation/
---

本页覆盖读者在页面之间移动的入口：顶栏菜单、栏目切换器、面包屑、页面操作、上一页 / 下一页与页脚。侧栏树与目录属于[布局与页面类型](/zh/docs/customize/layout/)。

导航没有第二套信息架构：顶栏来自 Hugo 的 `menus.main`，侧栏来自 `content/` 的目录结构。主题不读 `docs.json`、`navigation.yaml` 一类的并行导航树。

## 顶栏菜单 {#main-menu}

顶层入口写在各语言的 `menus.main` 下：

```yaml {title="hugo.yml"}
languages:
  zh:
    menus:
      main:
        - identifier: docs
          name: 文档
          pageRef: /docs
          weight: 20
        - identifier: blog
          name: 博客
          pageRef: /blog
          weight: 50
        - identifier: download
          name: 下载
          pageRef: /download
          weight: 60
          params:
            icon: fa-solid fa-download
```

条目按 `weight` 从小到大排列。指向本站页面时用 `pageRef`：Hugo 会在每种语言里解析到对应页面，并在该页面以下的所有页面上把这一项标为当前项；其它地址用 `url`。外部 `url` 在新标签页打开，带 `rel="noopener noreferrer"` 和一个外链角标。`name` 按语言翻译，`identifier` 在各语言中保持一致，因为别的配置靠它引用条目：`params.ui.quick_links` 按 identifier 挑选[命令面板](/zh/docs/customize/panel/)里的快速链接，默认图标也按它匹配。

页面也可以在自己的 front matter 里把自己加进菜单，适合「这一页本身就是顶层入口」的情况：

```yaml {title="content/download/_index.md"}
---
title: 下载
menu:
  main:
    weight: 30
---
```

顶栏右端的 GitHub 按钮不是菜单项，identifier 为 `github` 的菜单项会被跳过。这个按钮指向 `params.github_project_repo`，未设置时指向 `params.github_repo`，要改它就改这两个参数，见[仓库与页面信息](/zh/docs/customize/repository/)。

### 下拉菜单 {#dropdown}

用 Hugo 的 `parent` 建立父子关系，**只支持一级子项**：

```yaml {title="hugo.yml"}
menus:
  main:
    - identifier: docs
      name: 文档
      pageRef: /docs
      weight: 20
    - identifier: docs-start
      parent: docs
      name: 快速上手
      pageRef: /docs/start
      weight: 10
      params:
        icon: fa-solid fa-rocket
        description: 安装 Hugo，克隆本站，十分钟完成部署
    - identifier: docs-components
      parent: docs
      name: 组件
      pageRef: /docs/components
      weight: 20
      params:
        icon: fa-solid fa-cubes
```

- 每个条目都是独占一行的一个图标加一个标题，整个面板是一列宽度适中的
  纵向列表。子项的 `params.description` 只是配置数据，面板不会渲染它。
- **父级本身是一个普通链接**：悬停或键盘聚焦展开面板，点击或回车进入父级页面。没有单独的展开箭头，触屏读者落到父级页面，该页正文同样列出这些链接。
- 键盘：向下箭头展开并聚焦第一项，{{< kbd "Esc" >}} 关闭并把焦点还给链接，点击面板外部关闭。
- 0.5 的 `params.columns` 参数已退役：设置它会发出构建警告，面板保持单列。
- 再深一层会发出构建警告并降级成静态分组标题，**不会** 生成三级悬浮菜单。更深的层级放进侧栏。

### 菜单图标 {#menu-icons}

小于 `lg` 时菜单项只剩图标，每个顶层入口都应有一个。图标按这个顺序解析：

1. 目标页面 front matter 里的 `icon`；
2. 菜单项自己的 `params.icon`；
3. 按 identifier / 分区名匹配的内置默认值（`docs` `blog` `examples` `community` `about` `download` `github` 等）；
4. 都没有时用 `fa-solid fa-link`。

图标写成一对 Font Awesome class，主题本地提供免费版字体：

```yaml {title="hugo.yml"}
menus:
  main:
    - identifier: handbook
      name: 运维手册
      pageRef: /handbook
      weight: 40
      params:
        icon: fa-solid fa-screwdriver-wrench
```

### 标签菜单 {#taxonomy-menu}

指向分类法列表页（例如 `/tags/`）的顶层条目不需要写子项：面板会自动列出该分类法的术语与页面数，用得最多的排在前面。条目的写法与其它条目相同，见[顶栏菜单里的分类面板](/zh/docs/customize/taxonomy/#navbar-panel)。

## 顶栏控件 {#navbar}

顶栏高 50px，从左到右是：品牌图标和站名或字标、菜单区、搜索、版本、语言、主题、GitHub。首页和 Landing 页面最右侧还固定保留抽屉菜单按钮。顶栏在所有布局上渲染；文档、博客和分类页使用相同控件，但没有这个 Landing 抽屉。

顶栏分为桌面完整形态与紧凑图标形态：

| 视口 | 状态 |
| --- | --- |
| `lg` 及以上 | 完整：品牌、带文字的菜单项、各工具控件；首页/Landing 最后是抽屉按钮 |
| 小于 `lg` | 紧凑：品牌保留，其余全部右对齐成图标 |
| 小于 `md` | 顶栏右侧只留搜索与抽屉按钮；版本、语言、主题与快捷键帮助仍在页脚最底层栏中 |

各控件的开关不在这里：搜索图标要 `params.offline_search`（见[全文检索](/zh/docs/customize/search/)），版本菜单要 `params.versions`（见[多版本](/zh/docs/customize/versions/)），语言菜单在配置了两种及以上语言时自动出现（见[多语言](/zh/docs/customize/i18n/)），主题控件要 `params.ui.dark_mode`（见[品牌外观](/zh/docs/customize/brand/#dark-mode)）。

### 自动隐藏 {#autohide}

```yaml {title="hugo.yml"}
params:
  ui:
    navbar_autohide: true
```

开启后顶栏离开正常流、停在视口上方，指针进入原位置上方 60% 的中间区域（或键盘焦点进入）才滑出，并且覆盖在正文之上，不把正文顶下去。左右各 64px 不属于唤醒区，避免盖住折叠后的侧栏与大纲恢复按钮。

小于 768px、粗指针或纯触屏时自动停用，顶栏始终可见。页面 front matter 顶层的 `navbar_autohide` 或分区 cascade 可以逐段覆盖。

### 关闭顶部导航栏 {#navbar-disable}

需要占满整个视口的页面（全屏报表、嵌入式应用）可以关闭顶栏。全站关闭：

```yaml {title="hugo.yml"}
params:
  ui:
    navbar_enabled: false
```

或者只关闭某一页、某个分区：

```yaml {title="content/docs/_index.md"}
---
title: 文档
cascade:
  navbar_enabled: false
---
```

顶栏关闭后，主题把它承担的必要功能挪到别处：移动端子导航、侧栏顶部的品牌与搜索行、大纲轨道上的工具按钮。但读者会失去站点菜单，所以只在确实需要的页面上关闭，不要把它当作样式偏好。

## 栏目切换器 {#root-menu}

侧栏顶部那一行是栏目切换器，决定当前显示哪棵树。入口集合按顺序去重构造：所有顶级栏目 → 全站所有 `sidebar_root_for: self` 的分区 → 当前解析出的根。

```yaml {title="hugo.yml"}
params:
  ui:
    sidebar_root_enabled: true
    sidebar_root_menu: true
```

让一棵大子树自成一个根（带版本的 API 参考、独立手册），在它的 `_index.md` 里：

```yaml {title="content/docs/api-v2/_index.md"}
---
title: API 参考 v2
sidebar_root_for: self
sidebar_root_link_self: true
---
```

`self` 让这个分区索引与它的后代都用这棵新树；`children` 把索引留在父树里，只约束后代。让某个顶层分区不出现在切换器里，在它的 front matter 里设 `sidebar_root_menu: false`。

只有一个入口时切换器退化成一个无边框链接，两个及以上才是下拉菜单。切换器下面的树仍然把栏目首页本身作为第一个链接：切换器选一棵树，根链接选一篇文档。

## 面包屑与页面操作 {#breadcrumb}

页面标题上方的面包屑导航显示本页所处的位置，各级名称取祖先页面本地化的 `linkTitle`，层级与侧栏一致。同一行的右端是页面操作菜单。顶层分区不显示只有一级、只会重复标题的面包屑，操作菜单的位置不变。博客页面默认不显示面包屑，因为一篇文章是独立成篇的；在 front matter 或 cascade 中设置 `breadcrumb` 可以改变某页或某个分区的行为，也可以全站关闭：

```yaml {title="hugo.yml"}
params:
  ui:
    breadcrumb: false
```

### 页面操作菜单 {#page-actions}

标题行末尾的拆分按钮汇集了读者能对本页做的事：把内容带走，或者到源头修改它。左半边复制本页 Markdown，成功后显示绿色对勾；箭头展开完整菜单。每一项只在站点能提供时出现，并带一个稳定的操作 ID，供命令面板与自定义 CSS 使用：

| 条目 | 操作 ID | 出现条件 |
| --- | --- | --- |
| 复制 Markdown | `copy_markdown` | 页面启用了 `markdown` 输出格式 |
| 在 ChatGPT 中打开 | `open_chatgpt` | `page_context_menu.assistant_links: true` |
| 在 Claude 中打开 | `open_claude` | `page_context_menu.assistant_links: true` |
| 查看 Markdown 源码 | `view_markdown` | 页面启用了 `markdown` 输出格式 |
| 查看编辑历史 | `view_history` | 设置了 `params.github_repo`，且能解析出本页源文件路径 |
| 编辑当前页面 | `edit_page` | 同上 |
| 添加子页面 | `create_child_page` | 同上 |
| 提交文档议题 | `create_issue` | 设置了 `params.github_repo` |
| 提交项目议题 | `create_project_issue` | 设置了 `params.github_project_repo` |
| 打印完整章节 | `print_section` | 分区启用了 [`print` 输出格式](/zh/docs/customize/print/#enable) |

```yaml {title="hugo.yml"}
params:
  ui:
    page_context_menu:
      enable: true
      assistant_links: false
      links: []
```

在站点配置或页面 front matter 中写 `page_context_menu: false` 会去掉这个按钮，同样的操作仍保留在[命令面板](/zh/docs/customize/panel/)里。两个助手条目默认关闭，因为读者点击时，本页完整的 URL（含 query 与 fragment）会发给对应的第三方。页面可以关闭它们，但站点没有开启时，页面不能自行开启；它们发送的提示词以及隐私说明里应写什么，见 [Agent 支持](/zh/docs/customize/agents/#page-actions)。

`links` 在菜单末尾追加站点自己的外部操作。`url` 中的 `{url}` 是页面完整地址，`{title}` 是页面标题，`{markdown_url}` 是 Markdown 版本的地址，三者都经过 URL 编码：

```yaml {title="hugo.yml"}
params:
  ui:
    page_context_menu:
      links:
        - name: 询问内部助手
          icon: fa-solid fa-wand-magic-sparkles
          url: https://assistant.example.com/new?source={markdown_url}&title={title}
```

在博客根分区及其一级分区上，左半边换成 RSS 订阅链接，「复制 Markdown」移进菜单。没有 Markdown 输出的页面没有左半边，箭头变成带文字的「操作」按钮。

## 翻页器 {#pager}

正文末尾的两个文本链接通向上一页和下一页，顺序与侧栏可见树一致，从根页一直到最后一页。根页没有上一页，最后一页没有下一页。站点提供 [`data/docs_nav.json`](/zh/docs/customize/layout/#docs-nav) 时，这棵树同时决定翻页顺序和它声明过的分区索引顺序，侧栏、翻页器与索引列出子页的顺序因此一致；其余分区沿用内容树。

```yaml {title="hugo.yml"}
params:
  ui:
    pager_types: [docs, book, blog]
```

`pager_types` 只接受 `docs`、`book`、`blog`，其它取值会告警并被丢弃。单页去掉翻页器：

```yaml {title="content/docs/appendix.md"}
---
title: 附录
pager: false
---
```

同一份顺序也以 `<link rel="prev">` 与 `<link rel="next">` 写进页面的 `<head>`，浏览器与爬虫据此识别阅读顺序：

```html {title="页面源码"}
<link rel="prev" href="/zh/docs/customize/home/">
<link rel="next" href="/zh/docs/customize/layout/">
```

只有 HTML 页面带翻页器和这两个链接，打印、Markdown 与 RSS 输出都没有。翻页器是页尾区块之一，这些区块的顺序固定，见[页尾的组成](/zh/docs/customize/repository/#page-end)。

## 页脚 {#footer}

页脚形态由 `params.ui.footer_style` 决定（`fat` / `slim` / `none`，见[品牌外观](/zh/docs/customize/brand/#footer)）。`fat` 的多列链接网格读 `data/footer/<语言>.yaml`。它不是菜单，主题没有 `menus.footer`：

```yaml {title="data/footer/zh.yaml"}
brand:
  name: 产品文档
  tagline: 一段简短的**支持 Markdown 的**说明。
  slogan: 贴近产品，给出明确答案。
columns:
  - title: 文档
    links:
      - { label: 快速上手, url: /zh/docs/start/ }
      - { label: 组件, url: /zh/docs/components/ }
  - title: 项目
    links:
      - { label: GitHub, url: https://github.com/pgsty/oink, external: true }
      - { label: 发布记录, url: /zh/blog/release/ }
```

- `brand.name` 与 `brand.logo` 不写时回落到站点自己的品牌名、Logo 与字标；`tagline` 与 `slogan` 渲染 Markdown。
- 站内 `url` 相对当前语言根解析；`external: true` 在新标签页打开并带 `rel="noopener noreferrer"`。
- 网格列数等于数据里的列数。
- 单语言站可以使用 `data/footer.yaml`。
- 配了 `fat` 但没有数据时自动降级成 `slim`，可以先开启再补内容。

`fat` 页脚的版权行右端有一个折叠箭头，收起或恢复它上方的链接栅格。默认展开，读者的选择存在 localStorage 的 `td-footer-collapsed` 键里，跨页面保留；`slim` 与 `none` 没有这个按钮，它也与专注模式无关。

只要页脚有渲染，最底层栏右侧就固定保留同一组图标：版本、语言、主题、快捷键帮助。各菜单向上展开；版本按钮只显示分支图标，完整版本名仍保留在选项中。`fat` 页脚的折叠箭头排在这四项之后。侧栏不再重复这组控件，`footer_style: none` 则连同页脚一起移除底栏。

版权行与中间那句说明由参数控制，见[配置总览](/zh/docs/customize/config/#identity)。

## 验证 {#verify}

```bash
hugo --printPathWarnings --panicOnWarning
```

改完导航要检查这几处：

- 构建没有 `Navbar menu … supports one interactive child level` 警告；出现它说明菜单嵌了三层；
- 桌面端：父级菜单点击进入父级页面，悬停展开面板，{{< kbd "Esc" >}} 关闭面板；
- 窗口缩到 `lg` 以下：每个顶层入口仍有图标，没有图标的项在这个宽度下是空白；
- 缩到 `md` 以下：首页与 Landing 顶栏右侧只剩搜索和抽屉按钮；版本、语言、主题与快捷键帮助固定在 footer 最底层栏；
- 侧栏顶部的切换器列出所有顶级栏目，当前项有选中标记；
- 任意文档页按 {{< kbd "E" >}} / {{< kbd "Q" >}} 翻页，顺序与侧栏一致，页面源码里有对应的 `rel="prev"` / `rel="next"`；
- 打开页面操作菜单，确认该出现的项都在，不该出现的没有（例如未配置 `github_project_repo` 时的「提交项目 issue」）。

## 相关 {#related}

- [布局与页面类型](/zh/docs/customize/layout/) — 侧栏树、目录与外壳类型
- [配置总览](/zh/docs/customize/config/#navbar-footer) — 导航相关参数的默认值
- [命令面板](/zh/docs/customize/panel/) — 页面操作与自定义命令
- [仓库与页面信息](/zh/docs/customize/repository/) — 编辑本页、历史与 issue 链接
- [组织内容](/zh/docs/write/organize/) — 目录结构如何决定侧栏

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/customize/navigation.zh.md)
