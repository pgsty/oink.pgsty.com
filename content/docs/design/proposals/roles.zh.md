---
title: "角色：受众空间、角色切换与版本对照"
linkTitle: 角色
description: PRD 草案：在 OINK 中原生支持 Hugo 角色。一个角色成为一个受众空间，语言与版本的构成各自独立；C 键切换角色；链接与配置能感知角色；受保护空间的产物都留在其前缀之内；V 键在双栏视图中打开同一页面的另一个版本。
weight: 33
icon: fa-solid fa-layer-group
search_keywords: [角色, role, roles, 受众, 空间, 内部文档, spec, 访问控制, sites matrix, Rotate, 双栏视图, Duo View, 版本对照, 快捷键, PRD]
design_kind: proposal
design_status: draft
proposal_date: 2026-12-03
---

> [!WARNING] 草案，2026-12-03
> 本提案描述的行为尚不存在，不能当作配置参考。当前行为以
> [Shell](/zh/docs/design/shell/)与[架构](/zh/docs/design/architecture/)契约为准。

| 记录 | 内容 |
| --- | --- |
| 状态 | PRD 草案，2026-12-03；待定决策均已确定；尚未接受，尚未实现 |
| 负责人 | OINK 维护者 |
| 已有的负责人决定 | `C` 切换角色，`\` 继续打开命令；`V` 在双栏视图中打开另一个版本，不再循环切换版本；两个键共用一个阅读器。九项[待定决策](#open-decisions)均按提议确定（[决策日志](#decision-log)） |
| 基线 | Hugo 0.171.0（角色自 0.153.0 起提供）；主题 `main` 位于 `41294f5` |
| 新增公共接口 | `params.ui.roles`、`params.ui.role_menu`；配置菜单条目、命令面板命令、页面上下文链接和 `params.versions` 条目上的 `roles` 过滤；动作 `switch_role` 与 `compare_versions`；链接状态 `role`；快捷键行 `role` 与 `duo-version` |
| 改变的公共行为 | `C` 与 `V` 的绑定；双栏视图的目标与栏标题；非默认角色搜索索引的发布位置；`index: false` 角色的 robots |
| 受影响的契约 | [Shell · 快捷键](/zh/docs/design/shell/#keyboard-shortcuts)、[Shell · 译文对照](/zh/docs/design/shell/#translation-comparison)、[Shell · 版本菜单](/zh/docs/design/shell/#archived-banner)、[架构 · 输出](/zh/docs/design/architecture/#outputs-and-runtime)、[架构 · 版本链接](/zh/docs/design/architecture/#version-links)、[文档对照决策](/zh/docs/design/decisions/document-comparison/)、配置参考与生成的 schema、全部 32 个语言文件 |
| 相关 | [2026-12-02 差距评审](/zh/docs/design/research/2026-12-02-gap-review/#hugo)把角色列为主题未使用的 Hugo 能力。Spec 看板草案（`spec-boards`）描述的内容可以放在内部角色里 |

## 摘要 {#summary}

Hugo 的角色是与语言、版本并列的第三个站点维度，面向的是受众：同一个项目既构建公开手册，也在
`/spec/` 下构建一份内部手册。Hugo 只给角色一个名字、一个权重和一个输出前缀，此外什么都没有：
没有访问控制，没有显示名称，没有按角色区分的配置；并且不论某个语言、版本、角色的组合有没有内容，
它都会构建出来。

本提案让角色在 OINK 中可用，且不引入新的配置来源：

1. **内容决定每个角色的构成。** 角色拥有其挂载内容所具有的语言和版本。没有内容的组合是
   *空站点*：OINK 从不把它们作为切换目标，并把它们的首页渲染为跳转页。
2. **角色有读者界面。** `params.ui.roles` 为每个角色提供显示名称、图标、是否在其他角色中列出，
   以及是否允许搜索引擎收录。角色菜单位于版本菜单之前，`C` 键循环切换角色。
3. **链接与站点配置能感知角色。** 非默认角色的链接可回退到默认角色的页面；菜单、命令面板命令、
   页面链接和外部版本都可以限定到某些角色。
4. **受保护的角色留在自己的前缀之内。** OINK 为一个角色生成的所有文件都发布在该角色的目录下，
   一条服务器规则就能保护它。不应包含某个角色的构建，用 Hugo 环境把它整个略去。
5. **`V` 在双栏视图中打开另一个版本。** `B` 打开的译文阅读器增加版本这一维，右栏提供联动的
   版本菜单和语言菜单，只列出该页面实际发布的对应页。

## 背景与证据 {#background}

### Hugo 的行为 {#hugo-behavior}

除注明引用文档的行外，下表各项都是 2026-12-03 在 Hugo 0.171.0 上用临时站点实测的结果。

| 行为 | 观察结果 |
| --- | --- |
| 配置 | `roles` 下每个角色只有 `weight`；`defaultContentRole` 与 `defaultContentRoleInSubdir` 选择默认角色及其目录。`Site.Role` 只有 `Name` 与 `IsDefault`（[roles](https://gohugo.io/configuration/roles/)、[Site.Role](https://gohugo.io/methods/site/role/)） |
| 访问控制 | 没有。Hugo 作者预期认证在 Hugo 之外按目录完成（[PR #13679](https://github.com/gohugoio/hugo/pull/13679)） |
| 输出路径 | `/<角色>/<版本>/<语言>/`；默认值不占目录，除非设置了对应的 `…InSubdir` |
| 内容归属 | 挂载或页面的 `sites.matrix` 选择角色、版本和语言；0.161.0 起也可在文件名中写 `_role_<name>_`。不写 `sites` 的内容只属于默认角色 |
| 维度关系 | 彼此独立。挂载可以只给某个角色一种语言、一个版本，而默认角色有多种语言、多个版本 |
| 矩阵总是满的 | 每个组合都是一个站点。两个角色、三个版本、两种语言就是十二个站点；内容只有中文的角色，在其他每个格子里也会得到首页和分类页 |
| `Rotate "role"` | 返回该页面在其他角色中、语言和版本相同的已有对应页 |
| `sites.complements` | 只把页面借给另一个站点的列表。在借入方站点中 `GetPage` 返回 nil，`relref` 报 `REF_NOT_FOUND` |
| 配置菜单 | 作用于同一语言的所有角色；菜单条目上的 `sites` 键被忽略。front matter 中的菜单条目只属于页面自己的角色 |
| `static/` | 每次构建都发布到根目录：即使挂载的 `sites.matrix` 限定了角色，即使分段构建排除了该角色 |
| 全局资源 | `resources.Get` 与 `resources.FromString` 发布到根目录，除非路径以站点目录开头，这种写法可用 |
| 分段 | `--renderSegments` 只写出选中的站点，但 `hugo.Sites` 和 `Rotate` 仍会返回被排除的站点。只写 `excludes` 的分段什么都不渲染 |
| 环境 | 用 `--config a.yaml,b.yaml` 或 `config/<environment>/` 分层的配置可以加入一个角色及其挂载，另一种构建完全不知道这个角色。挂载列表是整体替换，不会合并 |
| Sitemap | 每个站点写自己的 sitemap；根 sitemap 索引只列出默认角色、默认版本 |
| 别名、404 | 发布在角色目录之内 |
| 模板 | `single._role_staff_.html` 只作用于该角色 |

### OINK 的现状 {#current-oink}

主题内部已经按角色隔离：缓存键、站点索引、链接解析、NAVJSON 和 LLMS 的同级列表都包含角色，
`bin/check-version-links.py` 构建了两个完整的角色。但它没有任何面向读者的角色界面。在版本夹具
中增加一个只有中文内容的 `spec` 角色后，构建出现了以下问题：

| 方面 | 观察结果 |
| --- | --- |
| 空站点 | `spec` 被当作原生多版本：版本菜单列出 `v4.1`、`v3.2` 的首页和外部归档 `v2.7`；语言菜单列出空的英文首页 |
| 搜索 | 每个 `spec` 站点都把 `offline-search-index.spec.*.json` 发布在根目录，不在 `/spec/` 之内，其中五个是空站点的索引 |
| 链接 | `spec` 页面链接公开的 `/docs/install/` 被标为 `missing` 并告警 |
| 配置 | 站点菜单、命令面板命令和 `params.versions` 归档都出现在 `spec` 中；每个菜单和命令目标都告警 |
| 界面 | 没有角色菜单、快捷键、命令面板动作，读者也无从知道自己身在哪个空间 |

双栏视图只配对同一版本的译文：`compare/targets.html` 读取 `.Translations`，
[已接受的决策](/zh/docs/design/decisions/document-comparison/)在首个版本中排除了跨版本对照。
`V` 在 `switch_version` 的选项间循环，而版本菜单已经提供了同样的选择。

## 目标与非目标 {#goals}

目标：

- 一个项目在一次构建中同时包含多版本、多语言的公开手册，和不分版本、单一语言的内部空间；
- 每个角色的语言和版本由其内容决定，无需声明它的构成；
- 读者能看到并切换当前角色：通过菜单、命令面板和 `C`；
- 一个角色的页面能链接到另一个角色的页面，且不告警；
- OINK 为一个角色生成的所有文件，都能用其前缀上的一条规则保护；公开构建能完全略去一个角色；
- 读者能把一个页面与它在另一个版本中的同一页面并排对照。

非目标：

- 认证、授权或加密；OINK 仍是静态主题；
- 按角色区分站点标题、标志、预设或参数文件；除[限定角色的配置](#scoped-configuration)列出的键外，
  各角色共用站点配置；
- 跨角色搜索，以及把一个页面与另一角色的页面对照；
- 版本之间的文本差异、变更段落高亮或逐行锁定；
- Hugo 的 `sites.complements`：它只把页面借给列表，并会破坏链接；
- 改变 Hugo 把内容分配给角色的方式。

## 模型 {#model}

- **角色**：一个受众空间。
- **站点**：矩阵中的一个格子，即一个角色、一个版本和一种语言。
- **空站点**：非默认角色中，没有任何页面来自该站点内容文件的站点。默认角色保持现有行为，因为
  首页只由 Landing 数据生成的语言同样没有内容文件，它必须留在菜单中。

主题从非空站点推导每个角色的构成：

- **多版本**：一个角色在多于一个版本中有非空站点；
- **语言**：一个角色的语言，就是其非空站点的语言；
- **入口**：一个角色按 Hugo 顺序第一个发布 HTML 首页的非空站点；某种语言下的入口，是该语言中
  第一个这样的站点。

本提案示例的情况如下：

| 角色 | 非空站点 | 多版本 | 入口 |
| --- | --- | --- | --- |
| `public`（默认） | `v4.2`、`v4.1`、`v3.2` × `en`、`zh` | 是 | `/` |
| `spec` | `v4.2` × `zh` | 否 | `/spec/zh/` |

这个模型不新增任何 Hugo 配置。一个角色以后有了英文内容，就会多出一个英文站点，它的菜单随之变化。

## 提议的行为 {#design}

### 配置 {#configuration}

```yaml
defaultContentRole: public
roles:
  public: {weight: 1}
  spec: {weight: 2}
