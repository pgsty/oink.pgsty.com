---
title: 多版本
linkTitle: 多版本
description: 为产品的多个版本并列发布文档，配上版本切换菜单，并用横幅把不再维护的版本标为归档。
weight: 100
search_keywords: [多版本, 版本管理, versions, version-menu, version-menu-pagelinks, archived-version, url-latest-version, 归档, 版本菜单, 子路径部署]
aliases:
  - /docs/configure/versioning/
---

当读者同时在用产品的不同版本，而这些版本在读者要动手的地方确有差异，比如命令、配置键、默认值，文档就需要分版本。如果大多数读者都能升级到最新版，或者旧版本之间只差一些已修复的缺陷，那就只维护一个站点，在正文里注明例外即可：单个站点更容易维护，也更容易搜索。

OINK 既可以通过版本菜单连接独立构建的站点，也可以（自 v1.9.0 起）在一次 Hugo 构建中原生发布多个版本。如果几个版本共用大部分文档，而且读者需要在同一页切换版本，可以采用原生多版本构建。

## 一次构建发布多个版本 {#native-versions}

`versions` 下的键同时决定菜单里的版本名和历史手册的网址前缀。一份手册覆盖整个次版本时，可以用 `v4.1` 命名。安装命令仍可指定 `v4.1.2` 这样的精确标签。下载项省略 `version` 和 `tag` 时，版本名 `v4.1` 会让 `${version}` 和 `${tag}` 都取值 `v4.1`。资产名为 `manual-v4.1.zip` 时，模板写作 `manual-${tag}.zip`。

下面的配置发布两版手册。把共用的中英文页面放进 `manual/v4/docs/`，例如 `install.md` 和 `install.zh.md`。v4.2 新增或修改的文件按相同路径放进 `manual/v4.2/`。同一路径优先使用先挂载的文件。博客留在 `content/blog/`，只由默认版本发布，并在 `content/blog/_index.md` 中声明 `version_shared: true`，标明该栏目供各版手册共享引用。

```yaml {title="hugo.yml"}
defaultContentLanguage: en
defaultContentVersion: v4.2
languages:
  en: {weight: 1}
  zh: {weight: 2}
versions:
  v4.2: {weight: 1}
  v4.1: {weight: 2}
module:
  imports:
    - path: github.com/pgsty/oink
  mounts:
    - {source: manual/v4.2, target: content, sites: {matrix: {versions: [v4.2]}}}
    - {source: manual/v4, target: content, sites: {matrix: {versions: ['v4.*']}}}
    - {source: content, target: content, sites: {matrix: {versions: [v4.2]}}}
params:
  version_home: /docs
  links: {missing: warn}
  ui:
    version_link: true
cascade:
  - target: {sites: {matrix: {versions: [v4.1]}}}
    params: {version_status: archived}
```

### 链接解析、共享栏目与版本链接 {#native-links}

中英文都写 `[安装](/docs/install/)`。读者在旧版中文手册里打开它，会到 `/v4.1/zh/docs/install/`。写 `/en/docs/install/` 可切到同版本英文页，写 `/v4.2/docs/install/` 可切到 v4.2 的同语言页面。版本和语言前缀可以同时指定，顺序不限。每种语言使用独立域名时，切换语言会转到对应域名。

由于 `content/blog/_index.md` 声明了 `version_shared: true`，旧版手册里的 `/blog/` 会打开默认版本的同语言博客；未标共享的 v4.2 新章节若在 v4.1 缺失，则会按缺页策略诊断，不会静默跳去新版命令。显式指定版本后，主题只查指定版本。找不到页面时，构建默认告警，写明链接所在的内容文件，并保留原地址。将 `params.links.missing` 设为 `error` 可以让构建失败，设为 `ignore` 可以静默输出。

开启 `params.ui.version_link: true` 后，多版本手册页的操作菜单和命令面板会增加「复制此版本链接」（如 `/v4.2/docs/install/`），`version_shared` 共享栏目自动省略该项。保留 `defaultContentVersionInSubdir: false` 时，应为当期手册路径配置临时 `302` 跳转（限定在 `/v4.2/docs/* -> /docs/:splat 302` 等承诺归档的手册路径，不要使用全站 `/*`，已冻结补丁号 `/v4.1.0/* -> /v4.1/:splat` 则用 `301`），使工单里粘贴的版本链接在当期跳至 `/docs/*`，切出 `v4.3` 默认版并撤下旧规则后仍直达 `/v4.2/docs/*` 原文。

