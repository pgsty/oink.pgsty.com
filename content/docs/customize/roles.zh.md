---
title: 受众空间（角色）
linkTitle: 受众空间
description: 利用 Hugo 原生角色在同一个项目中构建公开文档、企业版手册与内部规范空间，支持按空间过滤导航并将产物严格限制在角色前缀内。
weight: 105
search_keywords:
  - 角色
  - 受众空间
  - roles
  - spaces
  - role_menu
  - 内部文档
  - spec
  - 跨空间链接
  - sites matrix
---

Hugo 的 `roles` 在 `languages` 与 `versions` 之外提供了第三个站点维度。在 OINK 中，每个角色都是一个 **受众空间（Space）**——例如在同一仓库内同时构建面向公众的产品文档与挂载在 `/spec/` 下的内部研发规范，或挂载在 `/enterprise/` 下的企业版手册。

> [!IMPORTANT] 访问控制由网关或 CDN 负责
> Hugo 生成静态文件。`listed: false` 在公开空间菜单中隐藏该角色。搜索索引按角色隔离。`index: false` 清空该角色的站点地图，并要求爬虫跳过其页面。`/<role>/*` 的身份认证由反向代理或 CDN 执行。

## 三维站点矩阵与适用场景 {#when-to-use}

Hugo 按固定顺序拼接三个站点维度的路径前缀：`/<role>/<version>/<lang>/…`。每个维度的默认值默认省略前缀，除非显式启用 `defaultContentRoleInSubdir: true`、`defaultContentVersionInSubdir: true` 或 `defaultContentLanguageInSubdir: true`。

当不同受众共用同一套主题配置、组件或交叉引用时，适合在同一项目中使用 **受众空间（`roles`）**——例如公开文档与 `/enterprise/` 企业版手册，或在反向代理后托管的 `/spec/` 内部规范工作副本。如果不同受众有完全独立的发布节奏、作者权限边界不互通，或需要不依赖网关规则的构建级物理隔离，则应拆成 **独立的 Hugo 站点**。

## 在同一项目中组合不对称空间 {#setup}

公开文档可以同时维护中英文的 `v4.2` 与 `v4.1`，内部 `spec` 空间只在 `v4.2` 下用中文编写。默认角色保留配置的站点，包括用 Landing 数据生成的首页。其他角色根据已发布的内容确定可用语言和版本、各自的默认值及入口页。

```yaml {title="hugo.yml"}
defaultContentLanguage: en
defaultContentVersion: v4.2
defaultContentRole: public

languages:
  en: { label: English, weight: 1 }
  zh: { label: 中文, weight: 2 }

versions:
  v4.2: { weight: 1 }
  v4.1: { weight: 2 }

roles:
  public: { weight: 1 }
  spec: { weight: 2 }

module:
  imports:
    - path: github.com/pgsty/oink
  mounts:
    - source: manual/v4.2
      target: content
      sites: { matrix: { roles: [public], versions: [v4.2] } }
    - source: manual/v4.1
      target: content
      sites: { matrix: { roles: [public], versions: [v4.1] } }
    - source: spec
      target: content
      sites: { matrix: { roles: [spec], versions: [v4.2], languages: [zh] } }

# 可选：跳过生成 spec 中未使用的空矩阵站点页面
cascade:
  - build: { list: never, render: never }
    target:
      kind: '{page,section,taxonomy,term}'
      sites: { matrix: { roles: [spec], versions: [v4.2], languages: ['**', '! zh'] } }
  - build: { list: never, render: never }
    target:
      sites: { matrix: { roles: [spec], versions: ['**', '! v4.2'] } }

params:
  offline_search: true
  ui:
    role_menu: 空间
    roles:
      public:
        label: 公开文档
        icon: fa-solid fa-book
      spec:
        label: 内部规范
        icon: fa-solid fa-lock
        listed: false
        index: false
```

在 `/spec/zh/` 页面上：

- 由于 `spec` 只有一种语言和一个版本，不会显示多余的语言切换器、版本切换器或旧版归档横幅。
- 访问裸路径 `/spec/` 会自动跳转到 `/spec/zh/`。
- 公开页面不会渲染空间切换器（只有一个 `listed: true` 的空间），而 `/spec/zh/` 会在顶栏显示圆规图标，悬停可展开空间菜单，支持随时切回「公开文档」（也可按 `C` 或通过命令面板执行 `switch_role`）。

## 空间元数据（`params.ui.roles`） {#metadata}

在 `params.ui.roles.<role>`（或分语言的 `languages.<lang>.params.ui.roles.<role>`）下配置空间展示与索引策略：

| 键 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | string | 角色名 | 空间菜单中的名称，圆规图标的无障碍标签也会读出当前空间名 |
| `icon` | string | `""` | 可选的 Font Awesome 图标类名对，如 `fa-solid fa-lock` |
| `listed` | boolean | `true` | 是否在公开空间切换菜单与 `switch_role` 选项中列出该空间 |
| `index` | boolean | `true` | 设为 `false` 时自动输出 `<meta name="robots" content="noindex, nofollow">` 并清空该空间的 `sitemap.xml` |
{.fields meta="type default"}

`params.ui.role_menu` 可覆盖默认的「空间」菜单标题。空间本身与路径前缀由 Hugo 顶层键 `roles`、`defaultContentRole` 和 `defaultContentRoleInSubdir` 定义。读者可以通过顶栏圆规菜单、页脚底栏（位于语言与版本之前的首位图标）、命令面板（`switch_role`）或快捷键 {{< kbd "C" >}} 切换空间。

## 按空间过滤菜单、命令、链接与版本列表 {#scoping}

全局共享配置项支持可选的 `roles` 白名单，且在解析 URL 之前先行过滤：