params:
  ui:
    role_menu: Space            # 可选；默认使用本地化文字
    roles:
      public:
        label: Documentation
      spec:
        label: Internal spec
        icon: fa-solid fa-lock
        listed: false
        index: false
```

| 键 | 类型与默认值 | 含义 |
| --- | --- | --- |
| `params.ui.role_menu` | 字符串，默认本地化的 `ui_role`（“Space”“空间”） | 角色菜单和快捷键行的可访问名称 |
| `params.ui.roles.<role>.label` | 字符串，默认为角色名 | 角色在菜单和命令面板中的文字 |
| `params.ui.roles.<role>.icon` | Font Awesome 类名对，默认无 | 显示在名称之前的图标 |
| `params.ui.roles.<role>.listed` | 布尔值，默认 `true` | 其他角色是否列出该角色。该角色自己的页面始终列出已列出的角色，读者可以离开 |
| `params.ui.roles.<role>.index` | 布尔值，默认 `true` | 为 `false` 时，在该角色的 HTML 中写入 `noindex, nofollow` |

与其他界面文字一样，某种语言可以在自己的 `params.ui` 中覆盖 `label` 和 `role_menu`。为未定义
的角色写的条目、非字符串的名称、无效的图标或非布尔值的开关，都告警一次并使用默认值。角色可以没有条目。

### 空站点 {#empty-sites}

- 空站点从不作为语言、版本、角色菜单，命令面板，`X`、`C`，双栏视图，`hreflang` 备用链接或
  LLMS 同级列表的目标，也不计入角色的版本数。
- 空站点不发布搜索索引。
- 空站点的首页渲染为跳转页：先跳到该角色在同一语言中的入口，否则跳到该角色的入口；页面带
  canonical 链接和 `noindex`，复用 `version_home` 的跳转页。读者输入 `/spec/` 会到达 `/spec/zh/`。
- Hugo 在空站点中渲染的其他页面（如分类列表）带 `noindex`。[完整示例](#example)用 `cascade`
  把它们去掉。

### 角色切换 {#role-switching}

新增的 `content/role-targets.html` 为每个页面返回一个按 Hugo 角色顺序排列的列表，供导航栏、
页脚、命令面板和 `C` 共用。对当前角色以外的每个角色，按顺序取第一个可用的目标：

1. 该页面在那个角色中的同一页面（来自 `.Rotate "role"`），前提是它发布 HTML；
2. 那个角色在同一语言、同一版本下的首页，前提是该站点不是空站点；
3. 那个角色在同一语言中的入口；
4. 那个角色的入口。

来自第 2 至 4 步的条目带 `data-td-role-home`，与版本的首页回退一致。`listed: false` 的角色只出现在
它自己的页面上。没有任何非空站点的角色从不出现。

- **菜单。** `navbar-role-selector.html` 把列表渲染在导航栏、移动端抽屉和页脚行的版本菜单之前，
  顺序为角色、版本、语言。只有在当前角色之外至少还有一个目标时才渲染。触发按钮显示当前角色的
  图标和名称。
- **标识。** 在非默认角色中，这个触发按钮就是读者身处另一空间的唯一标识，使用预设的信号强调色；
  不再另加横幅。
- **命令面板。** `switch_role` 是命令面板的选择型动作，与 `switch_version` 相同，至少有一个目标
  时可用。站点命令可以引用它。
- **快捷键。** `C` 移到下一个非当前目标，到末尾后回到开头，与 `X` 切换语言的方式相同。

### 跨角色链接 {#links}

`content/site-link.html` 增加一种回退和一种显式写法：

- **回退。** 在非默认角色中，一个站点根路径若找不到页面，就依次尝试默认角色在同一语言、同一版本
  中的页面，再尝试默认角色默认版本在该语言中的页面。命中后得到新的状态 `role` 和
  `data-td-link="role"`，不告警。默认角色从不回退到其他角色，两个非默认角色之间也不互相回退。
- **显式角色。** 当一个站点根路径找不到页面、且第一段是某个角色名时，其余部分在那个角色中解析，
  版本段和语言段的写法不变。公开页面中的 `/spec/design/storage/` 会到达内部页面。该路径上
  若有真实页面，始终以真实页面为准。
- **泄露告警。** 从已列出的角色显式链接到 `listed: false` 的角色时，链接照常解析，并告警一次，
  指明来源文件。

缺失链接的诊断信息在非默认角色中已经会写出角色名。

### 限定角色的配置 {#scoped-configuration}

Hugo 把站点参数和配置菜单作用于所有角色。有了上面的回退，非默认角色会解析到默认角色的目标，
而不是告警。若要把某个条目限定到某些角色，以下列表接受一个由角色名组成的 `roles` 列表：

| 条目 | `roles` 写在哪里 |
| --- | --- |
| 配置菜单条目 | `params: {roles: [public]}`，因为 Hugo 菜单条目只允许在 `params` 中放主题数据 |
| `params.ui.command_palette.commands[]` | `roles: [public]` |
| `params.ui.page_context_menu.links[]` | `roles: [public]` |
| `params.versions[]` | `roles: [public]` |

没有 `roles` 的条目作用于所有角色，但 `params.versions` 例外：没有 `roles` 时，它只作用于多版本
的角色；如果整个项目只定义了一个版本，则作用于所有角色。未知的角色名告警一次并被忽略。角色自己
在页面 front matter 中声明的菜单无需过滤。

### 输出与边界 {#outputs}

- **搜索。** 非默认角色把搜索索引和正文文件发布在它的站点目录下，例如 `/spec/zh/`，文件名保留
  现有的键。默认角色保持现在根目录下的文件名。
- **生成的脚本块。** `js/chunks/` 下的主题脚本块不得随角色变化。按现有的标识规则，字节内容会随
  角色变化的脚本块必须在目标名中带上角色。
- **Robots。** `index: false` 在该角色的 HTML 页面中写入 `noindex, nofollow`。Hugo 的根 sitemap
  索引本来就不列非默认角色；[示例](#example)用 `cascade` 清空该角色自己的 sitemap。
- **Agent 输出。** `llms.txt`、`llms-full.txt`、Markdown 与 NAVJSON 仍然只在自己的角色之内，
  与现在相同。任何角色都不列出其他角色。
- **作者的文件。** `static/` 文件，以及角色内容处理过的全局 `assets` 资源，都由 Hugo 发布到根目录。
  必须留在受保护角色之内的文件应放在该角色的页面包里。指南会写明这一点，下面的检查器则证明主题
  自己生成的文件都在前缀之内。

### 版本双栏视图 {#duo-versions}

阅读器仍是一个对话框、一份运行时，开关仍是 `params.ui.compare`。它的目标变为该页面在同一角色中
所有已发布的对应页：

- `compare/targets.html` 收集每个版本对应页的译文（先 `.Rotate "version"`，再 `.AllTranslations`），
  以及每个译文的版本对应页。两条路径都需要：即使 `v4.1 · 中文` 不存在，`v4.2 · 中文` 也能经由
  `v4.2 · English` 到达 `v4.1 · English`。目标必须是同源上发布的 HTML 页面，所在语言启用了对照，
  所在站点非空，且不是当前页面。版本首页回退和 `params.versions` 归档从不作为目标，它们仍留在
  版本菜单中。
- 每个目标除现有的语言代码、名称和书写方向外，还带有版本名以及该版本是否为默认版本。目标先按
  Hugo 的版本顺序、再按语言顺序排列。

打开方式：

| 触发 | 右栏 |
| --- | --- |
| `B`、`compare_translations` | 同一版本的另一种语言：上次选择的语言，否则第一种（现行规则） |
| `V`、`compare_versions` | 同一语言的另一个版本：上次选择的版本；否则在读旧版本时选默认版本，在读默认版本时选紧随其后的版本。若没有同语言的对应页，则取那个版本的第一种语言 |
| 入口按钮 | 有译文时同 `B`，否则同 `V` |

当前版本有译文时 `B` 可用；另一个版本有该页面时 `V` 可用。命令面板只在动作可用时列出它，快捷键帮助
也按同样规则置灰。

栏标题与菜单：

- 左栏标题以 `v4.2 · 中文` 的形式显示当前页面，所有目标都相同的那一项不显示。
- 右栏标题放一个版本菜单和一个语言菜单。版本菜单列出至少有一个目标的版本；语言菜单列出所选版本
  的语言。选择版本后，若该版本有当前所选语言则保留，否则用左栏页面的语言，再否则用它的第一种语言。
  只有一个取值的维度显示为普通文字，不做成只有一个选项的菜单。因此单语言多版本手册只显示版本菜单，
  单版本站点与现在完全一样。
- 窄于 900 CSS 像素时，两个菜单都变成切换行中只有图标的按钮（`fa-code-branch`、`fa-language`），
  左右栏按钮的文字与栏标题一致。
- 历史记录条目、刷新恢复和记住的偏好，在语言之外也保存版本。没有版本的旧偏好仍能读取。
- 阅读器打开时，`B` 和 `V` 都关闭它，与现在的 `B` 相同；更换目标用菜单。

同步滚动不变。版本之间的标题常有差异，因此现有的“部分匹配”和“按阅读进度”提示会更常出现，
这正是它们的用途。

### 键位表 {#keyboard}

| 分组 | 现在 | 提议 |
| --- | --- | --- |
| 导航 | … `x` 语言、`r` 栏目、`v` 版本、`h` 历史、`g` 首页 | … `x` 语言、`c` 角色、`r` 栏目、`h` 历史、`g` 首页 |
| 操作 | `/` 和 `f` 搜索、`\` 和 `c` 命令、… | `/` 和 `f` 搜索、`\` 命令、… |
| 视图 | `b` 双栏视图、`z` 禅模式、… | `b` 双栏视图（译文）、`v` 双栏视图（版本）、`z` 禅模式、… |

帮助表仍是三组，从二十九行增加到三十行（十、九、十一行）。`version` 行改为 `role` 行，`duo` 行
之后增加 `duo-version` 行。`X`、`C`、`V` 三个相邻的键分别对应语言、角色和版本。被撤销的绑定加入
契约中的撤销列表：`v` 循环版本、`c` 打开命令。导航栏和页脚的版本菜单以及 `switch_version` 继续
负责切换版本。

### 无障碍、本地化与打印 {#accessibility}

- 角色菜单复用版本菜单的按钮、列表、焦点和 Escape 行为，以及强制颜色模式和 RTL 规则。
- 阅读器中的两个菜单是各自带标签的按钮，具有列表语义，阅读顺序为先版本后语言。只有一个取值的
  维度是文字，而不是被禁用的控件。
- 全部 32 个语言文件新增字符串：`ui_role`、`ui_shortcut_role`、`ui_shortcut_compare_versions`、
  `ui_compare_version_select`；如果跳转页除目标标题外还需要文字，也一并新增。
- 打印、Markdown、LLMS 和 RSS 不渲染任何角色或对照控件。

## 发布内部角色 {#publishing}

角色不是访问控制。部署时在以下两种方式中选择一种。

**发布并加认证。** 构建所有角色，在服务器或 CDN 上保护前缀，例如 nginx 中带认证的
`location /spec/`，或该路径上的访问策略。实施本提案后，OINK 为 `spec` 写出的一切都在 `/spec/`
之下：页面、页面资源、别名、该角色的 404 页、sitemap、Markdown、LLMS、NAVJSON、打印页和搜索索引。
主题的 CSS、字体和脚本留在根目录，其中不含角色内容。只有当角色是已列出的，公开页面才会链接到它。

**从公开构建中略去。** 把角色及其挂载放进一个环境，公开构建就不存在这个角色：

```text
config/_default/hugo.yaml     公开角色、版本和语言
config/internal/hugo.yaml     roles、spec 挂载，以及完整的挂载列表
```

`hugo --environment internal` 构建两个角色；`hugo` 只构建公开站点。挂载列表是整体替换，所以
内部配置文件要重复写出每一个挂载。分段不能用来略去角色：被排除的角色在模板中仍然存在，切换器会
链接到没有写出的页面。分段仍适合用来预览项目的一部分。

## 完整示例 {#example}

一份有英文、中文和三个版本的公开手册，加一份只有中文的内部规格：

```yaml
defaultContentLanguage: en
defaultContentVersion: v4.2
defaultContentRole: public
languages: {en: {weight: 1}, zh: {weight: 2}}
versions: {v4.2: {weight: 1}, v4.1: {weight: 2}, v3.2: {weight: 3}}
roles: {public: {weight: 1}, spec: {weight: 2}}
module:
  mounts:
    - {source: content/latest, target: content, sites: {matrix: {versions: [v4.2]}}}
    - {source: content/archive, target: content, sites: {matrix: {versions: ['v3.*', v4.1]}}}
    - {source: spec, target: content, sites: {matrix: {roles: [spec], languages: [zh], versions: [v4.2]}}}
