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

每页顶部的菜单就是站点的地图：文档、博客、下载这几个读者在任何页面都应该能一步到达的地方。它按语言写在 `hugo.yml` 里，每种语言写一次。其余的移动方式，包括侧栏顶部的栏目切换器、面包屑导航、上一页 / 下一页与反向链接，都从内容树推导而来，你要做的是调整，而不是从头搭建。侧栏树与页面目录见[布局与页面类型](/zh/docs/customize/layout/)。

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

给条目写上 `parent`，它就进入该父项的下拉面板：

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
    - identifier: docs-components
      parent: docs
      name: 组件
      pageRef: /docs/components
      weight: 20
      params:
        icon: fa-solid fa-cubes
```

面板只有一列，每行一个图标加一个名称；子项的 `params.description` 不会显示，设置 `params.columns` 会被忽略并产生构建警告。父项仍是普通链接：悬停或聚焦时展开面板，点击或按 {{< kbd "Enter" >}} 进入父级页面。触屏读者因此会直接进入那一页，所以那一页应当列出同样的子链接，分区索引页本身就会列出。键盘操作时，{{< kbd "↓" >}} 展开面板并聚焦第一项，{{< kbd "Esc" >}} 关闭面板并把焦点还给父项；点击面板外部也会关闭。

下拉只支持一级。孙级条目在面板里渲染成普通的分组标题，不会生成三级悬浮菜单，构建时会警告 `only one interactive child level is supported`。更深的层级放进侧栏。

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

顶栏高 50px，由品牌图标和站名或字标、居中的菜单和末端工具控件组成。启用后可用于各类
布局；窄屏下首页与 Landing 打开站点菜单抽屉，带侧栏的外壳页面则打开侧栏抽屉。

顶栏分为桌面完整形态与紧凑图标形态：

| 视口 | 状态 |
| --- | --- |
| `lg` 及以上 | 品牌、居中的文字菜单，以及搜索、版本、语言、主题和 GitHub 控件；没有抽屉按钮 |
| `md` 至小于 `lg` | 菜单以图标居中，工具控件留在末端；没有抽屉按钮 |
| 小于 `md` | 保留居中的菜单图标，末端只留搜索与相应的抽屉按钮；版本、语言、主题与快捷键帮助仍可在页脚最底层栏使用 |

各控件的开关不在这里：搜索图标要 `params.offline_search`（见[全文检索](/zh/docs/customize/search/)），版本菜单要 `params.versions`（见[多版本](/zh/docs/customize/versions/)），语言菜单在配置了两种及以上语言时自动出现（见[多语言](/zh/docs/customize/i18n/)），主题控件要 `params.ui.dark_mode`（见[品牌外观](/zh/docs/customize/brand/#dark-mode)）。

### 自动隐藏 {#autohide}

长页面上，可以把顶栏占的空间让给正文：

```yaml {title="hugo.yml"}
params:
  ui:
    navbar_autohide: true
```

隐藏后的顶栏仍保留 50px 高度，下面的内容不会移动。指针移入这一带的上方 60%，或用键盘 Tab 进入顶栏时，顶栏在原位淡入，不遮挡页面。唤醒区左右各让出 64px，让折叠后的侧栏与大纲的恢复按钮仍然点得到。

视口小于 768px、粗指针或纯触屏设备上不启用自动隐藏，顶栏始终可见。首页不跟随站点设置，除非它自己的 front matter 打开；Hero 页面保留覆盖在主图上、随主图滚走的顶栏。页面 front matter 顶层的 `navbar_autohide` 或分区 cascade 可以覆盖站点设置。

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

侧栏顶部那一行用来在整棵树之间切换：文档、博客、一本书，或者你单独提升为根的大型子树。它依次列出所有顶层分区和所有标记了 `sidebar_root_for: self` 的分区并去重；读者当前所在的根不在列表中时，会追加到末尾。没有 permalink 的分区（`build.render: never`）和分隔分组不会出现。没有条目时不渲染切换器，只有一个条目时是一个普通链接，两个及以上才是下拉菜单。

```yaml {title="hugo.yml"}
params:
  ui:
    sidebar_root_enabled: true
    sidebar_root_menu: true
