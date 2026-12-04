---
title: 发布与下载页
linkTitle: 发布与下载页
description: "发布一个带 GitHub Release 卡片、校验和资产表与安装说明的版本页，全部内容都来自仓库里提交的事实。"
weight: 60
search_keywords: [发布, 下载, release, download, 校验和, checksums, sha256, 发布卡片, 资产表, 滚动渠道, 固定版本]
release_url: https://github.com/pgsty/oink/releases/tag/v0.4.0
aliases:
  - /docs/scenarios/releases/
---

发布页要告诉读者这一版发布了什么，并让他们安全地下载：一张链接到 GitHub Release 与源码归档的卡片，一张列出文件及其校验和的表格，以及每种获取方式的安装说明。OINK 从仓库里提交的事实生成这一切：页面 front matter 里的一个 `release_url`、粘贴进正文的 `sha256sum` 输出，以及一份 `data/download/<key>.yaml` 记录。因此构建时不会访问 GitHub。

> [!NOTE] 本页的示例都是真实渲染的
> 本页自己的 front matter 把 `release_url` 设为 OINK v0.4.0，所以下面的卡片、资产表与下载区块都是实际输出。但校验和与资产文件名是编造的，生成的下载链接指向并不存在的文件。不要用这些哈希校验任何东西。

## 发布页由什么组成 {#overview}

| 你要的 | 用什么渲染 | 事实来自 |
| --- | --- | --- |
| 摘要卡片：标签、日期、源码归档与仓库 | `release-card` | 页面的 `release_url` |
| 带校验和的资产表 | `checksums` 围栏，或 `release-assets` | 正文里的 `sha*sum` 行 |
| 多渠道安装说明 | `download` | `data/download/<key>.yaml` |
| 按时间排列的发布索引 | `layout: releases` | 各页的 `release_url`，没有则用标题 |

## 页面拥有发布事实 {#release-facts}

发布页 front matter 里的一个键就是全部记录——精确到标签的 GitHub 发布 URL：

```yaml {title="content/blog/release/0.4.0.zh.md"}
release_url: https://github.com/pgsty/oink/releases/tag/v0.4.0
```

owner、项目名与标签从 URL 里解析出来，日期用页面自己的 `date`。不是精确
标签形式的 GitHub 发布 URL 会警告并跳过发布区块——`--panicOnWarning` 构建
随之失败。0.5 的 `release` 映射（product / version / repo / tag / date /
prev / checksums）及其字符串简写已移除；仍携带它的页面会收到指名
`release_url` 的警告。

在需要摘要的位置放一个不带参数的 shortcode，调用里不接受任何事实：

```markdown {title="源码"}
{{</* release-card */>}}
```

{{< release-card >}}

卡片带着仅凭 URL 就能推导的四个链接——发布页、两种源码归档、仓库——全部本地推导。校验和文件放在正文下方的资产表里，版本对比在 GitHub 上看。

## 校验和资产 {#assets}

`checksums` 围栏是校验和表的原生形态，围栏里写 `sha*sum` 命令的原样输出：

````markdown {title="源码"}
```checksums
1e2f4c8a9d05b7361f8ac25d0e7b4913a6c8df215047eb9c3a1d6b8250f9e7c4  oink-0.4.0-linux-amd64.tar.gz
7b3d9e0c145a8f26d0b7e93c48156aa2f0d9c7b31e846a5029df1b6c7a3e8250 *oink-0.4.0-darwin-arm64.tar.gz
```
````

```checksums
1e2f4c8a9d05b7361f8ac25d0e7b4913a6c8df215047eb9c3a1d6b8250f9e7c4  oink-0.4.0-linux-amd64.tar.gz
7b3d9e0c145a8f26d0b7e93c48156aa2f0d9c7b31e846a5029df1b6c7a3e8250 *oink-0.4.0-darwin-arm64.tar.gz
```

只接受两种行：`<十六进制><两个空格><文件名>` 与 `<十六进制><空格>*<文件名>`。空行
与以 `#` 开头的行忽略。哈希长度决定算法（MD5 / SHA-1 / SHA-256 / SHA-512），一个块
里只能有一种算法。格式错误的行带行号告警并跳过；严格发布构建拒绝这条警告。文件名
必须是单个路径段。类型、操作系统与架构徽章由文件名推断，属于装饰，推断不出时不显示。