- **主导航菜单（`menus.main`）**：在一级或子菜单项上设置 `params.roles: [spec]`。
- **命令面板（`params.ui.command_palette.commands`）**：设置 `roles: [spec]` 仅在内部空间暴露快捷命令。
- **页面标题菜单链接（`params.ui.page_context_menu.links`）**：设置 `roles: [public]` 或 `roles: [spec]`。
- **外部归档版本（`params.versions`）**：未声明 `roles` 的条目在原生多版本构建中默认仅对多版本空间显示（单版本构建中默认对 `listed: true` 空间显示）；显式指定 `roles` 可按需覆盖，过滤后孤立的 `"---"` 分隔线会自动清理。

## 跨空间链接与防泄露告警 {#links}

- **默认空间回退**：在 `spec` 等非默认空间中书写 `[安装指南](/docs/install/)` 这类站点根路径时，若当前空间无此页，会自动回退到默认空间（`public`），优先保持当前版本和语言，缺失时再依次回退到默认空间的默认版本和默认语言。
- **显式空间路径**：书写 `[RFC 001](/spec/rfc/001/)` 会在 `spec` 空间内按其自身的版本与语言集合解析。
- **未公开空间泄露检查**：一旦 `listed: true` 的公开空间在正文或未加 `roles` 限制的菜单/命令/链接中指向了 `listed: false` 的未公开空间，构建会发出告警并指明源文件或配置项，防止内部路径意外暴露。

## 产物与浏览历史隔离 {#confinement}

带前缀角色的本地搜索索引（`offline-search-index.*.json`）、`llms.txt`、`navigation.json` 与 `sitemap.xml` 均输出在该角色的 `/<role>/` 目录。部署前还需核查作者指定的 URL 和别名。未列出的空间按角色目录保存浏览历史，例如 `td-history:/manual/spec/`。如果未列出的默认空间占用站点根目录，它与公开空间各自启用独立的新历史。需要用网关的目录规则保护默认空间时，请设置 `defaultContentRoleInSubdir: true`。

## 构建环境与 Design 实例 {#build-environments}

每次部署使用新目录。例如分别运行
`hugo --environment production --destination "$(mktemp -d)"` 与
`hugo --environment internal --destination "$(mktemp -d)"`，只部署选定的一棵文件树。
复用同一输出目录时，Hugo 可能保留上一次内部构建生成的文件。

Hugo 允许作者覆盖发布路径。带前缀的角色应使用 `guides/install/` 这样的相对 `url`。
部署混合站点前，对同一次构建的输出目录与日志运行：

```sh
output_dir=$(mktemp -d)
build_log=$(mktemp)
hugo --environment internal --destination "$output_dir" >"$build_log" 2>&1 &&
  python3 ../oink/bin/check-version-links.py --public "$output_dir" --build-log "$build_log"
```

`[oink-role-path]` 诊断会给出源文件与越界的输出或别名。修正后在干净目录重新构建。
网关的目录规则只能覆盖实际落在该前缀下的文件。站点自有的静态文件与自定义模板也应把受保护内容写入该目录。

### 中文工作空间样例 {#working-language-preview}

在伴生站运行 `make spec`，打开 `/spec/` 阅读中文设计稿，或直接打开 `/spec/architecture/`。样例设置了 `defaultContentLanguage: zh` 与 `defaultContentVersion: v1.9`。Hugo 省略两个默认前缀，因此普通 Docs 的中文在 `/docs/`，英文在 `/en/docs/`。

自建站点时，声明角色，再将下面的挂载加入 `module.mounts`。普通 Markdown 文件继承项目默认语言与版本。作者只需写一份 `spec/architecture.md`，页面地址就是 `/spec/architecture/`。

```yaml
- source: spec
  target: content
  sites: {matrix: {roles: [spec]}}
```

角色名换成 `rfc` 或 `adr`，规则相同。只发布一个槽位时，读者只看到空间选择器。地址里的前缀由项目默认值决定。若项目默认英文，中文工作稿就位于 `/<role>/zh/`。即使挂载指定中文，`.en.md` 等文件后缀也能选中另一语言。混放源稿时，可用文件过滤选出工作稿，或用 `cascade` 关闭其他槽位。

伴生站选取 `content/docs/design/` 中的 `*.zh.md`，并关闭其他槽位。SPEC 的圆规菜单通往普通文档，搜索与打印只包含工作稿。旧 `/spec/zh/` 与 Design 书签逐页转入新地址，保留查询参数与锚点。旧 Markdown 地址给出当前原文链接，旧打印页和 RSS 订阅也保留。未启用的英文和历史 SPEC 页面返回 404。

普通文档提供当前的 v1.9 手册和归档的 v1.8 手册，各有中英文，即站点在 `hugo.yml` 中声明的两个版本。打开 `/docs/start/from-scratch/`，用版本菜单阅读各版本的安装指南，按 **V** 并排对照。运行 `make spec-check` 与 `make spec-browser` 验证这个组合。

## 相关 {#related}

- [多版本](/zh/docs/customize/versions/) — 原生多版本手册与 `version_shared`
- [多语言](/zh/docs/customize/i18n/) — 多语言站点与双列视图（{{< kbd "B" >}} / {{< kbd "V" >}}）
- [导航与菜单](/zh/docs/customize/navigation/) — 顶栏与页脚控件、菜单上的 `params.roles`
- [命令面板](/zh/docs/customize/panel/) — `switch_role` 与按 `roles` 过滤的自定义命令
- [键盘导航](/zh/docs/customize/keyboard/) — {{< kbd "C" >}} 切换空间与 {{< kbd "V" >}} 版本对照
- [配置总览](/zh/docs/customize/config/#languages-versions) — `roles`、`versions` 与 `params.ui.roles` 的完整定义