```

两项默认都是 `true`。`sidebar_root_menu: false` 去掉切换器；`sidebar_root_enabled: false` 忽略 `sidebar_root_for`，每个页面都显示它所在顶层分区的树。

要让一棵大子树（带版本的 API 参考、自成一体的手册）成为独立的根，在它的 `_index.md` 中标记：

```yaml {title="content/docs/api-v2/_index.md"}
---
title: API 参考 v2
sidebar_root_for: self
sidebar_root_link_self: true
---
```

取值 `self` 时，分区索引页与它下面的所有页面都使用新树；取值 `children` 时，索引页留在父级的树里，只有后代页面切换到新树。`sidebar_root_link_self`（默认 `true`）让新树顶端的根链接指向该分区自己的索引页，设为 `false` 则指向父级分区。切换器选的是哪棵树，根链接打开的是树里的页面。

要把某个顶层分区或自根分区排除在切换器之外，在它的 front matter 中设置 `sidebar_root_menu: false`。读者位于该分区内时，它仍会出现在切换器里，标明当前位置。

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

## 反向链接 {#backlinks}

右栏可以列出有哪些页面链接到这一页：一个带链接图标的「反链」组，排在目录下方、分类标签云上方，默认展开；低于 `xl` 断点时，它随目录一起进入侧栏抽屉。从搜索落到这一页的读者由此看到哪些页面认为它值得指向，也看到它在站点其余部分里的位置。默认关闭，由站点打开：

```yaml {title="hugo.yml"}
params:
  ui:
    backlinks: true
```

单页用 front matter 覆盖，分区用 cascade 覆盖它下面的所有页面：

```yaml {title="content/docs/_index.md"}
---
title: 文档
cascade:
  backlinks: true
---
```

索引在构建时从作者本来就在写的东西里派生：页面源码里的普通 Markdown 链接，以及 `ref` / `relref` shortcode。没有新语法要学，没有内容要迁移，也不需要 JavaScript——列表就在 HTML 里。扫描前先剥掉代码围栏与行内代码；指向同一个目标的多个链接合并成一条；自链接、外链、`mailto:` 与同页锚点都不计入。判断目标页面时去掉 fragment，每种语言各有一张互不相干的图，中文页面不会出现在英文页面下面。条目按稳定页面路径排序，同样的内容每次构建出同样的顺序；没有任何页面链进来时整个区块不渲染——没有标题，也没有空容器。

前八条直接可见，其余折进原生的「再显示 N 条」disclosure，避免被大量引用的页面把右栏撑满，其中不涉及 JavaScript。每一条都带来源页面的描述，悬停时显示。

读源码有一处已知遗漏：写在自定义 shortcode 参数里或原始 `<a href>` 里的 URL 不会成为一条边；解析不出来的目标被静默丢弃，不发告警。它是导航增强，不是链接检查器，查断链仍然要用链接检查器。

非布尔取值告警并回落到关闭，`hugo server` 照常可用，加了 `--panicOnWarning` 的构建会停在这里。

页面的 Markdown 输出带同一份列表，前缀是「反链：」。RSS 省略它，`print` 输出格式连同整个右栏一起省略。

本站全站开启了它：看本页右栏的「反链」组就是实际效果；被引用最多的[配置总览](/zh/docs/customize/config/)一页，列出了四十多个入链，其中大部分收在「再显示 N 条」里。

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
hugo --printPathWarnings
```

改完导航要检查这几处：

- 构建没有 `Navbar menu … supports one interactive child level` 警告；出现它说明菜单嵌了三层；
- 桌面端：父级菜单点击进入父级页面，悬停展开面板，{{< kbd "Esc" >}} 关闭面板；
- 窗口缩到 `lg` 以下：每个顶层入口仍有图标，没有图标的项在这个宽度下是空白；
- 缩到 `md` 以下：首页与 Landing 顶栏右侧只剩搜索和抽屉按钮；版本、语言、主题与快捷键帮助固定在 footer 最底层栏；
- 侧栏顶部的切换器列出所有顶级栏目，当前项有选中标记；
- 任意文档页按 {{< kbd "E" >}} / {{< kbd "Q" >}} 翻页，顺序与侧栏一致，页面源码里有对应的 `rel="prev"` / `rel="next"`；
- 打开反向链接后，`grep td-backlinks public/<某个被链接的页面>/index.html` 能找到这个区块，而没有页面链进来的页面里完全没有这段标记；
- 打开页面操作菜单，确认该出现的项都在，不该出现的没有（例如未配置 `github_project_repo` 时的「提交项目 issue」）。

## 相关 {#related}

- [布局与页面类型](/zh/docs/customize/layout/) — 侧栏树、目录与外壳类型
- [配置总览](/zh/docs/customize/config/#navbar-footer) — 导航相关参数的默认值
- [命令面板](/zh/docs/customize/panel/) — 页面操作与自定义命令
- [仓库与页面信息](/zh/docs/customize/repository/) — 编辑本页、历史与 issue 链接
- [组织内容](/zh/docs/write/organize/) — 目录结构如何决定侧栏

## 在大纲旁显示反向链接 {#edition-example}

启用反向链接后，在一页用普通链接指向同语言的另一页。打开目标页即可看到来源。指向本页锚点或外站的链接不会生成条目。逐页 Markdown 包含此列表，分区打印略过它。

```yaml
params:
  ui:
    backlinks: true
```

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/customize/navigation.zh.md)
