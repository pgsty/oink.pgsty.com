---
title: 设计研究
linkTitle: 研究
description: 支撑 OINK 设计决策的带日期实验与消费站证据记录。
weight: 70
icon: fa-solid fa-flask
no_list: true
cascade:
  search_boost: 0.35
search_keywords: [设计研究, 证据, 实验, 消费站盘点, Hugo]
design_kind: research-index
design_status: active
---

> [!NOTE] 带日期的研究记录
> 研究记录保存特定实验的测量结果、输入与工具版本。当前行为以 [Design 契约](/zh/docs/design/)与[工具链契约](/zh/docs/design/architecture/#hugo-toolchain)为准。

只有其他维护者能够检查方法、理解范围并复现相关检查时，研究才适合进入公开 Design 内容树。
请勿将原始 Agent 对话、临时构建日志和本机绝对路径写入研究记录。

## 研究地图 {#research-map}

| 记录                                                                        | 证据                                                                   |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| [Goldmark 块属性](/zh/docs/design/research/goldmark-attributes/)            | 该研究记录的历史 Hugo 版本上，渲染钩子能看到什么，以及 CommonMark 容器的边界 |
| [消费站与迁移证据](/zh/docs/design/research/consumer-evidence/)             | 带日期的语料盘点与确定性 Book 迁移结果                                 |
| [2026-08-26 全面审查](/zh/docs/design/research/2026-08-26-comprehensive-review/) | 实现、配置、输出、安全、测试、性能与文档审查                           |
| [2026-09-19 社区 Issue 与 PR 调研](/zh/docs/design/research/2026-09-19-upstream-review/) | 侧栏、焦点与搜索反馈的复现、PR 接收建议和解决方案 |
| [2026-09-20 OINK 1.1 发布审查](/zh/docs/design/research/2026-09-20-release-review/) | 五项运行时修复、文档准备、验证证据与发布边界 |
| [2026-09-29 CLI 验收快照](/zh/docs/design/research/2026-09-29-cli-acceptance/) | 本地 CLI 候选已执行的 Starter、真实站点、离线、升级及可复现归档检查 |
| [视觉预设验收，2026-10-05](/zh/docs/design/research/2026-10-05-visual-presets-acceptance/) | Paper/Slate 本地实现、真实输出与有范围说明的浏览器证据 |
| [Ink 与 Terminal 实验，2026-10-05](/zh/docs/design/research/2026-10-05-ink-terminal-experiment/) | 显式实验预设、设计取舍与真实站点验证 |
| [OINK 1.2 发布前审查，2026-10-05](/zh/docs/design/research/2026-10-05-v1-2-release-review/) | 本地候选版本最终检查、清理、本地资源、兼容性与发布边界 |
| [CLI 维护验收，2026-10-03](/zh/docs/design/research/2026-10-03-cli-maintenance-acceptance/) | 历史 R1–R8 与 A18 的源码绑定运行时及归档证据 |
| [主题评审，2026-10-13](/zh/docs/design/research/2026-10-13-theme-review/) | 输出与交互缺陷复现、修复及本地验证范围 |
| [组件精修验证，2026-10-25](/zh/docs/design/research/2026-10-25-component-refinement/) | 最终组件验收、409 项 Chromium 测试、针对三个引擎的视觉复核、CSS／JS 体积对照，以及单独记录的画廊基线失败 |
| [文档对照研究，2026-10-29](/zh/docs/design/research/2026-10-29-document-comparison/) | 支撑[译文对照决策](/zh/docs/design/decisions/document-comparison/)的带日期源码研究；属于历史记录，不是已发布契约 |
| [审查修复，2026-11-06](/zh/docs/design/research/2026-11-06-review-repairs/) | v1.5.0 缺陷复现、本轮开发修复、验证及剩余工作 |
| [OINK 1.5.1 发布就绪审查，2026-11-06](/zh/docs/design/research/2026-11-06-v1-5-1-release-review/) | 三个已修复的候选版本回归、归属检查、浏览器验收、出版证据与发布关卡 |
| [依赖升级验收，2026-11-11](/zh/docs/design/research/2026-11-11-dependency-acceptance/) | 依赖迁移、交互与故障回退修复、三个引擎验收及发布边界 |
| [主题架构复审，2026-11-30](/zh/docs/design/research/2026-11-30-architecture-review/) | 模块与状态归属、各批重构证据及剩余决策 |
| [地图底图选型，2026-12-01](/zh/docs/design/research/2026-12-01-map-basemaps/) | 两篇上线阅读页的用图需求、区域栅格交付，以及 PR #61 的矢量绘制与故障表现 |
| [缺口排查，2026-12-02](/zh/docs/design/research/2026-12-02-gap-review/) | 两个站点的构建成本与页面体积、尚未采用的 Hugo 与 Docsy 能力，以及主题源码中读者、版本、搜索、Agent 与 SEO 方面的缺口 |
| [多版本手册的搜索收录，2026-12-04](/zh/docs/design/research/2026-12-04-versioned-documentation-seo/) | 17 个归档版的收录信号、三家文档站的做法，以及选择规范 URL 的依据 |
| [OINK 1.9.0 候选验收，2026-12-05](/zh/docs/design/research/2026-12-05-v1-9-0-acceptance/) | 自 v1.8.0 起的修复、跨平台验收、整站构建成本与发布条件 |

## 发布规则 {#publication-rules}

研究记录需说明日期、输入、相关版本、方法、结果与已知范围，容易变化的数字明确标为快照。
涉及外部框架的比较，公开前应依据一手资料核验，并提炼出直接影响 OINK 的结论。

研究结果成为稳定产品选择后，从已接受的[决策](/zh/docs/design/decisions/)链接它；如果它提出的
行为尚不存在，则把设计问题放入[提案](/zh/docs/design/proposals/)。