cascade:
  - target: {sites: {matrix: {roles: [spec], languages: ['**', '! zh']}}}
    build: {render: never, list: never}
  - target: {sites: {matrix: {roles: [spec], versions: ['**', '! v4.2']}}}
    build: {render: never, list: never}
  - target: {sites: {matrix: {roles: [spec]}}}
    sitemap: {disable: true}
params:
  ui:
    compare: true
    roles:
      spec: {label: 内部规格, icon: fa-solid fa-lock, listed: false, index: false}
```

这段 cascade 把 `spec` 的空站点完全去掉；即使不写，OINK 也会把它们排除在所有菜单之外，并把它们的
首页变成跳转页。`spec/` 中的文件不需要语言后缀，它是中文是因为挂载这样规定。它指向
`/docs/install/` 的链接会到达同一版本的公开中文页面。公开页面不显示角色菜单，因为 `spec` 未列出；
内部页面显示 `内部规格 ▾`，菜单可以回到公开手册。

## 兼容性与迁移 {#compatibility}

- **按键。** `V` 不再循环切换版本，`C` 不再以命令模式打开命令面板。读者仍有 `\`、版本菜单和
  命令面板中的版本动作。在独立首页上 `F` 仍会跳到搜索入口；`C` 原本在那里提供的“恢复命令模式”
  被撤销。
- **双栏视图。** 设置了 `params.ui.compare: true` 且有原生版本的站点会获得版本目标。没有原生版本
  的站点没有变化。
- **已有角色的站点。** 已经定义角色的站点，当页面在其他已列出的角色中有目标时会出现角色菜单；
  其非默认角色的搜索文件会移到角色目录之下。两者此前都不是有文档的契约。
- **站点自有的脚本包。** pgsty.com 在其 corporate 布局中单独发布 `keyboard-nav.js`。在那里 `C`
  会查找 `switch_role` 而什么都不做；它自己的帮助文字不能再把 `C` 列为命令。
- **pigsty-doc。** 它的五个原生版本只有在 `params.ui.compare: true` 时才获得 `V`。
- **内容。** 内容和 front matter 都无需改动，与迁移工具无关。

## 实施计划 {#implementation}

各阶段依次落地。每个阶段都在同一次交付中更新其契约的两种语言版本和负责的检查器。

**第 1 阶段：站点模型。** 空站点、角色构成、角色配置。

| 文件 | 改动 |
| --- | --- |
| `layouts/_partials/content/site-index.html` | 标记空站点，并把它们从 `all`、`languages`、`versions` 中排除 |
| `layouts/_partials/content/role-index.html`（新增） | 每个项目一张表：按 Hugo 顺序排列的角色、各自的非空站点、入口、listed 与 index 标志 |
| `layouts/_partials/content/role-config.html`（新增） | 解析 `params.ui.roles` 与 `role_menu`，带告警与回退 |
| `content/site-peers.html`、`content/version-identity.html`、`language-targets.html`、`content/version-targets.html` | 读取过滤后的索引；按角色限定 `params.versions` |
| `compare/targets.html`、`seo-alternates.html`、`index.llms.txt` | 跳过空站点 |
| `search/index-resources.html` | 空站点不生成索引 |
| `baseof.html`、`baseof.landing.html`、`content/role-home.html`（新增） | 空站点的首页跳转 |
| `head.html` | `index: false` 与空站点输出 `noindex` |

**第 2 阶段：版本双栏视图。**

| 文件 | 改动 |
| --- | --- |
| `compare/targets.html` | 版本 × 语言的目标，带版本信息 |
| `compare/scripts.html`、`compare/entry.html` | 阅读器配置中加入当前版本、可用的维度和两个快捷键 |
| `actions/context.html`、`actions/site-commands.html`、`assets/js/action-registry.js` | `compare_versions` 动作及白名单条目 |
| `assets/js/compare-targets.js`（新增） | 纯函数的目标选择与菜单过滤，拼入阅读器脚本块并做单元测试 |
| `assets/js/document-compare.js`、`assets/js/compare-entry.js` | 按维度打开、两个联动菜单、栏标题、窄屏切换行、历史与偏好 |
| `assets/css/td/document-compare.css` | 栏标题和切换行中的两个菜单 |
| `assets/js/keyboard-nav.js`、`shell/keyboard-help.html` | `V` 打开版本维度；`duo-version` 行 |
| `i18n/*.yaml` | 阅读器与快捷键的字符串 |

**第 3 阶段：角色切换。**

| 文件 | 改动 |
| --- | --- |
| `content/role-targets.html`（新增） | 带回退的有序角色目标 |
| `navbar-role-selector.html`（新增）、`navbar.html`、`shell/footer-line.html` | 角色菜单与标识 |
| `actions/context.html`、`actions/site-commands.html`、`assets/js/action-registry.js` | `switch_role` |
| `assets/js/keyboard-nav.js`、`shell/keyboard-help.html` | `C` 循环切换角色；`c` 不再打开命令面板；`role` 行取代 `version` 行 |
| `assets/css/td/site-navbar.css` | 各预设中的角色按钮与标识 |
| `i18n/*.yaml`、生成的 schema | `ui_role`、`ui_shortcut_role`；`params.ui.roles`、`role_menu` |

**第 4 阶段：链接与限定角色的配置。**

| 文件 | 改动 |
| --- | --- |
| `content/site-link.html`、`content/site-route.html`、`content/site-routes.html`、`content/missing-link.html` | `role` 回退状态、显式角色段、泄露告警 |
| `navbar.html` 与 `shell/root-menu.html` 中的菜单渲染 | 按 `params.roles` 过滤配置条目 |
| `actions/site-commands.html`、页面上下文链接的解析 | 命令与链接上的 `roles` 键 |
| `content/version-targets.html` | `params.versions` 上的 `roles` 键 |
| 生成的 schema | `roles` 键 |

**第 5 阶段：边界与指南。**

| 文件 | 改动 |
| --- | --- |
| `search/index-resources.html` | 把非默认角色的索引发布到它的站点目录下 |
| `scripts.html` | 断言随角色变化的脚本块在名称中带有角色 |
| 站点指南 | 新增 `customize/roles` 指南，写明两种发布方式；更新 `customize/versions`、`customize/keyboard`、`customize/config` |

## 验证 {#verification}

| 检查器 | 覆盖内容 |
| --- | --- |
| `bin/check-version-links.py` | 新的空间夹具：公开角色 `en`/`zh` × 三个版本，`spec` 为 `zh` × 一个版本，分别在有无 cascade 时构建。空站点不出现在任何菜单、同级列表和 `hreflang` 中；首页跳转；角色目标及其回退；`role` 链接状态与显式角色链接；限定角色的菜单、命令、链接和归档；搜索文件位于 `/spec/` 之下；`noindex`；`spec` 页面引用的每个文件都在 `/spec/` 之下或是主题资源 |
| `bin/check-compare.py` | 版本化夹具：三个版本 × 两种语言，包括一篇缺译文的页面、一个归档版本、一个外部归档和一个只有首页的版本。精确的目标集合，不含首页或归档目标，角色边界，各维度的可用性，`compare_versions` |
| `bin/check-keyboard.py`、`bin/check-shell.py` | 三十行、新的 `c`、`v`、`b` 绑定、角色菜单的顺序 |
| `bin/check-actions.py`、`bin/check-palette.py` | `switch_role`、`compare_versions`、白名单 |
| `bin/check-params.py` | 每个新键：有效形态、告警与回退，每个键一个反例测试 |
| `bin/check-search.py` | 各角色的索引位置；空站点没有索引 |
| `bin/check-i18n.py`、`bin/generate-config-schema.py --check`、`bin/check-goldens.py` | 新字符串、schema、帮助表与动作清单的 golden（`--update` 只用于这些预期的改动） |
| `tests/js/` | `keyboard-nav`、`action-registry` 以及新的 `compare-targets` 测试 |
| 站点浏览器测试 | `test:versions`（`V` 打开阅读器）、`test:keyboard-nav`（`C`、`\`）、`test:compare`（两个菜单、窄屏布局、恢复），以及基于空间夹具的新角色测试组 |

视觉评审覆盖角色菜单和阅读器栏标题，包括中英文、桌面与移动端、浅色与深色，以及全部六个预设。

## 验收标准 {#acceptance}

1. 完整示例构建时没有告警。有 cascade 时 `spec` 只发布 `/spec/zh/…`；没有 cascade 时，它的空站点
   不出现在任何菜单中，`/spec/` 跳转到 `/spec/zh/`。
2. 在 `spec` 中，版本菜单、版本横幅和 `V` 都不出现；语言菜单、`hreflang`、`X` 和 `B` 没有目标。
3. 从 `spec` 指向公开页面的链接以 `data-td-link="role"` 解析且不告警；`spec` 未列出时，公开页面中
   没有任何 `/spec/` URL。
4. OINK 为 `spec` 生成的每个文件都在 `/spec/` 之下。
5. 默认环境下的 `hugo` 不产生任何 `spec` 文件，也没有任何指向它的引用。
6. 在公开的 `v4.2` 中文页面上，`V` 打开 `v4.1 · 中文`，`B` 打开 `v4.2 · English`，右栏的两个菜单
   可以到达 `v4.1 · English`。不提供任何首页回退或外部归档。
7. 单版本双语站点和单语言多版本站点，在阅读器中都恰好显示一个菜单。
8. `C` 在已列出的角色间循环，并能从 `spec` 回到公开页面或首页；只有一个角色时 `role` 行置灰。
9. 相关主题检查器、`make -C ../oink.pgsty.com check` 和浏览器测试组通过，并记录了视觉评审。

## 待定决策 {#open-decisions}

已无待定项。负责人于 2026-12-03 确定了全部九项，均采用提议的方案；每项后面注明未采用的备选。

1. **面向读者的名称。** `ui_role` 默认为“Space / 空间”。不用“Role / 角色”，读者会以为是权限；
   也不用“Edition”，它在中文里会与“版本”冲突。
2. **`listed` 的默认值。** `true`；内部空间写 `listed: false`。不默认为 `false`，否则每个公开角色
   都要声明自己。
3. **阅读器打开时的 `B` 与 `V`。** 两者都关闭阅读器，更换目标用菜单。不沿各自维度更换右栏目标。
4. **版本对照的开关。** 共用一个 `params.ui.compare`。不拆成 `{languages, versions}` 映射，也不
   默认开启版本对照。
5. **`V` 没有同语言对应页时。** 打开另一个版本的第一种语言。不将 `V` 置灰。
6. **空站点的首页。** 跳转到该角色的入口。不把 `/spec/` 交给服务器处理。
7. **显式角色链接。** 用开头的角色段。不另设标记，也不禁止链接到其他角色。
8. **泄露告警。** 对指向未列出角色的显式链接告警一次。不保持沉默。
9. **默认角色中的空站点。** 保持现有行为。不借助 Landing 数据检测扩展该规则。

## 决策日志 {#decision-log}

- **2026-12-03（负责人）**：询问 Hugo 角色如何工作，以及一个站点能否同时包含：以英文为默认语言、
  多语言多版本的公开手册，和只有中文、不分版本的内部 spec；后者在其前缀上做认证，或不进入公开构建，
  并且不在公开首页上显示。
- **2026-12-03（负责人）**：选定 `C` 循环切换角色，因为 `\` 已能打开命令；选定 `V` 在双栏视图
  中打开另一个版本，认为循环切换版本用处不大。要求沿着“一个阅读器同时提供版本菜单和语言菜单”的
  方向给出完整方案。
- **2026-12-03**：Claude 在 Hugo 0.171.0 上用临时站点验证了 Hugo 的行为，并写出本草案。其中的
  模型、配置键、回退规则、实施阶段和待定决策中的提议，都是 agent 的建议，不是负责人的决定。
- **2026-12-03（负责人）**：确定九项待定决策，均采用提议的方案：名称用“Space / 空间”；`listed`
  默认为 `true`；`B` 与 `V` 关闭阅读器；共用一个 `params.ui.compare` 开关；`V` 回退到另一个版本的
  其他语言；空站点的首页跳转；显式链接用开头的角色段，指向未列出角色时告警；默认角色的空站点保持
  现有行为。
