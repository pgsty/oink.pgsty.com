---
title: 设计提案与 PRD
linkTitle: 提案
description: 查阅正在评估的 OINK 产品需求与设计草案，以及每项提案的范围。
weight: 80
icon: fa-solid fa-compass-drafting
no_list: true
cascade:
  search_boost: 0.35
search_keywords: [提案, PRD, 设计草案, 路线图, RFC]
design_kind: proposal-index
design_status: active
---

> [!WARNING] 非规范性材料
> 提案描述的行为可能尚不存在。当前行为由契约、已接受决策、实现与归属检查器定义。不能把提案
> 当作配置参考。

本栏目是 OINK 产品需求文档、RFC 风格设计与未决维护者提案的唯一正本位置。不要在主题仓库或
文档仓库中另建本地 `plan/`、`plans/`、`proposal/` 或其它并行设计树。

## 当前提案 {#active-proposals}

| 提案                                                             | 当前边界                                                               |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------- |
| [去掉 Lunr 的本地搜索](/zh/docs/design/proposals/local-search-engine/) | 已接受并纳入 v1.6.0。三个阶段均随 v1.6.0 交付（BM25 与中日韩二元组扫描引擎、大索引拆分与正文分级加载、参数条目检索），规范行为已移入 [Shell](/zh/docs/design/shell/#search-engine) 与[组件](/zh/docs/design/components/#steps-cards-fields-and-tables)契约；待定调优项与未来的数据库后端仍为非规范性材料 |
| [反向链接与知识图谱](/zh/docs/design/proposals/knowledge-graph/) | G1（静态反向链接）已接受，已在主题 main 分支实现，随 OINK 0.8.0 发布；局部与全站图谱（G2/G3）保持草案 |
| [媒体收敛](/zh/docs/design/proposals/media-convergence/)         | 部分已实现；media-result 契约与 Landing 资源元数据已交付，M3 决议为原生图片处理，退役（M4）保持开放 |
| [主题路线图：Sass 出口与下一阶段产品](/zh/docs/design/proposals/theme-roadmap/) | R1–R3 保持草案，起草于 2026-11-21。R0 已接受并纳入 v1.6.0：样式表改为由 Hugo 拼装的纯 CSS，不再有编译器，SCSS 钩子退役，Bootstrap JS 移除；其余阶段均未被接受。为脱离 Hugo 已移除的 LibSass、读者侧小缺口、版本生命周期和静态 API 参考排定顺序 |
| [内容组件扩展](/zh/docs/design/proposals/content-components-expansion/) | 已在 v1.7.0 接受并交付。六个组件——[Timeline](/zh/docs/design/proposals/component-timeline/)、[Update](/zh/docs/design/proposals/component-update/)、[社交帖子](/zh/docs/design/proposals/component-social/)、[Video](/zh/docs/design/proposals/component-video/)、[Audio](/zh/docs/design/proposals/component-audio/) 与 [Map](/zh/docs/design/proposals/component-map/)——将组件目录由 21 个扩充至 27 个，不新增 shortcode（帖子引用在 v1.8.0 采用 `> [!SOCIAL]` 提示块），只新增一个围栏（`map`）并扩展图片、引用与标题渲染钩子；规范行为已移入[组件](/zh/docs/design/components/#timeline-media-social-and-maps)与[架构](/zh/docs/design/architecture/#configuration-and-diagnostics)契约 |
| [OINK CLI 与下一阶段产品路线](/zh/docs/design/proposals/oink-cli-roadmap/) | 独立 Go 仓库与首期边界已接受，本地 CLI 候选已实现、尚未公开发布；后续主题、迁移、采用、版本管理、OpenAPI 与平台阶段保持提案 |
| [视觉预设与外观切换](/zh/docs/design/proposals/visual-presets/) | Paper/Slate 随 v1.2.0 发布，全部六套预设（`paper`、`slate`、`github`、`ink`、`news`、`terminal`）随 v1.8.0 交付（见 [Ink 与 Terminal 稳定化](/zh/docs/design/proposals/ink-terminal-stabilization/)）；GitHub、Ink、News 与 Terminal 仍为显式启用项；当前行为与证据见已接受决策和带日期验收记录 |
| [Ink 与 News：写本与印本](/zh/docs/design/proposals/ink-news-presets/) | 2026-11-28 起草，主体随 OINK v1.8.0 实现并发布。Ink 为书写风格（楷体与仿宋、Palatino、正文字重的标题、墨与朱两种墨），News 为出版风格（新闻纸、规线、一种专色），暗色为绀纸金字与暗房；日文与韩文字体栈、眉题与 Blog 列表分栏仍未实现 |
| [oink：预览与多版本服务](/zh/docs/design/proposals/oink-serve/) | PRD 草案（v2 重构版），2026-11-28。轻量化 `oink` 二进制调度官方 Hugo，提供本地预览、前置 Cloudflare CDN 的 Git 感知多版本服务（含 `oink freeze` 跨代归档、客户端 `versions.json`、HTTP SEO 头、分范围 SQLite FTS5 与面向 Crib 的 Brotli `.oink` 离线包）；ACL/账号/评论暂缓；被接受时取代 CLI 契约；尚未实现 |
| [Spec 看板：与 GitHub 对齐的 Markdown issue](/zh/docs/design/proposals/spec-boards/) | PRD 草案第二版，2026-12-03。新增 `spec` 内容类型，把 GitHub 风格的 issue 保存为带编号的 Markdown 文件：front matter 沿用 GitHub 的七个 issue 状态及其类别、issue 类型、issue 字段、九个默认标签、里程碑、子 issue、依赖与 issue 模板。固定的看板目录布局把 RULE、ARCH 等文档放在顶层，全部 issue 平铺在一个 `issues/` 目录；四位编号前缀在创建时、每次构建时检查，也可在合并前检查。看板、表格、路线图视图在构建时生成。本 Design 栏目计划成为第一个看板（42 条编号记录）；尚未实现 |
| [角色：受众空间、角色切换与版本对照](/zh/docs/design/proposals/roles/) | 已接受（2026-12-04 v2 修订版），本地候选实现待发布。Hugo 原生角色作为自治的受众空间：矩阵空站点自动退出菜单并重定向到空间入口，`params.ui.roles` 配置显示名称、公开列出与索引策略（含自动清空 `sitemap.xml`），`C` 循环切换空间，跨角色链接支持显式 `/<role>/` 与默认空间回退并对未公开空间泄露告警，菜单/命令/链接/`versions` 支持前置 `roles` 过滤，搜索索引与未公开空间的浏览历史严格限制在角色前缀内，`V` 在双栏视图中打开版本对照并提供联动的版本与语言菜单；`oink-cli` 挂载校验后续跟进 |
| [语言建议条：用读者的语言提示本页译文](/zh/docs/design/proposals/language-suggestion/) | PRD 草案，2026-12-04；尚未实现。浏览器首选语言与当前页面不同、且本页有该语言译文时，在正文顶部首帧给出一条用该语言书写、可关闭的建议，不产生布局位移。不跳转、不联网、不设 cookie；关闭后该语言在同一源内 365 天不再建议，读者的显式语言选择优先。附 Apple、GitHub Docs、MDN、Microsoft Learn、Google Cloud 与 Shopify 的做法对比；六项待定决策，包括是否默认开启 |

组件精修、统一图表阅读与本地搜索改进已随 1.4.0 发布，现归入[已接受决策](/zh/docs/design/decisions/)。译文对照随 1.5.0 发布，记录为[已接受决策](/zh/docs/design/decisions/document-comparison/)，草案已退役。

表格阅读草案也已退役：[接受的决策](/zh/docs/design/decisions/large-table-reading/)
与[组件契约](/zh/docs/design/components/#table-reading)定义缩小范围后随 OINK 1.4.0 发布的
`.expand` 行为。

Agent 批量索引提案已在输出交付后退役。稳定行为现在归属
[架构](/zh/docs/design/architecture/#outputs-and-runtime)，用户步骤归属
[Agent 就绪输出](/zh/docs/customize/agents/)。Book 出版提案也在 `BookManifest` 与 EPUB/PDF
工具交付后退役。稳定行为归属[架构](/zh/docs/design/architecture/#outputs-and-runtime)与
[创作书籍](/zh/docs/write/book/#print)，带日期的下游采纳证据归属
[消费站证据](/zh/docs/design/research/consumer-evidence/#publication-adoption)。剩余的消费站采纳工作
不会让上游设计提案继续保持活动状态。两份提案草案均由 Git 历史保存。

生成式配置 Schema 提案已按生命周期退役：行为的规范位置是[配置总览](/zh/docs/customize/config/#editor-schema)，
长期理由进入[生成式配置 Schema 决策](/zh/docs/design/decisions/config-schema/)，草案原文由 Git 历史保存。

## CLI 工作区与适配器 {#cli-maintenance-candidate}

显式 workspace 与可选适配器保留在当前收缩后的 CLI 中。
[当前契约](/zh/docs/design/decisions/cli/#workspace-registry)定义命令边界，
[R1–R8/A18 记录](/zh/docs/design/research/2026-10-03-cli-maintenance-acceptance/)保留历史验收证据。
有限维护路线已退出活动导航。

## 新 PRD 放在哪里 {#where-a-new-prd-goes}

创建一份英文主页面及其简体中文对页：

```text
content/docs/design/proposals/<slug>.md
content/docs/design/proposals/<slug>.zh.md
```

两份文件都使用显式、稳定的英文标题 ID。中文页面中的代码、键、路径、版本与 API 名称保持原样。
提案开头要有可见的草案状态，并包含：

1. 状态、负责人、日期和受影响契约面；
2. 背景与证据；
3. 目标与明确非目标；
4. 提议行为，以及输出、无障碍、安全边界；
5. 兼容与迁移影响；
6. 实现与归属检查器计划；
7. 验收标准与待决问题；
8. 记录提案自身变化的决策日志。

大型实验可以在 [`../research/`](/zh/docs/design/research/) 下增加带日期的页面；临时日志与生成
产物不进入 Hugo 内容，也不进入 Git。

## 生命周期 {#lifecycle}

```text
草案提案
    ├── 拒绝或被替代 → 从活动树移除，由 Git 历史保存
    └── 接受
          ├── 实现与归属检查器
          ├── 受影响的中英文契约
          ├── 理由具有长期价值时新增已接受 Design 决策
          └── 相关受众需要时更新变更记录、迁移与用户文档
```

提案被接受后不会自动成为第二份契约。稳定行为进入归属契约，稳定理由进入 Decisions，用户步骤进入
相关指南，然后把提案退出活动导航。

## 评审门禁 {#review-gate}

实施前，评审者确认提案没有重复已有外壳、resolver、组件族或数据权威。实施期间，如果设计改变，
先更新这份双语提案，不能让代码悄悄漂移。验收至少覆盖主题的最窄归属检查、真实文档站、渲染后的
中英文、相关输出、无障碍与响应式检查。

## 只读 Studio 候选 {#cli-studio-candidate}

2026-10-04 当前 CLI 移除 Studio。使用 `oink dev`、普通编辑器与
`inspect`/`check` 结构化报告。[R7 记录](/zh/docs/design/research/2026-10-03-cli-maintenance-acceptance-r6-r8/#r7)
保留此前浏览器实现的历史验收。

## 受审阅编辑 {#cli-editing-candidate}

当前 CLI 移除通用源码编辑，保留受保护的 `new`、`move`、审阅记录与基线计划。
旧编辑计划会被拒绝。[R8 记录](/zh/docs/design/research/2026-10-03-cli-maintenance-acceptance-r6-r8/#r8)
继续作为历史证据，不是当前命令 API。