资产链接的基址：页面有 `release_url` front matter 时推导为 `https://github.com/<repo>/releases/download/<tag>/`；没有发布事实的页面必须显式写 `base=`。同时设置两者时会告警，并省略资产列表。

````markdown {title="没有 release front matter 的页面"}
```checksums {base="https://repo.pigsty.io/oink/v0.4.0/" algo="sha256"}
1e2f4c8a9d05b7361f8ac25d0e7b4913a6c8df215047eb9c3a1d6b8250f9e7c4  oink-0.4.0-linux-amd64.tar.gz
```
````

`release-assets` 是同一个解析器与渲染器的 shortcode 形态。它多一个围栏没有的 `src=`，可以把校验和文件本身提交为页面资源或全局资产（`src` 与围栏内容互斥）；`group="auto"` 按平台与架构分组：

```markdown {title="源码"}
{{</* release-assets group="auto" */>}}
5a0c7d1e93b4826f0ad35c9e17b6402d8f1c95ae63d70b28c4e19a5f38207db6  oink-0.4.0-1.el9.x86_64.rpm
c93f16a8d052b7e41ac68d3907b25fe0a41d8c7362b95e0187ac4d63f9520ea8  oink-0.4.0-1.el9.aarch64.rpm
{{</* /release-assets */>}}
```

{{< release-assets group="auto" >}}
5a0c7d1e93b4826f0ad35c9e17b6402d8f1c95ae63d70b28c4e19a5f38207db6  oink-0.4.0-1.el9.x86_64.rpm
c93f16a8d052b7e41ac68d3907b25fe0a41d8c7362b95e0187ac4d63f9520ea8  oink-0.4.0-1.el9.aarch64.rpm
{{< /release-assets >}}

HTML 里哈希截断显示，完整哈希保留在无障碍名称与复制源里，复制按钮由按需加载的本地运行时提供。禁用 JavaScript 时仍是一张完整的带链接表格。打印展开完整哈希且不带控件，Markdown 与 RSS 是完整哈希的管道表。

## 下载区块 {#download-shortcode}

安装方式属于产品，而不属于某一次发布：安装脚本、源码归档、软件包仓库在各个版本之间都不变。把它们写进一份数据记录，再用 `download` 渲染。它唯一的参数是记录的键，即 `data/download/` 下去掉 `.yaml` 的文件名：

```markdown {title="源码"}
{{</* download "prd5" */>}}
```

{{< download "prd5" >}}

区块开头是一排指向各渠道的链接，后面每个渠道一节。代码步骤使用增强代码块及其复制按钮，带校验和的渠道渲染成与上面相同的资产表。打印时内容完整展开，Markdown 输出保留标题、代码围栏与完整哈希，RSS 不输出这个区块。落地页的 `download` 分区读取的是同一份记录，首页和文档对当前版本的说法因此始终一致，见[首页与落地页](/zh/docs/customize/home/)。

## 与博客发布注记的关系 {#release-notes}

两者分工：

- 博客里的发布注记（本站在 `content/blog/release/`）是叙事：这一版改了什么、怎么升级、有什么破坏性变更。它的 front matter 里带 `release_url`，页首可以放一张 `release-card`。写法见[博客与文章](/zh/docs/write/blog/)。
- 下载数据是操作：选哪个渠道、运行哪条命令、校验哪个哈希。它与版本号解耦，升级时只改一处。

一次发布的顺序：更新 `data/download/<key>.yaml` 的 `version` → 新写一篇 `content/blog/release/<version>.md` 并填 `release_url` → 标签与资产就绪后把 `published` 翻成 `true`。

## 发布索引页 {#release-index}

一个分区可以改用发布索引布局。它列出小节里的每一个常规页面，从新到旧
——按页面日期排序，同一天内以标签里的版本号决胜（SemVer 优先级，非 SemVer
标签用确定的字典序兜底）：

```yaml {title="content/blog/release/_index.zh.md"}
---
title: 版本发布
layout: releases
---
```

`release_url` 可解析的条目读作「项目名 + 标签」——如 `oink v0.4.0`——下一行
是页面描述；没有它的页面保留自己的标题，版本之间夹一篇普通短文是合法条目，
不是警告。0.5 的 `release_products` 过滤与 `release_group_by_product` 分组
已移除；写了会警告。

本站的[版本发布](/zh/blog/release/)目前用普通博客列表。需要严格时间序时改用 `layout: releases`。

## 下载渠道数据 {#download-data}

安装方式属于产品，不属于某一次发布，因此存放在 `data/download/<key>.yaml`。本站真实的记录是 `data/download/prd5.yaml`：