指向别名的链接保持别名地址并留在读者所在的版本，由该版本的重定向带往目标页。设置 `disableAliases: true` 时，需要在部署端配置重定向。`../install/` 这类相对 URL、`/_print/book/` 这类打印地址和 `/docs/install/index.md` 这类 Markdown 输出同样留在该版本。引用源页面时可以使用相对的 `.md` 路径。引用 `static/` 中的 Markdown 下载文件时，从站点根路径写起，例如 `/downloads/guide.md`。下方的发布产物检查会确认这个文件已经落盘。仅由 `static/` 提供的目录仍会报告缺页。Markdown 导出使用相同的目标地址，并保留本页片段和代码示例。

### 切换菜单、双列视图、搜索与 SEO {#native-reader}

顶栏、页脚和命令面板都能切到另一版本的对应页；目标版本没有这一页时，读者会落到该版本首页。开启 `params.ui.compare: true` 后，按 {{< kbd "V" >}} 可在双列视图中与同一页面的另一原生版本并排对照（附带联动的版本与语言菜单；按 {{< kbd "B" >}} 可对照译文）。每个版本独立构建本地搜索索引、反向链接、RSS 订阅源和 `llms.txt` 导出。

设置 `version_home: /docs` 后，打开旧版首页会跳到该版本、该语言的文档根页；省略它即可保留落地页。旧版页面默认将 `<link rel="canonical">` 归并至默认版本的同源对应页（若新版已删除该页，则自动回退到其间保留该页的最新版本或本页自身，并在向前归并时自动退出旧版 `sitemap.xml` 与 `hreflang` 列表）。需要给历史版本显示顶部版本通知带时，通过 `params.ui.version_banner`（如 `archived` 或 `all`）显式开启，并配合 `version_status: archived` 标出归档版本或栏目；若希望搜索引擎彻底不再收录某个退役版本，可在同一条 `cascade` 中一并加上 `noindex: true`。

### 混用原生版本与外部归档 {#native-hybrid}

独立部署的旧站可以追加在 `params.versions` 中。归档地址若为 `/manual/classic/`，写 `/manual/classic/install/` 就会打开归档，即使当前手册里有同路径的安装页。要打开同目录里的本地源页面，可以写相对的 `.md` 路径。写完整网址（如 `https://docs.example.org/status/`）则直接打开指定地址。`version_menu_pagelinks` 控制归档的菜单条目。项目同时定义了[受众空间（角色）](/zh/docs/customize/roles/)时，`params.versions` 条目支持用 `roles` 按空间过滤。若要关闭旧版分类页，可增加一条级联规则，目标写成 `target: {kind: '{taxonomy,term}', sites: {matrix: {versions: ['v3.*']}}}`，并设 `build: {render: never, list: never}`。

### 原生多版本关键配置 {#native-keys}

| 键 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `versions` | map | — | Hugo 顶层原生版本映射（`v4.2: {weight: 1}`）；键名同时作为菜单标签与 URL 前缀 |
| `defaultContentVersion` | string | — | Hugo 顶层键，指定当前默认版本（默认不带路径前缀） |
| `defaultContentVersionInSubdir` | boolean | `false` | Hugo 顶层键；设为 `true` 时默认版本同样挂在 `/<version>/` 下 |
| `params.version_home` | 逻辑路径 | `""` | 将原生历史版本的首页跳转到同版本、同语言的指定路径（如 `/docs`） |
| `params.links.missing` | `warn` \| `error` \| `ignore` | `warn` | 站内逻辑链接在当前版本缺失时的构建诊断策略 |
| `params.ui.version_banner` | `false` \| `archived` \| `all` \| `true` | `false` | 控制顶栏上方的版本通知带（`archived` 仅在 `version_status: archived` 页面显示；`all` / `true` 同时涵盖非默认版本；单页可用 `version_banner` 覆盖） |
| `params.ui.version_link` | boolean | `false` | 在未标 `version_shared: true` 的版本化页面上添加「复制此版本链接」（`copy_version_link`） |
| `params.ui.compare` | boolean | `false` | 启用跨语言（{{< kbd "B" >}}）与跨原生版本（{{< kbd "V" >}}）的并排双列视图 |
| `version_shared` | boolean（front matter） | `false` | 将默认版本中的非版本化栏目或页面声明为跨版本共享 |
| `version_status` | `archived`（front matter） | 未设置 | 将原生版本或栏目声明为归档快照（通常通过 `cascade` 施加），在 `params.ui.version_banner` 为 `archived` 或 `all` 时显示归档通知带 |
| `noindex` | boolean（front matter） | `false` | 输出 `noindex, follow` 并将页面移出 `sitemap.xml` 与 `hreflang`；全站默认键为 `params.ui.noindex` |
{.fields meta="type default"}

## 在菜单中加入独立构建的版本 {#version-menu}

