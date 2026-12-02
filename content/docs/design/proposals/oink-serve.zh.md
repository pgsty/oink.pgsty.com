---
title: oink：在文档仓库上预览与发布多版本站点
linkTitle: oink 与多版本服务
description: PRD 草案（v2 重构版）：一个轻量化 Go 二进制 oink，调度官方 Hugo 直接在 Git 文档仓库上提供本地实时预览、自托管多版本服务（配合 Cloudflare 免费 CDN）、归档冻结、分范围 SQLite FTS5 搜索与面向 Crib 的 Brotli 压缩 .oink 离线包，以及最小化的 OINK 主题协同。
weight: 31
icon: fa-solid fa-server
search_keywords: [oink, PRD, serve, 多版本, Git, tag, 分支, SQLite, FTS5, Brotli, .oink, Crib, freeze]
design_kind: proposal
design_status: draft
proposal_date: 2026-11-28
---

> [!WARNING] 草案，2026-11-28（v2 重构版）
> 本提案描述尚未实现的产品方向，不能当作配置或命令参考。当前行为以
> [架构契约](/zh/docs/design/architecture/)、[CLI 契约](/zh/docs/design/decisions/cli/)与
> [版本指南](/zh/docs/customize/versions/)为准。

## 状态与影响面 {#status}

**状态与日期**：草案（经对抗性架构评审与本机实测后的 v2 重构版），2026-11-28；产品需求与架构方向，不是实现契约。

**负责人**：OINK 维护者。

**基线**：OINK v1.7.0 / v1.8.0-dev（纯 CSS，无 Sass，无 Bootstrap JS）；本机 Hugo v0.170.1；`pgsty/oink-cli` 的本地 `0.1.0-dev` 候选（未发布，没有用户）。