```yaml {title="data/download/prd5.yaml"}
version: 0.4.0
repo: pgsty/oink
published: true
channels:
  - id: script
    kind: rolling
    title: Install script
    title_zh: 安装脚本
    icon: fa-solid fa-bolt
    note: The rolling channel deliberately contains no version interpolation.
    note_zh: 滚动渠道刻意不插入版本号。
    steps:
      - title: Install
        title_zh: 安装
        code: curl -fsSL https://repo.example.org/oink/install | bash
        lang: bash
  - id: source
    kind: pinned
    title: Source archive
    title_zh: 源码归档
    icon: fa-solid fa-code-branch
    url: https://github.com/pgsty/oink/archive/refs/tags/${tag}.tar.gz
    steps:
      - title: Clone the tag
        title_zh: 克隆标签
        code: git clone --branch ${tag} https://github.com/pgsty/oink.git
        lang: bash
  - id: assets
    kind: pinned
    title: Release assets
    title_zh: 发布资产
    icon: fa-solid fa-box-open
    checksums: |
      aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa  oink-0.4.0.tar.gz
```

记录级字段只有 `version` `repo` `tag` `published` `channels` 五个。多写一个键时告警并
跳过记录，严格发布构建拒绝这条警告。`version` 也可以不写在这里，改由站点的
`params.version` 提供。

| 字段 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `version` | 字符串 | 站点 `params.version` | 两处都没有时告警并跳过区块 |
| `repo` | `owner/name` | — | 固定版本渠道有链接或资产时必填 |
| `tag` | 字符串 | `v{version}` | 只允许 URL 安全字符 |
| `published` | 布尔 | `true` | `false` 表示不可变发布还不存在 |
| `channels` | 数组 | — | 非空 |
{.fields meta="type default"}

每个渠道：

| 字段 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `id` | `^[a-z][a-z0-9-]*$` | — | 记录内唯一，用作锚点 |
| `kind` | `rolling` \| `pinned` | — | 决定能不能插值版本事实 |
| `title` | 本地化字符串 | — | 必须能解析出非空值 |
| `note` | 本地化字符串 | — | 渠道下方的一行说明 |
| `icon` | Font Awesome class 对 | — | 例如 `fa-solid fa-bolt` |
| `url` | http(s) 或站内路径 | — | 仅 `pinned` 可插值 |
| `steps[]` | `title` / `code` / `lang` | `lang: text` | 代码步骤走 OINK 的增强代码渲染器 |
| `checksums` | `sha*sum` 文本 | — | 仅 `pinned`；与 `checksums_src` 互斥 |
| `checksums_src` | 资产路径 | — | 把校验和文件当作 Hugo 资产读入 |
{.fields meta="type default"}

两条规则：

- 本地化按后缀解析：`<字段>_<精确语言>` → `<字段>_<主语言>` → `<字段>`。中文站解析 `title_zh_cn`、`title_zh`、`title`。不接受 camelCase 别名。
- 只有固定版本渠道的 `url` 与 `steps[].code` 能插值 `${version}` 与 `${tag}`。滚动渠道拒绝插值，避免稳定版安装命令被绑定到某个版本。标题与说明不插值。

## 验证 {#verify}

1. 构建零告警：`hugo --printPathWarnings`。检查哈希行格式、混用算法、缺少 `base` 或未知渠道字段的告警，并核对实际显示的行和记录。
2. 页面上：卡片显示的标签与日期与仓库一致；资产表每行都能点开真实的下载 URL。
3. 逐条核对哈希与实际产物：组件只负责排版，不验证内容。
4. 检查非 HTML 输出里哈希是完整的：

```bash
curl -s http://localhost:1313/zh/docs/write/releases/index.md | grep -c '^| '
```

5. 发布前先用 `published: false` 走一遍，标签与资产确实存在后再改成 `true`；每种语言、子路径部署各测一次。

## 相关 {#related}

- [博客与文章](/zh/docs/write/blog/) — 发布注记放在哪里、如何排序
- [代码块](/zh/docs/components/code/) — 下载步骤里的代码渲染与复制
- [首页与落地页](/zh/docs/customize/home/) — Landing 的 `download` 分区
- [配置总览](/zh/docs/customize/config/) — `params.version` 与相关站点参数
- [版本升级](/zh/docs/admin/upgrade/) — 站点如何跟进新的 OINK 版本

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/write/releases.zh.md)