在 `params.versions` 里列出独立部署的各个版本。列表不为空时，顶栏出现一个分支图标，点开就是版本菜单；页脚最底层栏还有一个只显示图标、向上展开的菜单，内容相同。

```yaml {title="hugo.yml"}
params:
  # 当前站点是哪个版本
  version: v2.1
  # 菜单的无障碍名称与悬停提示（默认 Version）
  version_menu: v2.1
  versions:
    - version: v2.1
      url: https://docs.example.com
    - version: v2.0
      url: https://v2-0.docs.example.com
    - version: v1.9
      url: https://v1-9.docs.example.com
```

菜单项显示 `version` 的值，写了 `name` 就显示 `name`。某个条目的 `version` 等于 `params.version`，或者它的 `url` 等于站点的 `baseURL`（结尾斜杠不计），就标记为当前版本。

没写 `url` 的条目显示为不可点击的灰项，可以用作分组标题；`name: '---'` 画一条分隔线（分隔线上写 `url` 会告警）。`name` 支持行内 Markdown：

```yaml {title="hugo.yml"}
params:
  versions:
    - name: '**当前版本**'
    - version: v2.1
      url: https://docs.example.com
    - name: '---'
    - name: '**历史版本**'
    - version: v1.9
      url: https://v1-9.docs.example.com
```

同一份列表也是[命令面板](/zh/docs/customize/panel/)里「切换版本」的数据来源，菜单与面板始终一致。

## 逐页跳转的取舍 {#pagelinks}

外部归档菜单项默认打开目标版本的首页。`version_menu_pagelinks: true` 则把当前页面的路径拼到目标 URL 后面，读者切换版本时停在同一篇文档上。代价是可能遇到 404：文档结构在版本之间会变化，v2.1 新增的页面在 v1.9 里并不存在。本站关闭了这个选项。

大多数版本结构相同、只有个别版本不同时，可以打开这个选项，再让那个条目单独退出：

```yaml {title="hugo.yml"}
params:
  version_menu_pagelinks: true
  versions:
    - version: v2.1
      url: https://docs.example.com
    - version: v1.9
      url: https://v1-9.docs.example.com
      pagelinks: false # 这一版结构已大改，只跳首页
```

`pagelinks: false` 是唯一的单条目设置；全站选项关闭时，单个条目无法单独开启逐页跳转。判断依据是文档结构是否稳定，而不是版本号相差多远：从版本首页多点一次，对读者来说比 404 好得多。

## 版本与归档通知带 {#archived-banner}

`params.ui.version_banner` 属于未发布版本。v1.9.0 自动显示原生版本提示，独立构建的归档站可用布尔值 `params.archived_version: true`。

版本通知带 **默认关闭**（`params.ui.version_banner: false`），主题不会在未经配置的情况下擅自向页面插入警示横幅。在原生多版本站点中，通过 `params.ui.version_banner` 显式开启：

```yaml {title="hugo.yml"}
params:
  ui:
    version_banner: archived # false（默认） | archived | all
```

- `false`（默认）—— 不显示版本通知带。
- `archived` —— 仅在带有 `version_status: archived`（通常通过 `cascade` 施加于历史版本）的页面顶栏上方显示细长归档通知带。
- `all`（或 `true`）—— 归档页面与未归档的非默认原生版本均显示版本通知带。