**受影响契约**：[CLI 契约](/zh/docs/design/decisions/cli/)（本提案被接受后将取代它）、
[架构 · 输出与运行时](/zh/docs/design/architecture/#outputs-and-runtime)、
[Shell · 搜索、操作与运行时](/zh/docs/design/shell/#search-actions-and-runtime)与
[版本指南](/zh/docs/customize/versions/)。

**相关提案**：接替 [CLI 路线图](/zh/docs/design/proposals/oink-cli-roadmap/#version-lifecycle)中尚未实现的版本生命周期阶段；
回答[主题路线图 R2](/zh/docs/design/proposals/theme-roadmap/#version-lifecycle)的待决问题“原生版本维度还是独立构建”；
落实[本地搜索提案](/zh/docs/design/proposals/local-search-engine/)预留的 SQLite 搜索后端。

**受影响实现**：新建干净的 Go 二进制仓库（`pgsty/oink-server`，将 `pgsty/oink-cli` 归档保存历史）；主题侧 6 项小而低耦合的协同改动（`C1–C6`，见[与主题的协调](#theme-coordination)）。

**版本意向**：分阶段交付，优先落地本地预览（`M0`）与 Git 多版本 Hugo 服务（`M1`），见[里程碑](#milestones)；本提案不承诺发布日期。

## 摘要 {#summary}

在任意 OINK 或 Hugo 文档仓库运行同一个轻量化 Go 二进制（`oink`，约 20 MB）：

```sh
oink                                 # 站点目录下等同 oink dev
oink dev                             # 预览工作区，保存即刷新
oink serve                           # 生产：把 Git 分支、tag 与冻结归档发布为多版本站点
oink freeze v3.5                     # 在破坏性主题升级前将版本固化为不可变快照
oink build -o dist/                  # 导出纯静态目录（适配 Cloudflare Pages 等）
oink build --versions -o pgdoc.oink  # 导出压实、签名的只读 .oink 离线包
```

`oink` 不 fork Hugo，也不导入 Hugo 不稳定的内部 Go 包。它以隔离的子进程调度官方 Hugo 二进制（复用 `PATH` 或自动缓存经 SHA-256 校验的官方发布包），使用纯 Go（`CGO_ENABLED=0`）本地 SQLite 与标准 RFC 7932 Brotli 簇存储去重产物，直接部署在 Cloudflare 免费 CDN 之后，不依赖 D1 或 Workers。

核心模型只有一句话：**Git 是权威源，版本是指向 Git ref 或冻结归档的指针，产物是内容寻址的不可变快照，服务器永不改写 HTML 字节。**

四条彼此自洽的不变量贯穿全文：

1. **普通 Hugo 零破坏**。普通使用者只需官方 Hugo 二进制即可完整构建任何 OINK 站点；移除 `oink` 不会破坏任何页面。
2. **生产只服务不可变快照，切换零撕裂**。生产模式永不读取工作树；坏提交、超时或 OOM 绝不替换线上指针；指纹静态资源在快照切换后保留 `≥ 48h` 宽限期，彻底消除跨请求 CSS/JS 404。
3. **零服务端 HTML 拼接**。服务端不做字节偏移 HTML 改写，也不跑片段构建。版本菜单与过时/预发布横幅由客户端轻运行时读取 `/_oink/versions.json` 渐进增强（无 JS 时退化为指向 `/versions/` 静态目录页的普通链接）；SEO 规范链接与索引策略由标准 HTTP 响应头（`Link` 与 `X-Robots-Tag`）下发。
4. **成本随活跃唯一内容增长，边界诚实**。发布新版本绝不重编任何旧版本；跨越主题破坏性退役的历史版本通过 `oink freeze` 冻结归档而非强行重编；全文索引默认只覆盖配置声明的活跃大版本线。

## 背景与证据 {#context}

### 现状 {#current-state}

- OINK 当前把每个文档版本当作独立 Hugo 站点构建，`params.versions` 菜单硬编码进每页 HTML；增加一个版本意味着更新所有维护分支并全部重建（见[版本指南](/zh/docs/customize/versions/)）。
- `pgsty/oink-cli` 是未发布的本地 `0.1.0-dev` 候选、没有用户；所有者已明确新设计不必受它约束。
- 类似 PostgreSQL 中文手册（`pgdoc-cn`，560 个版本）的站点若逐版生成静态树，体积将爆炸至数 GB 并击穿 Cloudflare Pages 文件数上限。
- 自托管 Go 服务 + 本地 SQLite + Cloudflare 免费 CDN 可以彻底避开 Cloudflare D1 等边缘数据库的费用与限制，同时让本地预览、线上服务与离线阅读共享同一套架构。

### 本机实证基准 {#benchmarks}

2026-11-28 在本机对全部真实目标仓库做只读实测（`darwin/arm64`、Hugo `v0.170.1`、SQLite `3.54.0`、`zstd`、`brotli`）：

| 实测项 | 实测结果 | 对架构设计的直接约束 |
| --- | --- | --- |
| `pgdoc-cn` 仓库规模 | 559 个 `v*` tag + `master`（560 版本；含 `REL_*` 重复 tag 共 1,118 个），Git pack `78.18 MiB` | 正则匹配自动去重指向同一提交的双名 tag |
| `pgdoc-cn` 树扫描与去重 | 528,798 个 HTML 条目，527,348 个唯一 Git blob（`5,856.9 MiB`）；剥离 `navheader`/`navfooter` 后剩 **98,141 份唯一正文（`1,206.7 MiB`）** | 全量读取并剥壳 527k 个 blob 在 Python 耗时 `48.9 s`（Go 约 `12–25 s`），必须后台异步物化并按提交增量跳过 |
| `pgdoc-cn` SQLite 基础库（无 FTS5） | 1 MiB 压缩簇 + `14.60 MiB` SQLite 元数据（`entries WITHOUT ROWID`、`objects`、`paths`、`snapshots`）= **`44–62 MiB`**（取决于排序与算法） | 全部 560 版本的纯内容存储可稳控在 `65 MiB` 以内 |
| `pgdoc-cn` 无正文 FTS5（`content=''`、`detail=full`、CJK 二元组） | **最新 1 版**（1,155 篇）：**`10.84 MiB`**（`0.92 s`）；**最新 6 个大版本线 PG 13–18**（4,250 篇）：**`32.41 MiB`**（`5.07 s`）；全 29 个大版本线（20,177 篇）：`98.46 MiB`（`20.81 s`）；**全 560 版（98,141 篇）：`> 473 MiB`**（`> 100 s`） | 把全部 560 个小版本放进 FTS5 会击穿 `< 100 MiB` 目标 5 倍以上并扭曲 IDF；独立拆分 `search.db` 并默认只索引活跃大版本线，使整站（内容 + 6 活跃线索引）控制在 **`~75–85 MiB`** |
| 簇压缩算法实测（15 个 1 MiB `pgdoc-cn` 簇，`14.23 MiB` 原始，按 `(path, version)` 排序） | `zstd -3`：`0.411 MiB`（`34.6×`）；`zstd -9`：`0.372 MiB`（`38.3×`）；`zstd -15`：`0.361 MiB`（`39.4×`）；**`brotli -q 6 (lgwin=22)`**：**`0.337 MiB`（`42.2×`）**，`dec p50=0.29 ms / p99=0.76 ms`；**`brotli -q 9`**：**`0.326 MiB`（`43.6×`）**，`dec p50=0.26 ms / p99=0.34 ms`；**`brotli -q 11`**：**`0.306 MiB`（`46.6×`）**，`dec p50=0.27 ms / p99=0.42 ms` | **Brotli 在压缩率上优于 zstd -15，解压速度持平（p99 `< 1 ms`），Go 端纯 Go 无 CGO，且 Apple 原生 `Compression` 框架（`COMPRESSION_BROTLI`）直接支持全级别解码，Crib 零第三方依赖** |
| `pigsty.io`（双语 OINK 文档） | 1,547 源码文件，Git pack `154.92 MiB`；`data/` 含 `contributors.yaml`、`footer/`、`landing/`、`pgext/`、`upstreams.yaml`、`star_history.json` | 证明 `data/` 与 `static/` 承载真实版本内容，不能被皮肤覆盖 |
| `pgext.cloud` 与 `pg.center` | `pgext.cloud/public` 仅 1,493 个 HTML 就占 `1.2 GB`（单 `index.xml` 达 `71 MB`）；`pgext serve` 与 `pg.center` 均已是独立的 Go + PostgreSQL（`pgx`）应用 | 查库驱动的目录与知识图谱继续由专用 Go+PG 应用承载，通过 OINK `chrome` CSS 共享外观 |
| 本机二进制与主题体积 | `hugo v0.170.1` 二进制 `87 MB`；OINK 运行目录（`layouts`、`assets`、`i18n`、`data`、`static`）`25.77 MiB`；主题 `tests/` 另占 `79 MB` | 解耦官方 Hugo 可把 `oink` 保持在 `~20 MB` 且允许独立升级 Hugo |
{.wide .expand}

### 所有者输入 {#owner-inputs}

来自 2026-11-27 与 2026-11-28 多轮讨论的已确认前提：

1. 一个名为 `oink` 的 Go 二进制，直接运行在 Git 文档仓库上：本地编辑实时预览（`oink dev`）与生产多版本发布（`oink serve`）。
2. 生产模式是 Git 感知的：可以 pin 一个分支，也可以把分支与 tag 列表作为多版本站点发布，500+ 个 PG 文档版本不得爆炸。
3. 采用自托管 Go + 本地 SQLite（规避昂贵的 Cloudflare D1），前置 Cloudflare 免费 CDN；大图片和媒体可放 nginx 或本地媒体目录。
4. 基于 SQLite 提供全文搜索与可选浏览量；提供 `.oink` 单文件包，供 `oink serve` 与无第三方依赖的 macOS 应用 Crib 直接打开。
5. **ACL / 权限控制暂缓不纳入 v1**；现有的未发布 `oink-cli` 不必约束本设计。

## 目标与非目标 {#goals}

**目标**：

- **G1 轻量化单二进制**。在任意 OINK 仓库运行 `oink` 即可本地预览（缺少 Hugo 时自动缓存经校验的官方发布包）；同一二进制承担生产服务与静态/离线包导出。
- **G2 Git 感知的多版本发布**。分支、tag、别名（`current`、`latest`）与冻结归档确定性解析；`pgdoc-cn` 全部 560 版本可达；发布新版本绝不重建旧版本。
- **G3 存储不爆炸**。通过 Brotli 簇按唯一内容去重；`pgdoc-cn` 全部 560 版本加上活跃大版本线 FTS5 索引总计小于 `100 MiB`。
- **G4 原子切换与高韧性**。生产只读不可变快照；坏提交、构建 OOM、超时与 `kill -9` 绝不中断线上；回滚 `< 1 s`；指纹资源在切换后宽限期内绝不 404。
- **G5 诚实的主题兼容边界**。普通 Hugo 构建零变化；活跃版本线安全共享样式并保留各自的 `data/` 与 `static/`；跨破坏性退役的历史版本冻结归档，严格遵守 OINK 零兼容层规则。
- **G6 分范围搜索与统一 `.oink` 包**。活跃大版本线 FTS5 准确检索中文与技术标识符；压实签名的单一 Brotli `.oink` 包可被 `oink serve` 与 Crib 零依赖直接打开。

**第一版明确非目标**：

- **不做 ACL、RBAC、OAuth 账号登录与私有预览鉴权**（若未来需要，另起提案从构建层隔离私有内容，绝不在公开静态产物上打 HTTP 补丁）。
- **不自建评论与审核系统**（v1 沿用 giscus，并增加跨版本统一的 `term` 键以复用 GitHub Discussions 的通知与反垃圾体系）。
- **不做服务端 HTML 字节偏移插槽拼接**（彻底取消 `<template data-td-slot>` 拼接与片段构建）。
- **不 fork Hugo，也不 `import github.com/gohugoio/hugo/commands`**。
- **不在 `oink` 内承接 `pgext` / `pg.center` 的数据库动态业务页**（两者保留专用 Go+PG 应用并通过 OINK `chrome` CSS 保持一致视觉）。
- **不做单进程多站点、多实例共享状态与内置 ACME TLS**（运行在 Cloudflare、nginx 或 Caddy 之后）。
- **不支持 Hugo multihost（多语言分域名）路由**。

## 用户与目标站点 {#scenarios}

| 目标站点 | 形态 | 使用 `oink` 的方式 |
| --- | --- | --- |
| `oink.pgsty.com` / `pigsty.io` | 中英双语 Hugo + OINK 文档，数十版本，含丰富 `data/` | 本地 `oink dev`；线上 `oink serve`（活跃线构建 + 跨代旧版 `oink freeze` 冻结）；前置 Cloudflare CDN |
| `pgdoc-cn` / `pgdoc-en`（`pgsql.cc`） | 560 版本 DocBook / pgweb HTML | `renderer: html (profile: pgweb)`，版本线 + 精确小版 + `current` 别名，活跃线 FTS5（总计 `< 100 MiB`），导出 `.oink` 供 Crib 打开 |
| Cloudflare Pages 纯静态站 | 单版本或少量版本 | `oink build [--versions] -o dist/` 导出静态树、`versions.json` 与 `_redirects` |
| `pgext.cloud` / `pg.center` | 专用 Go + PostgreSQL 动态应用 | 保留各自的 Go+PG 后端；通过 `css/bundle.html "chrome"` 统一 OINK 风格；文档路由可反代至 `oink serve` 或后续嵌入只读 `oink/reader` 包 |
{.wide .expand}

## 产品形态 {#product}

### 命令 {#commands}

| 命令 | 作用 |
| --- | --- |
| `oink` | 在 Hugo / OINK 站点目录下等同 `oink dev`；其他位置显示帮助 |
| `oink dev [DIR]` | 预览工作树（含草稿与未来日期页），反代官方 `hugo server`；`--versions` 只读挂载本地已构建的历史版本 |
| `oink serve [DIR \| GIT-URL \| FILE.oink]` | 生产服务：发布 Git refs 与冻结归档，或只读提供单个 `.oink` 文件 |
| `oink freeze <VERSION> [--from DIR \| REF] [-o FILE]` | 将指定版本的静态构建固化为不可变归档快照，免受未来破坏性主题升级影响 |
| `oink build [--versions] [-o DIR \| FILE.oink]` | 导出静态目录树（含 `versions.json` 与 `_redirects`）或压实签名的 `.oink` 离线包 |
| `oink check [--versions]` | 隔离构建、校验版本配置、汇总警告与断链，并标出升级主题前需先 `freeze` 的旧版本（`0` 通过 / `1` 发现问题 / `2` 错误） |
| `oink versions` | 仅解析 Git refs 与 `oink.yaml`，列出版本、别名、默认版与归档状态（不触发构建） |
| `oink status \| rebuild \| rollback \| backup` | 通过数据目录内 `0600` 本地 Unix socket 管理运行中服务；`backup` 对 `state.db` 执行在线 `VACUUM INTO` |
| `oink hugo …` | 原样透传参数调用解析到的官方 Hugo 二进制 |
| `oink --version` | 打印 `oink`、官方 Hugo、SQLite 驱动与缓存 OINK 主题的版本号 |

### 开发模式 {#dev}

- 默认仅监听 `127.0.0.1`，直接服务工作树（含未提交编辑与草稿）。
- 在随机本地端口拉起官方 `hugo server`（`--appendPort=false --liveReloadPort=<proxy_port> --baseURL=http://127.0.0.1:<proxy_port>/`）并反向代理：
  - 完整透传 HTTP/1.1 `Upgrade: websocket`（`/livereload`），保存即实时刷新；
  - 在本地提供相同的 `/_oink/versions.json`、`/_oink/where`、`/_oink/search` 与 `/_oink/hit` 端点；
  - 将 Hugo 完整诊断原样输出到终端，不依赖脆弱正则去猜测 Hugo 未提供的源码行号，也不注入可能破坏站点 CSP 或 gzip 响应的脚本。

### 生产模式 {#serve}

- 只读 Git 已提交对象与显式登记的冻结归档，永不读取工作树。
- 启动即服务：直接复用 `cache.db` 中已有快照，冷启动不等待任何构建。
- 接受本地工作库（读 `.git`）、本地 bare 推送目标、受信任远端 Git URL（镜像至 `--data-dir`）或单个 `.oink` 文件（只读，无后台构建）。
- 平滑升级：替换 `oink` 二进制并重启后，只要 Hugo 版本、皮肤 commit 与语料 profile 版本未变，零全量重建。

### 静态导出、归档冻结与打包 {#build}

- `oink build -o public/` 产出与同版本纯 Hugo 逐字节一致的结果。
- `oink build --versions -o dist/` 将各版本输出至对应前缀，同时生成 `/_oink/versions.json`、无 JS 静态 `/versions/` 目录页与 `_redirects`（适配 Cloudflare Pages / Netlify）。
- `oink freeze <version>` 在主题破坏性升级前固化某版本的已渲染快照。
- `oink build --versions -o site.oink` 导出压实、带 Ed25519 逻辑清单签名的单文件 `.oink` 包，供 `oink serve site.oink` 与 Crib 直接读取。

## 核心模型 {#model}

```text
Git refs / 冻结归档 ──resolve──▶ versions ──build/import──▶ immutable snapshots ──atomic flip──▶ serve
     (oink.yaml)               (line/tag/alias)             (cache.db + search.db)             (HTTP 头 +
                                                                                                versions.json)
```

| 概念 | 定义 |
| --- | --- |
| **Source** | Git 仓库及可选的冻结归档快照（`mode: archive`） |
| **Version** | 绑定到 Git ref（`3.7 → v3.7.2`、`devel → main`）或冻结包（`2.7 → v2.7.oink`）的发布标识 |
| **Line** | 发布系列（`17` 含 `17.0`–`17.12`；`3.7` 含 `3.7.0`–`3.7.x`） |
| **Alias** | 指向某版本的可移动逻辑名（`current → 18`、`latest → 最高编号 line`） |
| **Skin** | 为活跃 Hugo 版本提供统一外观的基准 ref（默认取 **最新稳定 release tag**，而非移动的 `main`） |
| **Snapshot** | 不可变路径清单，键为 `H(version_commit, skin_commit, hugo_version, profile_version, url_base)` |
| **Cache / Search / State** | 三库物理分离：`cache.db`（可重建内容存储）、`search.db`（可重建 FTS5 索引）与 `state.db`（断电持久计数器与审计日志，用 `oink backup` 备份） |

### 从 Git refs 解析版本 {#versions}

- 无 `oink.yaml` 时，默认分支 HEAD 是唯一版本并服务于 `/`（`--ref <branch>` 可固定其他分支）。
- `tags` 是带 `line` 与 `patch` 命名捕获组的正则，按点分整数逐段排序；不匹配的 tag（如 `REL_*`、`-rc1`）自动忽略；同一提交命中多个 tag 时折叠为唯一规范版本。
- `releases: true` 额外发布所有匹配到的精确小版本（如 `/docs/17.4/`）。
- `branches` 将分支显式映射为合法单段 URL 标签（`^[a-z0-9][a-z0-9._-]*$`），避免含 `/` 的分支名制造歧义前缀。
- `line_branch` 允许让版本线跟踪对应维护分支的头部而非最新 tag（适配版本间持续修订的翻译项目）。
- `default` 指定无前缀挂在 `/` 的版本。省略 `default` 时（如全版本均在 `/docs/{label}/` 下的 `pgdoc-cn`），`oink.yaml` **必须** 显式配置 `root_redirect`（例如 `302` 跳至 `/docs/current/`）或根首页来源，禁止未定义行为。

### 双轨版本生命周期 {#lifecycle}

OINK 允许小版本退役公开接口且不留兼容层（如 v1.6.0 删除 Sass 钩子、v1.8.0 删除 `social` shortcode 会直接导致旧源码构建失败），且 `pigsty.io` 等真实站点将版本数据存于 `data/` 与 `static/`。因此 Hugo 版本采用清晰的双轨生命周期：

1. **轨道 A — 活跃构建轨（`mode: build`，默认）**，用于同代主题契约下的活跃版本线：
   - **版本提交拥有完整内容域**：自动保留有效 `hugo.yaml` 解析出的全部 `contentDir` 与内容 mounts，加上 `data/`、`static/` 与非样式/非脚本 `assets/`（确保旧版截图、下载清单、校验和与 `data/docs_nav.json` 真实准确）。
   - **皮肤提交仅覆盖外观域**：从固定好的 `skin` ref（默认最新稳定 release tag，而非移动主干）覆盖 `layouts/`、主题模块 pin、`assets/css/`、`assets/js/`、`i18n/` 与纯外观参数（`params.ui.preset*`、`dark_mode`）。
   - 需要完全保留自有配置/布局的个别版本可声明 `skin: self`。
   - **内容适配器防线**：非皮肤 ref 工作树中的 `_content.gotmpl` 默认被拒绝并报错，除非在 `oink.yaml` 中显式设置 `allow_content_adapters: true`。
2. **轨道 B — 冻结归档轨（`mode: archive`）**，用于跨越破坏性主题或 Hugo 升级的历史版本：
   - 升级破坏性主题前，维护者运行 `oink freeze <version>`（或导入已有静态构建目录）并在 `oink.yaml` 的 `versions.frozen` 中登记。
   - 冻结快照直接以不可变对象进入 `cache.db`，**此后永不重新从源码编译**，同时无缝接入 `/_oink/versions.json`、归档横幅、`/_oink/where` 与 HTTP SEO 头。

### 外部 HTML 语料导入器 {#html-corpus}

针对 `pgdoc-cn` / `pgdoc-en` 等预渲染 HTML 仓库，`renderer: { type: html, profile: pgweb }` 提供独立的外部语料导入器：

- 直接经 `git cat-file --batch` 流式读取 Git 对象，不检出 worktree。
- 剥离 DocBook `navheader` / `navfooter` 得到位置无关的正文 HTML，并从 `index.html` 解析轻量导航 JSON。
- **守住外观单一权威**：导入器 **不在 Go 代码里手工拼装 OINK 复杂交互组件标记**；页面外框由主题的极简语料壳布局（主题项 `C6`）通过 Hugo 一次性渲染并缓存，专用 `.td-corpus-pgweb` 纯 CSS 适配层直接作用于原生 DocBook 类名。

### URL、重定向与 SEO {#urls}

- **路径结构**：单主机路径布局 `/{version}/{lang}/...`（默认版本省略 `{version}`）。明确不支持 Hugo multihost（多语言分域名），检测到时由 `oink check` / `oink serve` 报错。
- **默认版本规范化跳转**：访问带当前默认版本号的路径 `/v{default}/x` 时，返回 **`302 Found`** 与 `Cache-Control: public, max-age=300`（绝不用 `301`，避免默认版本前移后浏览器长期误跳）。
- **别名路由**：位置无关的 HTML 语料别名原位服务；Hugo 别名默认以 `302`（`max-age=300`）跳向目标版本线。
- **基于 HTTP 头的正交 SEO 矩阵**（符合 Google Search Central 指引，零 HTML 改写）：

| 版本类型 | HTTP `X-Robots-Tag` | HTTP `Link: rel="canonical"` | HTML `<link rel="canonical">` 与 `hreflang` | 进入 `sitemap.xml` / RSS |
| --- | --- | --- | --- | --- |
| 默认版本（或主别名） | 无 | 无（由 HTML 自指） | 自指 canonical + 完整 `hreflang` | 是（唯一来源） |
| 非默认大版本线（如 `/v3.6/`、`/docs/16/`） | 无 | 默认版存在同语言同路径时指向默认版，否则自指 | 构建期省略（`C3`） | 否 |
| 精确小版本与预发布版（`17.4`、`devel`） | **`noindex, follow`** | **不发送**（绝不与 `noindex` 混用跨版本 canonical） | 构建期省略（`C3`） | 否 |
{.wide .expand}

- **错误页**：`404` 携带 `X-Robots-Tag: noindex`，由前端请求 `/_oink/where?path=...` 提示存在该页的其他版本，并带 `data-td-no-history` 避免污染浏览历史。尚未建好的版本返回 `503 Service Unavailable` + `Retry-After: 10`。错误页语言按“URL 语言前缀 → `Accept-Language` → 站点默认语言”顺序选择。

## 架构 {#architecture}

### 流水线 {#pipeline}

```text
Git refs / 归档 ─▶ resolve ─▶ materialize ─▶ build/import ─▶ ingest ─▶ publish ─▶ HTTP
(fetch/hook/push)  版本解析    内容+外观      Hugo 子进程或   Brotli    原子切指针  响应头 + 缓存
                             （或冻结）      pgweb 流式导入  + FTS5
                                                               │         │
                                                               ▼         ▼
                                                        cache.db +    state.db
                                                        search.db     （需备份）
```

1. **解析**：读取配置 ref 上的 `oink.yaml`，生成版本与别名表，计算 `snapshot_key = H(version_commit, skin_commit, hugo_version, profile_version, url_base)`；命中已有快照直接跳过。
2. **物化**：轨道 A 创建临时 `git worktree` 并仅覆盖皮肤外观文件；轨道 B 冻结归档与 HTML 语料直接读取，无需 worktree。
3. **构建 / 导入**：在隔离的子进程中运行官方 Hugo 输出到临时目录，或流式转换 `pgweb` 页面。
4. **摄取**：对产物计算内容哈希，仅将新对象按 Brotli 簇写入 `cache.db`，更新 `entries` 与 `recent_assets`，并按 `search.scope` 增量更新 `search.db`。
5. **发布**：在单次 SQLite 事务中原子切换 `versions` / `aliases` 指针，刷新 `/_oink/versions.json`，并按需提交批处理 Cloudflare 前缀清除请求。

### 解耦的 Hugo 引擎与进程隔离 {#engine}

- **调度官方 Hugo 二进制**：`oink` 不导入 `gohugoio/hugo/commands`。按序解析 Hugo：`--hugo` → `PATH` → 自动托管缓存 `~/.cache/oink/hugo/<version>/hugo`（非 `--offline` 时从官方 GitHub Releases 下载并做 SHA-256 校验）。`oink` 本体保持在 `~20 MB`，且升级 Hugo 无需重编发版 `oink`。
- **主题供应**：按序使用 `_vendor/` → 本机 Go 模块缓存（存在 `go` 时）→ 缓存的 OINK 主题目录（通过 `HUGO_MODULE_REPLACEMENTS`、`GOWORK=off` 与 `HUGO_MODULE_WORKSPACE=off` 注入）。若站点引用了其他未 vendor 的 Hugo 模块，明确提示安装 `go` 或运行 `hugo mod vendor`，不自研半吊子 MVS 解析器。
- **跨平台资源隔离**：
  - **严禁对 Go 子进程设置 `RLIMIT_AS`**（64 位 Go 运行时 `mmap` 虚拟内存保留会立刻 `ENOMEM` 崩溃）。
  - 跨平台基线：子进程启用独立进程组（`Setpgid: true`）、传入 `GOMEMLIMIT`（为 `build_memory_limit` 的 80%，默认上限 `4 GiB`）、降低调度优先级（`setpriority`/`nice`，Linux 叠加 `ionice`），并由父进程每 500 ms 轮询子进程真实 RSS（Linux 读 `/proc/<pid>/status`，macOS 读 `proc_pidinfo`），超限或超时即 `SIGKILL` 整组进程。
  - Linux 增强：检测到具备 cgroup v2 委派写权限（如 systemd `Delegate=yes`）时，自动叠加强制 `memory.max`。
- **构建安全**：明确声明皮肤 ref 属于受信任代码；`oink serve` 默认仍通过配置覆盖锁定 `security.exec.allow: []`（仅显式 `--allow-exec` 放行），且仅向子进程传递白名单环境变量，绝不泄露 CDN Token 等密钥。

### 存储、Brotli 簇与资产宽限期 {#store}

- **SQLite Go 驱动（`CGO_ENABLED=0`）**：默认选用 **`github.com/ncruces/go-sqlite3`**（纯 Go 零 CGO 交叉编译、内置 FTS5、体积紧凑），在 `M0` 中与 `mattn/go-sqlite3` 实测对比后定型。
- **三库物理分离**：
  - **`cache.db`**（WAL、`PRAGMA synchronous = NORMAL`，可重建）：含 `meta`、`clusters(id, codec, raw_size, data)`、`objects(id, hash, cluster, offset, size, media_type)`、`paths(id, path)`、`snapshots(id, key, version, commit_sha, state, created_at)`、`entries(snapshot, path, object) WITHOUT ROWID`、`recent_assets(path, object, expires_at)`、`versions`、`aliases`。启动时自动清理崩溃遗留的 `state='building'` 残缺快照与孤儿簇。
  - **`search.db`**（WAL、`PRAGMA synchronous = NORMAL`，可独立重建）：与内容存储解耦，互不争锁，不膨胀内容快照。
  - **`state.db`**（WAL、**`PRAGMA synchronous = FULL`** 保障断电持久，不可重建）：存每日浏览量汇总与发布审计记录；内置 `oink backup`（`VACUUM INTO`）在线一致性备份，并兼容 Litestream。
- **全生态统一 Codec — 标准 RFC 7932 Brotli（`lgwin=22`）**：
  - 经 `pgdoc-cn` 实测，`-q 6` 压缩率达 **42.2×（`0.76 ms` p99 解压）**，`-q 9..11` 达 **43.6–46.6×（`0.34–0.42 ms` p99 解压）**，体积优于 `zstd -15`；Go 端使用纯 Go `github.com/andybalholm/brotli`，macOS/Crib 端直接使用系统原生 `COMPRESSION_BROTLI`，**零第三方依赖、零格式分裂**。
  - 线上追加写用快速的 `-q 6`；导出 `.oink` 时按 `(path, version_sort_key)` 重排并以 `-q 9`（或 `--max-compress` 选 `-q 11`）压实。
  - **自适应簇大小**：小页面语料（中位数 `< 64 KiB`）用 `1 MiB` 簇；大页面 Hugo 站点（中位数 `≥ 64 KiB`）用 `4 MiB` 簇（仍在 Brotli `lgwin=22` 4 MiB 窗口内），保障跨版本高去重率。
- **指纹资产宽限期（根治跨请求 404）**：
  - GC 保留期强制为 **`max(保留最近 3 个快照, 保留时间 ≥ 48 小时)`**，严格大于 CDN `24h` TTL 与 `1h` `stale-if-error` 之和。
  - 当指纹静态资产（`/css/*`、`/js/*`、`/webfonts/*`、带哈希媒体）在刚切换的新快照中未命中时，自动回退查询 `recent_assets` 返回 `200 OK`。
- **只读 `.oink` 分发包（`oink.store/v1`）**：
  - 由 `oink build --versions -o site.oink` 生成：压实重排、`journal_mode=DELETE`、`VACUUM`、可选附带活跃线 FTS5，采用 **规范化逻辑清单 Ed25519 签名**（对排除 `signature` 的 `meta` 与排序后的 `(snapshot, path, object_hash)` 计算 SHA-256 存入 `meta['manifest_sha256']` 并签名于 `meta['signature']`，避开文件字节循环哈希）。

### 分范围 FTS5 搜索 {#search}

- **显式索引范围（`search.scope`）**：默认 `active-lines`（所有未归档大版本线），可选 `default-only` 或 `all`。在 `pgdoc-cn` 上，索引 6 条活跃大版本线（PG 13–18，4,250 篇唯一文档）仅占 **`32.4 MiB`**（建索引 `5.1 s`），全站 `cache.db` + `search.db` 合计 **`~75–85 MiB`（稳在 `< 100 MiB` 内）**。
- **版本与语言严格隔离**：检索在索引层按 `(version_line, lang)` 过滤，不做跨全版本 Top-K 后过滤，防止高频词在当前版本返回空结果或中英文结果串味。
- **分词与章节粒度**：
  - Hugo 站点直接摄取 OINK 的 `offline-search-index.<lang>.json`（保留标题、`data-td-search-entry` 锚点与摘要）；`pgweb` 按标题切分章节。
  - FTS5 使用 `content=''` 与 `tokenize="unicode61 tokenchars '_-./:'"` 保留技术标识符（`work_mem`、`--baseURL`、`/pg/data`）；Go 预处理器输出重叠 CJK 二元组并将常见 SQL/JSON 操作符（`->>`、`::`、`@>`）映射为受控词元。
  - 验收采用固定的 **60 题 EN + ZH + 标识符/操作符评测集**（目标 Top-5 命中率 `≥ 90%`、p99 `< 25 ms`），不强求与浏览器端 922 行扫描引擎逐位同序。

### 服务、Cloudflare 缓存与更新 {#serving}

请求分发链：`/_oink/*` 端点 → `/versions/` 静态目录页 → 最长前缀匹配版本/别名（或默认版 / `root_redirect`）→ 固定当前快照 → 查 `entries` → 指纹资产回退 `recent_assets` → 多语言 `404` / `503`。

| 响应类型 | 浏览器 `Cache-Control` | Cloudflare `Cloudflare-CDN-Cache-Control` | 失效方式 |
| --- | --- | --- | --- |
| 指纹资产 | `public, max-age=31536000, immutable` | `max-age=31536000` | 内容哈希改名 |
| 稳定版 / 归档页 HTML | `public, max-age=300` + `ETag` | **`max-age=86400, stale-while-revalidate=600, stale-if-error=3600`** | 发布后批处理按前缀清除 |
| 移动分支 HTML（`devel`） | `public, max-age=60` + `ETag` | **`max-age=300, stale-while-revalidate=60, stale-if-error=1800`** | 每次发布按前缀清除 |
| `/_oink/versions.json` | `public, max-age=60` | `max-age=60, stale-while-revalidate=300, stale-if-error=3600` | 版本变更时单 URL 清除 |
| `/_oink/search`、`/where`、`/hit` | `private, no-store`（`/where` 为 `public, max-age=60`） | `no-store` | 不缓存 |
{.wide .expand}

- **Cloudflare Cache Rules 契约**：Cloudflare 默认不缓存 HTML，且 `Cache-Control` 中的 `s-maxage` 会使 Cloudflare 忽略 `stale-if-error`。改用 `Cloudflare-CDN-Cache-Control` 可在源站重启返回 502/503 时正常由边缘陈旧缓存兜底 1 小时。运维仅需添加一条 Cache Rule（排除 `/_oink/*`，设为 `Eligible for cache`，Edge TTL 选 **`Use cache-control header if present`**，严禁覆盖源站头）。清除客户端每次合并最多 100 个前缀并按 Free 套餐 `5 req/min` 速率自动防抖退避。
- **更新与防饿死队列**：支持 60s 轮询 `git fetch`、HMAC 校验 Webhook（`POST /_oink/hooks/<provider>`）与本地 bare 仓库 push 触发。默认并发 `1`，队列引入 **等待老化（aging）** 提权机制，确保低流量版本线不会被高频 `main` 提交饿死；同版本新提交合并覆盖排队中的旧任务。

### 无 Cookie 浏览量与混合应用边界 {#services}

- **浏览量（`/_oink/hit`，默认关闭）**：前端通过 `navigator.sendBeacon` 上报；服务端校验同源 `Origin` / `Sec-Fetch-Site`、过滤常见爬虫 UA，并用 Plausible 风格的每日轮换随机盐值哈希 `SHA256(daily_salt || host || ip || ua || path)` 在内存中当日去重（无 Cookie、不存 IP、盐值每 24 小时销毁），每分钟将增量落盘 `state.db` 按日汇总。
- **评论**：v1 继续使用 giscus，并由主题项 `C4` 增加跨版本统一的 `term` 映射。
- **`pgext` 与 `pg.center` 混合边界**：两者保持各自的 Go + PostgreSQL 动态服务，通过 `partial "css/bundle.html" "chrome"` 共享 OINK 视觉外观；文档路由可经反代挂给 `oink serve`，后续再提供只读 `oink/reader` Go 库供进程内挂载 `.oink` 归档。

### 配置 {#configuration}

两份文件职责分离：`hugo.yaml` 管页面外观与 `params.ui.*`；`oink.yaml`（`schema_version: oink.serve/v1`）管发布、版本、搜索范围、媒体目录与 CDN 清除；密钥一律来自环境变量。

```yaml {title="oink.yaml（产品文档示例）"}
schema_version: oink.serve/v1
origin: https://docs.pigsty.io
skin: latest                                     # 默认钉在最新稳定 tag，而非移动的 main

versions:
  tags: '^v(?P<line>\d+\.\d+)\.(?P<patch>\d+)$'
  branches: { devel: main }
  default: latest
  url: '/v{label}/'
  archived: ['< 3.0']
  frozen:
    '2.7': ./archives/v2.7.oink

search:
  enable: true
  scope: active-lines

page_views:
  enable: false

cdn:
  provider: cloudflare                           # OINK_CF_API_TOKEN、OINK_CF_ZONE_ID

media:
  - url: /media/
    dir: /srv/media
```

```yaml {title="oink.yaml（pgdoc-cn，560 版 HTML 语料示例）"}
schema_version: oink.serve/v1
origin: https://pgsql.cc
root_redirect: /docs/current/

versions:
  renderer: { type: html, profile: pgweb }
  tags: '^v(?P<line>\d+(?:\.\d+)??)\.(?P<patch>\d+)$'
  releases: true
  branches: { devel: master }
  aliases: { current: latest }
  url: '/docs/{label}/'
  archived: ['< 15']

search:
  enable: true
  scope: active-lines
```

### 输出、无障碍与安全边界 {#boundaries}

- **输出与渐进增强**：无 JS 时 HTML 正文与导航完整，版本控件退化为指向 `/versions/` 静态目录页的普通链接；Print、Markdown 与 LLMS 按版本产出；RSS 与 `sitemap.xml` 仅来自默认版本。
- **无障碍与本地化**：所有新增可见字符串（`503`、`prerelease` 横幅、`/versions/` 目录、404 版本提示、版本搜索范围）须原生翻译进全部 32 个语言文件，并通过文档站 axe 无障碍套件。
- **管理面与指标隔离**：管理命令仅通过模式为 `0600` 的 `<data-dir>/oink.sock` 通信；Prometheus `/metrics` **仅** 挂在 `oink.sock` 或独立回环端口（`--metrics-listen 127.0.0.1:9091`），绝不暴露在公网反代 HTTP 端口上。
- **安全默认**：Hugo 子进程默认覆盖 `security.exec.allow: []` 并剔除宿主机密钥环境变量；CSP 与 OINK 启动脚本兼容且不放开任意内联执行。

## 与主题的协调 {#theme-coordination}

取消服务端 HTML 槽位拼接、账号与自建评论后，主题侧改动收窄为 6 项小而低耦合的变更（`C1–C6`），以下路径均相对主题仓库根目录。

### 主题改动清单（C1–C6） {#theme-changes}

| 编号 | 改动内容 | 涉及路径 | 阶段 |
| --- | --- | --- | --- |
| **C1** | 用缓存 `path → index` 映射消除 `pager-state.html` 的 O(N²) 线性扫描；`sidebar-nav.js` 改用 `window.location.pathname` 定位当前侧栏行，不再读取 `link[rel="canonical"]` | `layouts/_partials/pager-state.html`、`assets/js/sidebar-nav.js` | M1 |
| **C2** | `404.html` 输出 `noindex`；新增全 32 语言 `503`（构建中）模板；所有错误页加 `data-td-no-history`，`history.js` 统一跳过记录 | `layouts/404.html`、`layouts/_partials/head.html`、`assets/js/history.js`、`i18n/*.yaml` | M1 |
| **C3** | 新增构建级 `oink_managed_seo` 开关，允许非默认版本省略 HTML `canonical` 与 `hreflang`（交由 HTTP 头控制）；去掉同站归档横幅的 `target="_blank"` 并新增 32 语言 `prerelease` 横幅；支持配置站点根级本地存储范围（剔除版本前缀、保留部署子路径围栏） | `layouts/_partials/seo-alternates.html`、`layouts/_partials/version-banner.html`、`layouts/_partials/scripts.html`、`layouts/_partials/shell/history-dialog.html` | M1 |
| **C4** | 新增按需加载的 `js/chunks/oink-versions.js`，从 `/_oink/versions.json` 填充顶栏/抽屉/底栏版本菜单、命令面板 `switch_version`（自动拼接当前页面路径）与归档/预发布横幅，无 JS 时保留指向 `/versions/` 的静态链接；404 页拉取 `/_oink/where`；为 `giscus.html` 增加跨版本 `term` 开关 | `layouts/_partials/navbar.html`、`layouts/_partials/actions/context.html`、`layouts/_partials/giscus.html`、`assets/js/` | M1 |
| **C5** | 重构 `command-palette.js` 查询管线支持可选异步远程搜索（`/_oink/search`，含防抖、`AbortController` 与版本范围切换），未配置时零网络请求 | `assets/js/command-palette.js`、`layouts/_partials/shell/search-dialog.html` | M2 |
| **C6** | 提供极简语料壳页布局（单正文槽 + 导航 JSON 挂点）与 `.td-corpus-pgweb` 纯 CSS 适配层，供外部 HTML 语料复用 OINK 外观 | `layouts/`、`assets/css/td/` | M2 |
{.wide .expand}

（非阻塞的主题顺手优化：在主题仓库 `tests/` 下增加空 `tests/go.mod`，可将 `79 MB` 回归测试夹具排除出 Go module zip，大幅加速消费者拉取。）

### 流程协调 {#theme-process}

- **独立发版**：由于 `oink` 不内嵌 Hugo 也不强制在主题根放 `embed.go`，主题与 `oink` 二进制保持完全独立发版。
- **契约归属**：`/_oink/versions.json` 结构、`/_oink/search` 响应格式与 `C6` 语料壳契约写入双语设计契约并显式标版本号。
- **检查器**：`oink` 的 Go 测试覆盖纯 Hugo 一致性、`pgdoc-cn` 体积与延迟、`kill -9` 恢复、资产宽限期、HTTP SEO 头与 `exec` 隔离；主题侧由 `check-shell.py`、`check-goldens.py`、`check-i18n.py` 与文档站 Playwright 套件回归验证。

## 兼容与迁移 {#compatibility}

- **不用 `oink` 的站点零影响**。主题仓库保持纯模板、CSS、JS 与 i18n，不含任何服务端代码。
- **既有 `params.versions` 多站点部署可照常保留**。迁移至 `oink serve` 后直接切到 `/_oink/versions.json`，无需修改历史 tag。
- **退役 `oink-cli`**。提案被接受后，[CLI 契约](/zh/docs/design/decisions/cli/)标为已取代并归档 `pgsty/oink-cli`；断链与译文检查迁入 `oink check`，废弃无用户的 `oink.result/v1` 与 `oink.policy/v1`（新配置使用 `schema_version: oink.serve/v1`）。
- **Crib 兼容**。既有 `.crib` 格式不变；Crib 直接用系统自带 `libsqlite3` 与 `COMPRESSION_BROTLI` 读取 `.oink`（`oink.store/v1`），零新增第三方依赖。

## 实现与检查计划 {#implementation}

新建干净的 Go 仓库（`pgsty/oink-server`，产出 `oink` 二进制），包结构划分：`hugoexec`（官方 Hugo 解析、SHA-256 自动缓存、隔离运行器与 RSS 监控）、`gitsrc`（ref 解析、worktree 物化与 `cat-file --batch` 流式读取）、`corpus/pgweb`、`store`（`cache.db`、Brotli 簇、`.oink` 压实与 Ed25519 清单签名）、`search`（`search.db` 分范围 FTS5 与分词）、`serve`（路由、HTTP SEO/CDN 头、Cloudflare 批处理清除与 `recent_assets` 回退）、`pv`（日盐内存去重计数与 `state.db`）与 `admin`（`0600` Unix socket 与 `VACUUM INTO` 备份）。

### 里程碑 {#milestones}

| 里程碑 | 预计周期 | 范围 | 出口证据 |
| --- | --- | --- | --- |
| **M0 轻量开发与校验** | 2 周 | `oink`（`dev`、`build`、`check`、`versions`、`hugo`）；官方 Hugo 自动缓存与 SHA-256 校验；LiveReload WebSocket 代理；`ncruces` vs `mattn` SQLite 基准 | 无预装 Hugo/Go 的干净机器运行 `oink` 实时预览 `oink.pgsty.com` 与 `pigsty.io`；`oink build` 与同版纯 Hugo 逐字节一致 |
| **M1 Hugo 多版本服务** | 3 周 | `oink serve`、`oink.yaml (v1)`、`oink freeze`、双轨生命周期、`cache.db`（Brotli 簇 + 48h `recent_assets` 宽限期）、原子切换、`status`/`rebuild`/`rollback`/`backup`、HTTP SEO 与 Cloudflare 头、主题 **C1–C4** | 双语站（含 5+ tag、1 个冻结跨代旧版与移动 `devel`）上线；发新 tag 零旧版重编；坏提交/OOM/`kill -9` 不中断服务；旧 HTML 拉旧指纹 CSS 返回 `200`；回滚 `< 1 s`；中英与 axe 检查通过 |
| **M2 `pgdoc-cn` 560 版与范围搜索** | 2–3 周 | `pgweb` 导入器、主题 **C5–C6**、`search.db`（活跃大版本线 FTS5 + CJK 二元组 + 标识符/操作符）、60 题基准集 | `pgdoc-cn` 全部 560 版可达；`cache.db` + 6 活跃线 `search.db` 总计 **`< 100 MiB`**；冷启动 `< 2 s`；命中 p99 `< 5 ms`，解压 `< 15 ms`；常驻内存 `< 512 MiB`；60 题 Top-5 命中 `≥ 90%` |
| **M3 `.oink` 包、Crib 与浏览量** | 2 周 | 压实导出 `.oink`（`brotli -q 9`）、Ed25519 清单签名验证、`oink serve x.oink`、Crib 原生读取（`libsqlite3` + `COMPRESSION_BROTLI`）、日盐 `/_oink/hit` 浏览量 | 签名 `.oink` 回环服务与源站逐字节一致；Crib 零第三方依赖打开全部 560 版 `pgdoc-cn`；PV 同 IP 刷新去重且不落盘任何 IP |
{.wide .expand}

### 验收标准 {#acceptance}

1. **发新版零重编**：在 M1 站点推送新 tag `v3.8.0` 后，日志证实仅触发 `v3.8.0` 一次构建，旧版本零重编，`/_oink/versions.json` 更新后旧页面客户端菜单自动出现 `v3.8.0` 并支持同页跳转。
2. **跨请求无撕裂**：连续发布 4 个改 CSS 的提交并运行 GC（48h 宽限期内），持有旧 HTML 的客户端请求旧指纹 CSS 仍返回 `200 OK`。
3. **韧性与内存隔离**：设置低 `build_memory_limit` 触发 RSS watchdog `SIGKILL` 子进程组时主服务不受影响；写入 `cache.db` 中途 `kill -9` 重启后自动清理残缺快照与孤儿簇；`oink rollback` 1 秒内生效。
4. **`pgdoc-cn` 规模与性能**：全部 560 版可达，`cache.db` + 6 活跃线 `search.db` 总计 `< 100 MiB`；冷启动 `< 2 s`；p99 `< 5 ms`（热命中）/ `< 15 ms`（簇解码）；60 题 EN/ZH/标识符评测集 Top-5 命中 `≥ 90%` 且 p99 `< 25 ms`。
5. **SEO 与安全验证**：默认版自指 canonical + `hreflang`；非默认大版本线仅发 HTTP `Link: rel="canonical"` 且无冲突 HTML canonical/`hreflang`；小版本与 `devel` 仅发 `X-Robots-Tag: noindex, follow`；`/v{default}/x` 返回 `302`；含 `security.exec` 的仓库默认被拒；`oink.sock` 为 `0600`；公网端口访问 `/_oink/metrics` 返回 `404`。
6. **离线包回环**：`oink build --versions -o x.oink` 与 `oink serve x.oink` 通过 Ed25519 验签且每个 URL 与原站逐字节一致。

## 风险 {#risks}

| 风险 | 对策 |
| --- | --- |
| 无 JS 时看不到交互式版本下拉菜单 | 页面保留静态 `<a href="/versions/">` 指向服务端渲染的完整版本目录页；SEO 完全靠 HTTP 头保障 |
| 维护者跨越破坏性主题升级前忘记冻结旧版本线 | `oink check --versions` 在升级前扫描所有活跃版本并列出需先执行 `oink freeze` 的清单 |
| Cloudflare Cache Rule 误配或触发 Free 套餐清除限流（`5 req/min`） | 提供标准 Respect-Origin 规则模板与 `oink verify-cdn`；清除器按最多 100 前缀合批并限速退避 |
| 单核小 VPS 后台构建抢占线上响应 | 构建默认并发 `1` + `nice`/`ionice` + `GOMEMLIMIT` + RSS watchdog，边缘流量由 Cloudflare 吸收（`stale-if-error=3600`） |
| `pgweb` 横跨 25 年（PG 6.0–20devel）的 HTML 边缘差异 | M2 在全部 560 个真实 `pgdoc-cn` / `pgdoc-en` tag 上跑自动化回归验证 |

## 备选方案 {#alternatives}

| 方案 | 结论 |
| --- | --- |
| 逐版本静态构建部署到 Cloudflare Pages（`mike` / Read the Docs 模式） | `mike` 与 RTD 已使用客户端 `versions.json`（无需全量重编），适合少量版本（本方案通过 `oink build --versions` 支持）；但 560 版 `pgdoc-cn`（`529k` 文件、`6.15 GB`）超出 Pages 20k/100k 文件上限且存储爆炸 |
| Cloudflare R2 + Workers + D1 | 虽免自建源站，但 529k 条目清单与全文检索使用 D1 费用过高；自托管 `oink` + 本地 SQLite + Cloudflare 免费 CDN 成本固定且离线同构 |
| 在二进制中直接 `import github.com/gohugoio/hugo/commands` | 耦合无稳定性承诺的 Hugo 内部包、二进制膨胀至 `130–145 MB` 且每次升级 Hugo 都必须重编 `oink`；解耦调度官方 Hugo 更干净轻量 |
| 服务端 HTML 字节偏移插槽拼接（v1 草案第二阶段） | 与 `version_menu_pagelinks` 及每页 canonical 冲突、引发跨版本缓存雪崩并使主题改动翻倍；客户端 `versions.json` + HTTP SEO 头简洁得多 |
| Kiwix / ZIM 或 `docs.rs`（S3 + PostgreSQL） | ZIM 是优秀的只读离线簇归档参照，但 SQLite + Brotli 免去自写二进制解析器（Apple 原生自带 `libsqlite3` + `COMPRESSION_BROTLI`）；`docs.rs` 面向 TB 级容器构建集群，对单仓库文档过重 |
| Hugo 原生 `[versions]` 维度（v0.153+） | 单次构建承载全版本，内存与时间随“版本数 × 页数”增长，560 版不可行；仅适合少量版本的纯静态站，归属主题路线图 R2 |

## 已落定的架构决策 {#decisions}

此前待决的架构分歧在 v2 基线中已全部拍板落定：

1. **解耦官方 Hugo 二进制**（放弃导入 `gohugoio/hugo/commands`）：`oink` 保持 `~20 MB`，独立升级 Hugo，无依赖污染。
2. **零服务端 HTML 拼接（`/_oink/versions.json` + HTTP `Link` / `X-Robots-Tag` 响应头）**：取消 Stage-2 槽位拼接，发新版零旧版重建，主题改动从 12 项减至 6 项。
3. **双轨版本生命周期（`mode: build` + `oink freeze`）**：活跃线随版本保留 `data/` 与 `static/` 并共享稳定 release tag 皮肤；跨破坏性退役的历史版本冻结归档，严守零兼容层原则。
4. **`oink.store/v1` 唯一必选 Codec 锁定为标准 RFC 7932 Brotli（`lgwin=22`）**：实测在 `pgdoc-cn` 1 MiB 簇上压缩率优于 `zstd -15`（`42.2–46.6×`）、解码 p99 `< 0.8 ms`，Go 端纯 Go 无 CGO，Crib 端由 Apple `COMPRESSION_BROTLI` 原生支持、零第三方依赖。
5. **分范围 `search.db`（默认 `active-lines`）**：FTS5 与 `cache.db` 物理分离并默认索引活跃大版本线（PG 13–18 仅 `32.4 MiB`），确保 `pgdoc-cn` 全站稳在 `< 100 MiB`。
6. **新建独立仓库 `pgsty/oink-server` 并显式版本化 `oink.yaml`（`oink.serve/v1`）**：彻底归档 `pgsty/oink-cli`，不背负废弃的 `oink.result/v1` 历史。
7. **v1 暂缓 ACL / 账号 / 自建评论，并保持 `pgext` / `pg.center` 专用 Go+PG 应用独立**：收敛核心范围，约 9–10 周交付 `M0–M3`。

## 决策记录 {#decision-log}

| 日期 | 记录 |
| --- | --- |
| 2026-11-27 | 所有者提出在线文档形态诉求：多版本（含 500+ PG 手册）、搜索、浏览量、评论、覆盖 `pgext` 与 `pg.center`，首选 Cloudflare |
| 2026-11-28 | 起草 v1 提案（内嵌 Hugo CLI、第二阶段 HTML 插槽拼接、zstd SQLite 存储、全量 FTS5、账号/ACL/评论） |
| 2026-11-28 | 完成对抗性评审与本机 `pgdoc-cn`、`pigsty.io`、`pgext.cloud`、`pg.center` 实测，暴露全量 560 版 FTS5 超 `473 MiB`、插槽与同页切换/每页 canonical 冲突、仅 `content/` 随版本破坏 `data/`/`static/` 与已删 shortcode、`RLIMIT_AS` 击溃 Go 子进程、`s-maxage` 屏蔽 Cloudflare `stale-if-error` 等问题，并实测确认 Brotli 在压缩率与 Apple 原生解码上均优于 zstd |
| 2026-11-28 | 所有者确认自托管本地 SQLite + Cloudflare 免费 CDN（不用 D1）、v1 暂不做 ACL，并授权敲定其余架构决策；重写为 v2 提案 |
