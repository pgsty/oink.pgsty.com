---
title: "角色：受众空间、角色切换与版本对照"
linkTitle: 角色
description: 已接受的设计提案：在 OINK 中原生支持 Hugo 角色。一个角色成为一个受众空间，由内容自动推导语言、版本与默认入口；C 键切换角色；链接与配置能感知角色；受保护空间的产物与本地历史都留在其前缀之内；V 键在双栏视图中打开同一页面的另一个版本。
weight: 33
icon: fa-solid fa-layer-group
search_keywords: [角色, role, roles, 受众, 空间, 内部文档, spec, 访问控制, sites matrix, Rotate, 双栏视图, Duo View, 版本对照, 快捷键, PRD]
design_kind: proposal
design_status: accepted
proposal_date: 2026-12-03
---

> [!NOTE] 设计已接受，本地候选实现（2026-12-04）
> v2 修订版已接受，候选实现可在伴生主题工作树中验证。当前规范行为已移入
> [Shell](/zh/docs/design/shell/#roles) 与[架构](/zh/docs/design/architecture/#version-links)契约；
> 站点配置指南见[受众空间（角色）](/zh/docs/customize/roles/)。
> 12 月 5 日的预发布审查保留了两项快捷键回退。没有其他空间时，`C` 打开命令面板。没有对应版本时，`V` 循环切换版本菜单。

| 记录 | 内容 |
| --- | --- |
| 状态 | v2 设计已接受（2026-12-04），本地已有候选实现；全部设计决策已确定（[决策日志](#decision-log)） |
| 负责人 | OINK 维护者 |
| 负责人决定 | `C` 切换角色，`\` 继续打开命令；`V` 在双栏视图中打开另一个版本，不再循环切换版本；两个键共用一个阅读器，打开后按另一轴快捷键直接切换对比轴；采用角色自治默认值、传递闭包发现对应页、`index: false` 自动清空 `sitemap.xml`，以及未列出角色的浏览历史隔离 |
| 基线 | Hugo 0.171.0（角色自 0.153.0 起提供）；主题 `main` |
| 新增公共接口 | `params.ui.roles`、`params.ui.role_menu`；配置菜单条目、命令面板命令、页面上下文链接和 `params.versions` 条目上的 `roles` 过滤；动作 `switch_role` 与 `compare_versions`；链接状态 `role`；快捷键行 `role` 与 `duo-version` |
| 改变的公共行为 | `C` 与 `V` 的绑定；双栏视图的目标、轴向切换与栏标题；带前缀角色搜索索引的发布位置；`index: false` 角色的 `robots` 与 `sitemap.xml`；未列出角色的浏览历史存储作用域 |
| 受影响的契约 | [Shell · 快捷键](/zh/docs/design/shell/#keyboard-shortcuts)、[Shell · 译文对照](/zh/docs/design/shell/#translation-comparison)、[Shell · 版本菜单](/zh/docs/design/shell/#archived-banner)、[架构 · 输出](/zh/docs/design/architecture/#outputs-and-runtime)、[架构 · 版本链接](/zh/docs/design/architecture/#version-links)、[文档对照决策](/zh/docs/design/decisions/document-comparison/)、配置参考与生成的 schema、全部 32 个语言文件 |
| 相关 | [2026-12-02 差距评审](/zh/docs/design/research/2026-12-02-gap-review/#hugo)把角色列为主题未使用的 Hugo 能力。[Spec 看板](/zh/docs/design/proposals/spec-boards/)草案描述的内容可放在内部角色里。`oink-cli`（`internal/app/authoring.go`）后续需同步支持 `sites.matrix.roles` 挂载 |

## 摘要 {#summary}

Hugo 的角色是与语言、版本并列的第三个站点维度，面向的是受众：同一个项目既构建公开手册，也在
`/spec/` 下构建一份内部手册。Hugo 只给角色一个名字、一个权重和一个输出前缀，此外什么都没有：
没有访问控制，没有显示名称，没有按角色区分的配置；并且不论某个语言、版本、角色的组合有没有内容，
它都会构建出来。

本提案让角色在 OINK 中开箱可用，且不引入第二套配置来源：

1. **内容决定每个角色的自治构成。** 每个角色直接从其挂载内容推导出非空站点、版本列表、语言列表、
   角色默认版本、角色默认语言与入口地址。没有渲染内容文件的组合是「空站点」：OINK 从不把它们作为
   切换目标，并把它们的 HTML 首页渲染为跳转页。
2. **全断点一致的空间读者界面。** `params.ui.roles` 为每个角色提供显示名称、图标、是否在其他
   角色中列出，以及是否允许搜索引擎收录。各处控件依次为空间、语言、版本。`C` 键循环
   切换角色；非默认空间在手机端或无其他可切换角色时仍保留紧凑的圆规图标。
3. **链接与站点配置感知角色。** 非默认角色的链接可跨版本与默认语言回退到默认角色；显式 `/<role>/...`
   链接自适应目标角色的可用版本与语言；菜单、命令面板命令、页面上下文链接和外部版本都在解析目标
   之前先按 `roles` 过滤。
4. **受保护空间在公开产物中零痕迹。** OINK 为带前缀角色生成的所有文件——包括搜索索引、`index: false`
   时自动清空的 `sitemap.xml`、角色自包含的 `llms.txt`、带角色维度的模板缓存、纯静态公共脚本块，
   以及 `localStorage` 浏览历史作用域——都严格收敛在该角色前缀之内，一条服务器规则即可保护，也可
   用 Hugo 环境在公开构建中整个略去。
5. **`V` 在双栏视图中打开另一个版本。** `B` 打开的阅读器增加版本轴，基于传递闭包发现同一角色内
   所有已发布的对应页，右栏提供联动的版本与语言菜单、独立的双轴偏好记忆，并支持 `B` ↔ `V` 原位切轴。

## 背景与证据 {#background}

### Hugo 的行为 {#hugo-behavior}

下表各项均在 Hugo 0.171.0 上用临时站点实测验证：

| 行为 | 观察结果 |
| --- | --- |
| 配置 | `roles` 下每个角色只有 `weight`；`defaultContentRole` 与 `defaultContentRoleInSubdir` 选择默认角色及其目录。`Site.Role` 只有 `Name` 与 `IsDefault`（[roles](https://gohugo.io/configuration/roles/)、[Site.Role](https://gohugo.io/methods/site/role/)） |
| 访问控制 | 没有。Hugo 预期认证在 Hugo 之外按目录完成（[PR #13679](https://github.com/gohugoio/hugo/pull/13679)） |
| 输出路径 | `/<角色>/<版本>/<语言>/`；默认值不占目录，除非设置了对应的 `…InSubdir` |
| 内容归属 | 挂载或页面的 `sites.matrix` 选择角色、版本和语言；0.161.0 起也可在文件名中写 `_role_<name>_`。不写 `sites` 的内容只属于默认角色 |
| 维度关系 | 彼此独立。挂载可以只给某个角色一种语言、一个版本，而默认角色有多种语言、多个版本 |
| 矩阵总是满的 | 每个组合都是一个站点。两个角色、三个版本、两种语言就是十二个站点；内容只有中文的角色，在其他每个格子里仍会得到首页、`404.html`、`sitemap.xml` 和分类页 |
| `cascade` 与根跳转 | 对 `languages: ['**', '! zh']` 直接设 `build: {render: never}` 会把 `(spec, 默认版本, en)` 的 `home` 一并禁掉，导致 `/spec/index.html` 不生成、访问 `/spec/` 直接 404；限定 `kind` 排除 `home` 可保留根跳转 |
| `Rotate "role"` | 只返回该页面在其他角色中语言和版本完全相同的已有对应页 |
| `sites.complements` | 只把页面借给另一个站点的列表。在借入方站点中 `GetPage` 返回 nil，`relref` 报 `REF_NOT_FOUND` |
| 配置菜单 | 作用于同一语言的所有角色；菜单条目上的 `sites` 键被忽略。front matter 中的菜单条目只属于页面自己的角色 |
| `static/` | 每次构建都发布到根目录：即使挂载的 `sites.matrix` 限定了角色，即使分段构建排除了该角色 |
| 全局资源 | `resources.Get` 与 `resources.FromString` 的目标路径相对于发布根目录（不含 `baseURL` 子路径）；以 `<role>/...` 开头即可发布到该角色目录之内 |
| 分段 | `--renderSegments` 只写出选中的站点，但 `hugo.Sites` 和 `Rotate` 仍会返回被排除的站点。只写 `excludes` 的分段什么都不渲染 |
| 环境 | 用 `--config a.yaml,b.yaml` 或 `config/<environment>/` 分层的配置可以加入一个角色及其挂载，另一种构建完全不知道这个角色。挂载列表是整体替换，不会合并 |
| Sitemap | 每个站点写自己的 sitemap；根 sitemap 索引只列出默认角色、默认版本 |
| 别名、404 | 发布在角色目录之内 |
| 模板 | `single._role_staff_.html` 只作用于该角色 |

### OINK 的现状 {#current-oink}

核心链接与站点索引表虽已包含 `.Site.Role.Name`，但用非对称的 `spec` 角色（纯中文、单版本）与多语言
多版本 `public` 角色联合实测，暴露出界面与隔离两方面的缺陷：

| 方面 | 观察结果 |
| --- | --- |
| 空站点 | `spec` 被当作原生多版本：版本菜单列出 `v4.1`、`v3.2` 首页和外部归档；语言菜单列出空的英文首页 |
| 搜索与脚本块 | 每个 `spec` 站点都把 `offline-search-index.spec.*.json` 发布在根目录（含五个空站点的索引）；`js/chunks/google-search-<lang>.js` 内联了随角色变化的 `absLangURL` |
| 缓存碰撞 | `backlinks-index.html`、`actions/root-order.html`、`shell/blog-index-pages.html`、`theme-color-pair.html` 与 `images-authored.html` 的 `partialCached` 缓存键缺少角色与版本维度，存在跨角色泄漏内部 URL 和标题的风险 |
| 链接 | `spec`（`zh`）链接公开 `/docs/install/` 报 `missing` 告警；英文公开页显式写 `/spec/design/storage/` 因 `spec` 无英文站点而失配 |
| 配置与 LLMS | 站点菜单、命令面板命令和 `params.versions` 归档都出现在 `spec` 中并告警；`index.llms.txt` 未过滤角色菜单 |
| 浏览历史 | `history.js` 按 `td-history:<basePath>` 全局混存访问记录，在公开站按 `H` 会列出访问过的 `/spec/` 内部标题与路径 |
| 界面 | 没有角色菜单、快捷键、命令面板动作，桌面与手机端都无法看出当前身处哪个空间 |

同时，双栏视图只配对同一版本的译文（`.Translations`），而 `V` 只是盲目循环版本菜单已有的选项。

## 目标与非目标 {#goals}

目标：

- 一个项目在一次构建中同时包含多版本、多语言的公开手册，和不分版本、单一语言的内部空间；
- 每个角色的语言、版本、默认版本、默认语言和入口均由其内容自动推导，无需声明构成；
- 读者在桌面与移动端都能看到当前所处空间，并通过菜单、命令面板和 `C` 切换角色；
- 非默认角色能跨版本与默认语言无告警地回退链接默认角色，显式跨角色链接自适应目标角色构成，从已列出角色显式链向未列出角色时按来源与目标 URL 的组合告警一次；
- OINK 为未列出角色生成或存储的一切都留在其前缀之内，公开构建也能通过环境完全略去该角色；
- 读者能在同一个双栏视图中并排对照同一角色下跨版本、跨语言的任意已发布对应页。

非目标：

- 认证、授权或加密；OINK 仍是静态主题；
- 按角色区分站点标题、标志、预设或参数文件；除[限定角色的配置](#scoped-configuration)与常规 `cascade` front matter 覆盖外，各角色共用站点配置；
- 跨角色搜索，以及把一个页面与另一角色的页面并排对照；
- 版本之间的文本差异、变更段落高亮或逐行锁定；
- Hugo 的 `sites.complements`：它只把页面借给列表，并会破坏链接；
- 改变 Hugo 把内容分配给角色的方式。

## 模型 {#model}

- **角色**：一个受众空间。
- **站点**：矩阵中的一个格子（`角色 × 版本 × 语言`）。
- **空站点**：非默认角色中，没有任何页面同时满足“来自该站点自己的内容文件（`.File != nil` 且 `.Site.Home == $site.Home`）”且“实际渲染页面输出（`content/renders-page.html`）”的站点。默认角色保持现有行为，使仅靠 Landing 数据生成首页的语言仍留在菜单中。

`content/role-index.html` 为每个至少含一个非空站点的角色推导六元组：

- **`sites`**：按 Hugo 顺序排列的非空站点列表，以及 `"<版本>|<语言>"` 查找表；
- **`versions` / `versioned`**：含非空站点的有序版本列表；多于一个版本时 `versioned` 为真；
- **`languages`**：含非空站点的有序语言列表；
- **`defaultVersion`**：若项目全局默认版本在 `versions` 中则取之，否则取 `versions[0]`；
- **`defaultLanguage`**：若项目全局默认语言在 `languages` 中则取之，否则取 `languages[0]`；
- **`entry` / `entryByLanguage`**：`entryByLanguage[lang]` 为 `(defaultVersion, lang)` 发布的 HTML 首页（若无则取该角色在该语言下第一个发布 HTML 首页的非空站点）；`entry` 为 `entryByLanguage[defaultLanguage]`（或该角色第一个发布 HTML 首页的非空站点）。

以英文为项目默认语言时，两个角色各自的入口如下。

| 角色 | 非空站点 | 多版本 | 默认版本 / 语言 | 入口 |
| --- | --- | --- | --- | --- |
| `public`（默认） | `v4.2`、`v4.1`、`v3.2` × `en`、`zh` | 是 | `v4.2` / `en` | `/`（`zh`：`/zh/`） |
| `spec` | `v4.2` × `zh` | 否 | `v4.2` / `zh` | `/spec/zh/` |

在 `roles` 中声明但没有任何非空站点的全空角色会告警一次，不作为任何切换目标，其首页跳转到默认角色的入口。

## 提议的行为 {#design}

### 配置 {#configuration}

```yaml
defaultContentRole: public
roles:
  public: {weight: 1}
  spec: {weight: 2}
params:
  ui:
    role_menu: Space            # 可选；默认使用本地化 ui_role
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
| `params.ui.role_menu` | 字符串，默认本地化的 `ui_role`（“Space”“空间”） | 空间菜单名称和命令面板中 `switch_role` 的标题。快捷键说明使用 `ui_shortcut_role`。 |
| `params.ui.roles.<role>.label` | 字符串，默认为角色名 | 角色在菜单和命令面板中的文字 |
| `params.ui.roles.<role>.icon` | Font Awesome 类名对，默认无 | 空间菜单中显示在角色名称旁的图标 |
| `params.ui.roles.<role>.listed` | 布尔值，默认 `true` | 其他角色是否列出该角色。该角色自己的页面始终列出已列出的角色，读者可以离开 |
| `params.ui.roles.<role>.index` | 布尔值，默认 `true` | 为 `false` 时，在该角色的 HTML 中写入 `noindex, nofollow`，并清空其 `sitemap.xml` |

某种语言可在自己的 `params.ui` 中覆盖 `label` 和 `role_menu`。未知角色、非字符串名称、无效图标或
非布尔开关都告警一次并回退默认值。角色可以没有配置条目。

### 空站点 {#empty-sites}

- 空站点从不作为语言、版本、角色菜单，命令面板，`X`、`C`，双栏视图，`hreflang` 备用链接或
  LLMS 同级列表的目标，也不计入角色的版本数与语言集。
- 空站点上 `shell/search-enabled.html` 返回 `false`，`search/index-resources.html` 不生成搜索索引，
  保证未写 `cascade` 时空站点残留的 `404.html` 或分类页既不发布空索引也不会因查找索引而崩溃。
- 在 `baseof.html` 与 `baseof.landing.html` 中，空站点的首页跳转（`content/role-home.html`）在
  `version-home.html` 之前执行，跳转到 `entryByLanguage[lang]`（否则 `entry`），带 canonical 链接
  与 `noindex, nofollow`。读者输入 `/spec/` 会到达 `/spec/zh/`。`version_home` 仅作用于多版本角色的
  非空非默认版本站点。
- 空站点中残留的其他页面带 `noindex, nofollow`，其 `sitemap.xml` 自动输出为空 `<urlset>`。

### 角色切换 {#role-switching}

`content/role-targets.html` 为每个页面返回按 Hugo 角色顺序排列的目标列表，供导航栏、移动端抽屉、
紧凑头栏、页脚行、命令面板和 `C` 共用。对当前角色以外的每个角色 $R$，按顺序取第一个发布 HTML 的目标：

1. `(R, 当前版本, 当前语言)` 中的同一页面（来自 `.Rotate "role"`）；
2. 在目标角色中查找相同逻辑路径或译文路径。先试当前语言、角色默认语言，再按 Hugo 顺序试其余语言。每种语言内依次试当前版本、角色默认版本与其余版本；
3. `(R, 当前版本, 当前语言)` 非空时的首页；
4. `R.entryByLanguage[当前语言]`；
5. `R.entry`。

来自第 3–5 步的条目带 `data-td-role-home`。`listed: false` 的角色只出现在它自己的页面上；全空角色从不出现。

- 桌面顶栏、移动抽屉与页脚中的控件依次为空间、语言、版本。顶栏与页脚使用圆规表示空间，菜单项显示各角色的图标与名称。悬停、键盘聚焦或轻触均可打开菜单。
- 手机顶栏保留非默认空间的圆规。其他维度可从抽屉或页脚访问。没有其他目标时，非默认空间显示静态图标，其无障碍名称包含当前空间。
- **命令面板与快捷键。** `switch_role` 是选择型动作，至少有一个其他目标角色时可用。`C` 循环移到下一个
  非当前目标。

### 跨角色链接 {#links}

`content/site-link.html` 与 `content/site-destination.html` 提供对称的回退与显式解析：

- **向默认角色回退。** 在非默认角色中，当前角色内未命中的站点根路径依次尝试默认角色 $D$ 的非空站点：
  语言与版本的候选顺序和角色切换器相同。
  命中返回状态 `role` 与 `data-td-link="role"`，不告警。默认角色从不回退到其他角色，两个非默认角色之间也不互相回退。
- **显式角色前缀。** 当站点根路径在当前角色中不匹配任何真实页面、路由或资源，且首段是某个角色名 $R$ 时，
  其余路径在 $R$ 中解析，可选版本段与语言段都具有约束力。省略的维度沿用角色切换器的候选顺序。默认角色发布在站点根路径时，也可以显式写出它的角色名。因此英文公开页中的
  `/spec/design/storage/` 会准确解析到 `/spec/zh/design/storage/`。跨角色命中同样返回状态 `role` 与
  `data-td-link="role"`。当前角色该路径上若有真实页面，始终以真实页面为准。
- **缓存安全的泄露告警。** 从已列出的角色显式链向 `listed: false` 的角色时，`site-destination.html`
  仅在返回数据中标记 `leakedRole`，由外层 `site-link.html` 在 `partialCached` 之外且 `not .quiet` 时按
  来源文件或配置键与所写目标 URL 的组合告警一次。

### 限定角色的配置 {#scoped-configuration}

各配置列表一律 **先按 `roles` 过滤，再解析目标 URL**：

| 条目 | `roles` 写在哪里 | 未写 `roles` 时的默认范围 |
| --- | --- | --- |
| 配置菜单条目（含子菜单） | `params: {roles: [public]}` | 所有角色 |
| `params.ui.command_palette.commands[]` | `roles: [public]` | 所有角色 |
| `params.ui.page_context_menu.links[]` | `roles: [public]` | 所有角色 |
| `params.versions[]` | `roles: [public]` | 项目定义 `> 1` 个原生版本时作用于多版本角色；只定义 `1` 个原生版本时作用于 `listed: true` 的角色 |

- 新增 `content/role-menus.html` 统一过滤 `.Site.Menus.main`（含子菜单树，子项全部被过滤时自动收起父下拉层），
  供 `navbar.html`、`navbar-group-items.html`、`shell/subnav.html`、`actions/quick-links.html`、
  `actions/root-order.html` 与 `index.llms.txt` 共用。`navbar-entry-link.html` 对 `state == "role"` 的回退项绝不高亮 `.active`。
- `actions/site-commands.html` 从未过滤的 `hugo.Sites` 读取默认语言的基础命令，确保单语言非默认角色中的
  局部翻译覆写仍能继承基础 `url`/`action`/`roles`。
- `content/version-targets.html` 在过滤后自动清除首尾悬空或连续重复的 `"---"` 分隔线；
  `content/archive-directories.html` 同步应用相同的角色过滤。
- 未知角色名告警一次并忽略。

### 输出、缓存与隔离边界 {#outputs}

- **搜索与静态脚本块。** 凡角色带有目录前缀（`$index.rolePrefix != ""`），`search/index-resources.html`
  将搜索索引与正文分片发布在剥离 `baseURL` 子路径后的站点目录下（如 `spec/zh/offline-search-index.spec.zh.json`）。
  `assets/js/search.js` 改为从 `.td-search` 的 `data-td-search-page` 属性读取搜索页地址，使
  `js/chunks/google-search.js` 成为不随角色、版本、语言变化的纯静态块。
- **Robots 与 Sitemap。** `index: false` 在 `head.html` 中输出 `noindex, nofollow`，并在主题自带的
  `layouts/sitemap.xml` 中直接输出空 `<urlset>`，无需手写额外的 sitemap `cascade`。
- **Agent 输出。** `index.llms.txt` 经 `role-menus.html` 过滤菜单，并跳过 `state` 为 `missing` 或 `role`
  的条目，使 `llms.txt`、`llms-full.txt`、Markdown 与 NAVJSON 严格留在各自角色之内。
- **模板缓存。** 全面修齐 `backlinks-index.html`、`actions/root-order.html`、`shell/blog-index-pages.html`、
  `theme-color-pair.html`、`images-authored.html`、`language-targets.html`、`compare/targets.html`、
  `actions/context.html` 与 `shell/history-dialog.html` 的 `partialCached` 缓存键，补全版本与角色维度。
- **浏览历史隔离。** 对带目录前缀且 `listed: false` 的角色，`shell/history-dialog.html` 将
  `data-td-history-scope` 设为 `<basePath>/<role>/`（如 `/spec/`），使内部访问只写入 `localStorage['td-history:/spec/']`，
  与公开空间分开存储。如果未列出的默认角色占用站点根目录，默认角色与公开角色各自使用带
  `#unlisted` 与 `#listed` 后缀的存储键，两者均按真实基础路径校验 URL。
- **作者文件。** `static/` 与全局 `assets` 由 Hugo 发布到根目录；受保护素材应放入该角色的页面包。

### 版本双栏视图 {#duo-versions}

阅读器保持一个对话框、一份运行时和同一个 `params.ui.compare` 开关，目标扩展为同一角色内该页面所有
已发布对应页的完整传递闭包：

- `compare/targets.html` 从当前页出发在同一角色内对 `.Rotate "version"` 与 `.AllTranslations` 求不动点
  传递闭包（覆盖 3 跳及以上路径），按 `(Version.Name, Language.Lang)` 去重。目标必须是同源已发布的
  Docs、Book 或 blog HTML 页面（不含分页第 2 页起、草稿、空站点、未启用 `compare` 的语言、当前页自身、
  版本首页回退与外部归档）。
- 每个目标除 `url`、`code`、`direction`、`label` 外，还携带 `version` 与 `latest`（是否为 `R.defaultVersion`），
  先按 Hugo 版本顺序、再按语言顺序排列。

打开与阅读器内按键：

| 触发 | 行为 |
| --- | --- |
| `B`、`compare_translations` | 同一版本的另一种语言：上次记住的语言，否则第一种可用语言 |
| `V`、`compare_versions` | 另一个版本的同一语言：上次记住的版本；否则读旧版时选 `R.defaultVersion`，读默认版时选紧随其后的版本；若该版本无当前语言则取其第一种可用语言 |
| 入口按钮 | 同版本有译文时同 `B`（`ui_shortcut_compare`，`aria-keyshortcuts="B"`），否则同 `V`（`ui_shortcut_compare_versions`，`aria-keyshortcuts="V"`） |
| 阅读器打开时的 `B` / `V` | 按 `Escape` 或当前对比轴对应的键关闭阅读器；当右栏仅在一个维度上与左栏不同且另一轴可用时，按另一轴的快捷键直接将右栏原位切换到该轴目标 |

当前版本有译文时 `B` 可用；另一版本有对应页时 `V` 可用。命令面板与快捷键帮助面板均按实际可用性展示或置灰。

栏标题、联动菜单与状态：

- 左栏标题显示 `中文 · v4.2`，自动省去在 `[当前页, ...目标]` 中恒定不变的维度。
- 右栏标题依次放置语言菜单和版本菜单。取值唯一的维度显示为普通文字。单语言
  多版本手册只显示版本菜单，单版本多语言站点与现有界面完全一致。
- 切换版本时，若新版本含右栏当前语言则保留，否则取左栏语言，再否则取新版本第一种语言。
- 窄于 900 CSS 像素时，可变菜单在切换行中渲染为紧凑图标触发器（`fa-language`、`fa-code-branch`），
  左右栏切换标签与栏标题一致。
- `localStorage['td-compare-reader']` 独立存储 `language`、`version` 与 `sync`（兼容读取旧版 `target`），
  切换语言不覆盖记住的版本，切换版本不覆盖记住的语言；`history.state.oinkCompareSession` 保存精确的
  `{version, code}` 与滚动书签用于刷新和历史恢复。

### 键位表 {#keyboard}

| 分组 | 现在 | 提议 |
| --- | --- | --- |
| 导航 | … `x` 语言、`r` 栏目、`v` 版本、`h` 历史、`g` 首页 | … `x` 语言、`c` 角色、`r` 栏目、`h` 历史、`g` 首页 |
| 操作 | `/` 和 `f` 搜索、`\` 和 `c` 命令、… | `/` 和 `f` 搜索、`\` 命令、… |
| 视图 | `b` 双栏视图、`z` 禅模式、… | `b` 双栏视图（译文）、`v` 双栏视图（版本）、`z` 禅模式、… |

帮助表从二十九行增至三十行（十、九、十一行）。`version` 行改为 `role` 行，`duo` 行后新增 `duo-version` 行。
`X`、`C`、`V` 相邻对应语言、角色与版本；被撤销的 `v`（循环版本）与 `c`（打开命令）记入契约撤销列表。

### 无障碍、本地化与打印 {#accessibility}

- 角色菜单复用版本菜单的按钮、弹出层、焦点、Escape、强制颜色模式和 RTL 规则。
- 阅读器中的版本与语言菜单是各自带标签的列表按钮，顺序为先语言后版本；单值维度为纯文本。
- 全部 32 个语言文件新增 `ui_role`、`ui_shortcut_role`、`ui_shortcut_compare_versions`、`ui_compare_version_select`。
- 打印、Markdown、LLMS 和 RSS 不渲染任何角色或对照控件。

## 发布内部角色 {#publishing}

角色不是访问控制，部署时二选一：

**发布并加前缀认证。** 构建全部角色，在服务器或 CDN 上保护 `/spec/`（如 nginx `location /spec/` 认证或
Cloudflare Access）。按 Hugo 原生路径发布时，为 `spec` 写出的页面、资源、别名、`404.html`、空 `sitemap.xml`、Markdown、
LLMS、NAVJSON、打印页与本地搜索索引全部位于 `/spec/` 下，浏览历史也隔离在 `td-history:/spec/`。

页面的 `url` 和别名可以覆盖发布路径。将构建产物与同一次 Hugo 日志交给 `bin/check-version-links.py --public DIR --build-log LOG`，任何 `[oink-role-path]` 诊断都应阻止发布。

**从公开构建中略去。** 将内部角色与完整挂载列表放入 `config/internal/hugo.yaml`：`hugo --environment internal`
构建全部角色，公开配置只声明公开角色。每次部署使用新目录。例如分别运行
`hugo --environment production --destination "$(mktemp -d)"` 与
`hugo --environment internal --destination "$(mktemp -d)"`，只部署选定的一棵文件树。
复用同一输出目录时，Hugo 可能保留上一次内部构建生成的文件。

## 完整示例 {#example}

在伴生站运行 `make spec`，即可在 `/spec/` 阅读唯一的中文工作稿，同时切换 v1.9、v1.7、v1.6 的中英文手册。配置见[中文工作空间样例](/docs/customize/roles/#working-language-preview)。

下面的配置以英文为项目默认语言，将未列出的中文空间发布到 `/spec/zh/`。

```yaml
defaultContentLanguage: en
defaultContentVersion: v4.2
defaultContentRole: public
languages: {en: {weight: 1}, zh: {weight: 2}}
versions: {v4.2: {weight: 1}, v4.1: {weight: 2}, v3.2: {weight: 3}}
roles: {public: {weight: 1}, spec: {weight: 2}}
module:
  mounts:
    - {source: content/latest, target: content, sites: {matrix: {roles: [public], languages: [en, zh], versions: [v4.2]}}}
    - {source: content/archive, target: content, sites: {matrix: {roles: [public], languages: [en, zh], versions: ['v3.*', v4.1]}}}
    - {source: spec, target: content, sites: {matrix: {roles: [spec], languages: [zh], versions: [v4.2]}}}
cascade:
  - target: {kind: '{page,section,taxonomy,term}', sites: {matrix: {roles: [spec], languages: ['**', '! zh'], versions: [v4.2]}}}
    build: {render: never, list: never}
  - target: {sites: {matrix: {roles: [spec], versions: ['**', '! v4.2']}}}
    build: {render: never, list: never}
params:
  offline_search: true
  ui:
    compare: true
    roles:
      spec: {label: 内部规格, icon: fa-solid fa-lock, listed: false, index: false}
```

第一条 `cascade` 保留了 `(spec, v4.2, en)` 的首页与 404 页，同时清除多余的空分类与列表，因此访问
`/spec/` 会自动跳转到 `/spec/zh/`，且不会生成 `v4.1`、`v3.2` 子目录。`index: false` 自动写入
`noindex, nofollow` 并清空 `spec` 的 sitemap。从 `spec` 链向 `/docs/install/`（不论中文版还是仅英文版）
均无告警解析；公开产物中不含任何 `/spec/` 引用。

## 兼容性与迁移 {#compatibility}

- **按键。** `V` 改为打开版本双栏视图，`C` 改为循环切换角色（`\` 保留打开命令面板）。
- **双栏视图。** 启用 `params.ui.compare: true` 且拥有原生多版本的站点自动获得版本对照；单版本站点界面不变。
- **已有角色站点。** 定义了多个已列出角色的站点获得空间切换菜单；带前缀角色的搜索索引移入角色目录之下。
- **独立打包脚本的站点。** 单独引用 `keyboard-nav.js` 的自定义外壳（如 `pgsty.com`）需更新其静态帮助文案中的 `C` 键说明。
- **内容。** 内容与 front matter 无需迁移。

## 实施计划 {#implementation}

1. **第 1 阶段：站点与角色模型。** `content/site-index.html`、`content/role-index.html`、
   `content/role-config.html`、`content/role-home.html`；在 `site-peers.html`、`version-identity.html`、
   `version-banner.html`、`language-targets.html`、`version-targets.html`、`archive-directories.html`、
   `seo-alternates.html`、`shell/search-enabled.html`、`search/index-resources.html`、`baseof.html`、
   `baseof.landing.html`、`head.html` 与 `layouts/sitemap.xml` 中落地空站点与 `index: false` 联动；
   修齐 9 处 `partialCached` 角色/版本缓存键。
2. **第 2 阶段：版本双栏视图。** `compare/targets.html` 传递闭包与去重；`compare/scripts.html` 与
   `compare/entry.html` 动态快捷键元数据；`compare_versions` 动作；纯函数模块 `assets/js/compare-targets.js`
   及单测；`assets/js/document-compare.js` 与 `assets/js/compare-entry.js` 双联动菜单、独立偏好与原位切轴；
   `assets/css/td/document-compare.css` 样式；`V` 键与 `duo-version` 帮助行；32 语言词条。
3. **第 3 阶段：角色切换与空间标识。** `content/role-targets.html`、`navbar-role-selector.html`、
   `navbar.html`（桌面及修正手机抽屉顺序）、`shell/sidebar-panel.html`、`shell/subnav.html`、
   `shell/footer-line.html`；`assets/css/td/site-navbar.css` 手机圆规按钮与零目标静态图标；
   `switch_role` 动作；`C` 键与 `role` 帮助行；`bin/check-params.py` 与 schema 生成。
4. **第 4 阶段：跨角色链接与限定配置。** `content/site-destination.html` 与 `content/site-link.html`
   的稀疏矩阵默认角色回退、自适应显式角色解析与缓存安全泄露告警；`content/role-menus.html` 收口全部六处
   `.Site.Menus.main` 消费点及 `navbar-entry-link.html` 激活态守卫；`actions/site-commands.html`、
   `actions/title-menu.html` 与 `content/version-targets.html` 的先过滤后解析；schema 更新。
5. **第 5 阶段：输出隔离、契约与指南。** `search/index-resources.html` 剥离 `basePath` 发布到角色目录；
   `assets/js/search.js` 静态化；`shell/history-dialog.html` 未列出角色历史隔离；`index.llms.txt` 排除跨角色项；
   `bin/check-runtime-isolation.py` 与 `bin/check-version-links.py` 零泄漏与 chunk 一致性检查；更新双语契约与指南。

## 验证 {#verification}

| 检查器 | 覆盖内容 |
| --- | --- |
| `bin/check-version-links.py` | 非对称空间夹具（`public` 中英 × 三版本 + `spec` 中文 × 单版本，含/不含 `cascade`，含子路径 `baseURL`）：空站点排除、带 `cascade` 时 `/spec/` → `/spec/zh/` 跳转、五级角色切换目标、稀疏矩阵回退（含仅英文页兜底）、自适应显式 `/spec/...` 链接与单次泄露告警、限定角色配置、搜索索引位于 `/spec/zh/`、`noindex` 与空 `sitemap.xml`、`llms.txt` 隔离、浏览历史作用域、公开产物零 `/spec/` 痕迹 |
| `bin/check-compare.py` | 版本与角色夹具，以及六个版本和六种语言交错的十跳链：精确传递闭包目标集、`compare_versions`、动态入口快捷键 |
| `bin/check-runtime-isolation.py` | 静态 `google-search.js`、空站点 `search-enabled` 门控、跨角色 chunk 字节一致 |
| `bin/check-keyboard.py`、`bin/check-shell.py` | 三十行帮助表、新的 `c`/`v`/`b` 绑定、桌面/抽屉/底栏统一的“角色 → 语言 → 版本”顺序 |
| `bin/check-actions.py`、`bin/check-palette.py` | `switch_role`、`compare_versions`、命令白名单与单语言角色的多语言命令继承 |
| `bin/check-params.py`、`bin/generate-config-schema.py --check` | `params.ui.roles`、`params.ui.role_menu` 及各 `roles` 过滤键的有效形态、告警、回退、反例与 schema 一致性 |
| `bin/check-search.py`、`bin/check-backlinks.py` | 各角色索引位置、空站点零索引、反向链接缓存按角色隔离 |
| `bin/check-i18n.py`、`bin/check-goldens.py`、`tests/js/` | 32 语言词条一致性、受控 golden 更新、`keyboard-nav`、`action-registry`、`compare-targets` 与 `document-compare` 单测 |
| 站点回归测试 | `make -C ../oink.pgsty.com check` 与 `browser` 测试组 |

## 验收标准 {#acceptance}

1. 英文默认示例零告警构建，无论是否写 `cascade`，访问 `/spec/` 均跳转到 `/spec/zh/`，空站点从菜单、`hreflang`、`llms.txt` 与搜索索引中排除。伴生站中文默认样例在 `/spec/` 直接显示中文，旧 `/spec/zh/` 书签跳转到对应工作稿。
2. 在 `spec` 中，版本菜单、版本横幅与 `V` 均不出现；语言菜单、`hreflang`、`X` 与 `B` 无目标；桌面与手机端顶栏均显示空间圆规图标。
3. 从 `spec`（`zh`）链向公开中文页和仅英文页均以 `data-td-link="role"` 无告警解析；从英文或中文公开页显式写 `/spec/...` 均能解析到 `spec` 中文页并按来源与目标 URL 的组合告警一次；当 `spec` 未列出且无显式链接时，公开 HTML、`llms.txt`、`sitemap.xml`、JS 块与 `td-history:/` 中没有任何 `/spec/` 引用。
4. OINK 为 `spec` 生成的所有文件均位于 `/spec/` 之下，HTML 带 `noindex, nofollow`，`/spec/zh/sitemap.xml` 为空 `<urlset>`。
5. 默认环境 `hugo` 不产生任何 `spec` 文件或引用。
6. 在双栏视图中，`B` 打开同版本译文，`V` 打开异版本对应页，阅读器内按另一轴快捷键直接原位切轴，十跳链的末页可达，单轴站点只显示一个菜单。
7. `C` 在已列出角色间循环，并能从 `spec` 跨语言/版本返回对应公开页或首页；仅单角色且处于默认空间时 `role` 行置灰。
8. 相关主题检查器、JS 单元测试和文档站检查全部通过。

## 待定决策 {#open-decisions}

已无待定项。2026-12-03 的九项初始决策与 2026-12-04 的 v2 评审修订均已确定。

## 决策日志 {#decision-log}

- **2026-12-03（负责人）**：询问 Hugo 角色能否在一个项目中同时承载英文默认、多语言多版本的公开手册与纯中文、不分版本的内部 `spec`（前缀认证或公开构建略去）。选定 `C` 循环切换角色（`\` 打开命令）、`V` 在共用双栏阅读器中打开另一个版本。
- **2026-12-03**：完成初版草案并由负责人确定九项决策（名称用“Space / 空间”、`listed` 默认 `true`、共用 `params.ui.compare`、`V` 异语言兜底、空站点首页跳转、首段显式角色链接与泄露告警、默认角色空站点兼容）。
- **2026-12-04（负责人）**：评审边界漏洞并批准按 v2 统一方案落地实施：引入角色自治的 `defaultVersion` 与 `defaultLanguage`；五级角色切换与四步默认角色链接回退及自适应显式角色解析；按 `kind` 限定的 `cascade` 保留 `/spec/` 根跳转且 `index: false` 自动清空 `layouts/sitemap.xml`；全量补齐 `partialCached` 角色/版本键、静态化 `google-search.js`、隔离 `llms.txt` 与未列出角色 `td-history:/<role>/` 历史作用域；单原生版本项目的 `params.versions` 默认仅作用于 `listed: true` 角色；双栏视图采用传递闭包发现目标、双轴独立偏好存储与阅读器内 `B` ↔ `V` 原位切轴。