任意页面或 `cascade` 可用 `version_banner: false | archived | all | true` 覆盖站点设置。如果希望自定义文案而非内置归档提示，保持 `version_banner: false`，改用[顶部公告条](/zh/docs/customize/navigation/#announcement)即可。

独立构建的历史版本停止维护后，仍可通过 `params.archived_version: true` 在顶栏上方显示归档通知带（单页可通过 `version_banner: false` 关闭）：

```yaml {title="hugo.yml"}
params:
  archived_version: true
  version: v1.9
  url_latest_version: https://docs.example.com
```

`archived_version: true` 时，该独立站点的每个页面顶部都会出现一条归档通知带，说明 v1.9 是一份归档快照，并给出指向 `url_latest_version` 的链接；独立构建的归档站若不希望继续被搜索引擎收录，可一并加上 `params.ui.noindex: true`（输出 `noindex, follow` 并清空 `sitemap.xml`）。文案随站点语言显示，无需自己编写。通知带里的版本号取自 `params.version`，没有设置它时构建会告警并且不显示，所以两项都要写。`url_latest_version` 没有通过主题的 URL 检查时会告警，通知带照常显示，只是没有链接。

## `params.version` 与 `params.versions` 的区别 {#site-version}

独立构建的站点使用下面两个设置。原生版本矩阵的菜单、横幅和下载记录从 Hugo 取得当前版本。

- `params.versions` 是一份站点清单：菜单里有哪些版本，各自在哪个地址。
- `params.version` 说明当前这次构建是哪个版本。它决定菜单里哪一项标为当前版本，提供横幅里的版本号；`data/download/*.yaml` 没写 `version` 时也以它兜底（见[发布与下载页](/zh/docs/write/releases/)）。

`params.version` 是给读者看的标签，不一定是 Git 引用。内容里需要一个能解析的发布 tag 时，例如安装命令里的版本号，另设一个参数，不要复用 `params.version`。两个键的定义见[配置总览](/zh/docs/customize/config/#languages-versions)。

## 部署独立构建的版本 {#deployment}

{{< cards >}}
{{< card title="子域名" icon="fa-solid fa-globe" >}}
`baseURL: https://v1-9.docs.example.com/`

各版本完全独立；每个版本都要单独配置 DNS 记录与证书。
{{< /card >}}
{{< card title="子路径" icon="fa-solid fa-folder-tree" >}}
`baseURL: https://docs.example.com/v1.9/`

所有版本共用一个域名，搜索排名集中；需要托管方按路径把请求路由到不同的构建产物。
{{< /card >}}
{{< /cards >}}

每个版本单独构建：检出它的分支或 tag，用那一版自己的 `hugo.yml` 构建，再发布到它的地址。版本菜单是每次构建的一部分，所以新增一个版本时，要在每个仍在发布的分支上更新 `params.versions` 并重新构建；没有重建的旧站点，菜单还是旧的。归档站点使用同一份清单，再加上 `archived_version: true`。

> [!IMPORTANT] 子路径部署时 `baseURL` 必须包含那段路径
> 否则搜索索引、页面动作与资源链接都指向域名根目录：页面看上去正常，搜索却没有结果，这是子路径部署最常见的故障。托管方的其余设置见[发布上线](/zh/docs/admin/deploy/)。

## 验证 {#verify}

在站点根目录运行下面的命令，扫描生成的 HTML 和命令面板中的页面操作。将 `--base-url` 换成包含部署子路径的实际地址。省略 `--version` 时，扫描器包含默认版本，并根据 Hugo 的站点输出识别其他版本。可重复传入这个选项以筛选版本，也可用 `--version editor/v4.1` 精确指定角色。各语言使用独立域名时，分别传入对应的发布目录和地址。检查项包括版本边界、本地页面和机器输出的链接，以及共享 Markdown、HTML 和 XML 文件的落盘位置。它还检查 `llms.txt` 中生成的索引条目，并用单页 Markdown 逐条核对每个 `llms-full.txt` 的正文，直到遇到只发布 HTML 的来源。显式带域名的服务和独立部署的归档可以位于本次构建之外。

```bash
python3 ../oink/bin/check-version-links.py --public public --base-url https://docs.example.com/
```

独立构建的站点可以在生产构建后检查菜单。把 `public/zh/docs/getting-started/index.html` 换成你的站点实际生成的某个文档页，并按语言配置调整路径前缀。

1. 确认版本菜单进了页面：

   ```bash
   hugo --printPathWarnings
   PAGE=public/zh/docs/getting-started/index.html
   test -f "$PAGE" && grep -c 'nav-version-menu' "$PAGE"
   ```

   单独构建一个版本时，`params.versions` 含有条目才会显示菜单。

2. 确认当前版本已被标记：

   ```bash
   grep -o 'td-nav-hover-menu__option td-is-active[^>]*' "$PAGE"
   ```

   没有输出，说明没有哪个条目的 `version` 等于 `params.version`，也没有哪个条目的 `url` 等于 `baseURL`。

3. 逐个打开菜单里的链接。开启了 `version_menu_pagelinks` 时，在一篇旧版本没有的页面上切换一次，确认读者落到的位置可以接受。

4. 在归档站点上打开任意页面，确认横幅位于顶部、语言与站点一致，并且指向当前版本的链接可用。

5. 按 <kbd>⌘</kbd>/<kbd>Ctrl</kbd> + <kbd>K</kbd>，确认「切换版本」列出的版本与菜单相同。

## 相关 {#related}

- [受众空间（角色）](/zh/docs/customize/roles/) — 与 `versions`、`languages` 并列的受众空间维度
- [导航与菜单](/zh/docs/customize/navigation/) — 版本菜单在顶栏与页脚里的位置
- [命令面板](/zh/docs/customize/panel/) — 面板里的「切换版本」
- [发布上线](/zh/docs/admin/deploy/) — `baseURL`、子路径与多目标发布
- [发布与下载页](/zh/docs/write/releases/) — 用 `params.version` 兜底的下载数据
- [配置总览](/zh/docs/customize/config/) — `version` / `versions` / `archived_version` 的完整定义
