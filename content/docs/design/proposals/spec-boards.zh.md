---
title: "Spec 看板：与 GitHub 对齐的 Markdown issue"
linkTitle: Spec 看板
description: PRD 草案：Spec 看板是一种内容类型，把 GitHub 风格的 issue 保存为固定目录布局中带编号的 Markdown 文件。状态、类型、字段、标签、里程碑、子 issue 与依赖都与 GitHub 对齐，视图在构建时生成，编号有强制约束，OINK Design 栏目是第一个看板。
weight: 32
icon: fa-solid fa-table-columns
search_keywords: [spec, 看板, kanban, board, issue, GitHub Issues, GitHub Projects, issue 状态, issue 编号, 目录布局, FHS, 路线图, PRD]
design_kind: proposal
design_status: draft
proposal_date: 2026-12-03
---

> [!WARNING] 草案，2026-12-03
> 本提案描述的行为尚不存在，不能当作配置参考。当前行为以
> [Shell](/zh/docs/design/shell/)与[架构](/zh/docs/design/architecture/)契约为准。

| 记录 | 内容 |
| --- | --- |
| 状态 | PRD 草案第二版，2026-12-03；尚未接受，尚未实现 |
| 负责人 | OINK 维护者 |
| 负责人已作的决定 | 工作名称为 `spec`；内置 GitHub 的九个默认标签；OINK Design 栏目成为第一个看板（见[决策日志](#decision-log)） |
| 对齐基线 | GitHub Issues 截至 2026-12-03 的文档：issue 状态（2026-11-23 起公开预览）、issue 类型、issue 字段、子 issue、issue 依赖与 issue 模板；仓库看板，以及 GitHub Projects 的表格、看板、路线图三种布局 |
| 形态 | 属于文档类型族的 `spec` 内容类型，在共享阅读外壳中渲染。看板可以是顶层 section，也可以是 docs 树中的一个 section |
| 新增公共 API | 内容类型 `spec`；看板目录布局及其保留目录 `issues/` 与 `templates/`；issue 编号规则；issue 的 front matter 键（见[映射](#mapping)）；`params.ui.spec` 与看板的 `spec` 映射；按需启用的输出格式 `SPECJSON`；archetype `spec` 与 `spec-board` |
| 运行时 | 不需要；视图标签页、表格排序和依赖当前日期的提示由一个可选 chunk 提供 |
| 受影响契约 | [Shell](/zh/docs/design/shell/)、[架构 · 输出与运行时](/zh/docs/design/architecture/#outputs-and-runtime)、配置参考、生成的 front matter 与站点参数 Schema、全部 32 个语言文件，以及本 Design 栏目自身的结构 |
| 相关 | [oink serve](/zh/docs/design/proposals/oink-serve/)（以后从浏览器写回）、[OINK CLI 路线](/zh/docs/design/proposals/oink-cli-roadmap/)（spec 子命令）、[知识图谱 G1](/zh/docs/design/proposals/knowledge-graph/)（反向链接充当“被提及”） |

## 概要 {#summary}

Spec 看板是一个由 Markdown 文件组成的 section，读起来像 GitHub 仓库的 issue。它只有一种固定布局：看板页和固定文档在顶层，所有 issue 平铺在一个 `issues/` 目录里，issue 模板放在 `templates/`。issue 的编号就是文件名开头的四位数字，front matter 使用 GitHub 的字段名：`status`、`labels`、`assignees`、`milestone`、`priority` 等。

```text
content/spec/                     看板
├── _index.md                     看板页：README 与配置
├── RULE.md                       RULE：Agent 最先阅读的章程
├── ARCH.md                       ARCH：必须遵守的架构
├── issues/                       全部 issue，平铺并编号
│   ├── _index.md                 issue 列表
│   ├── 0001-local-search.md      issue #1
│   ├── 0001-local-search.zh.md   它的译文
│   └── 0042-spec-boards/         issue #42，带图片的 leaf bundle
│       └── index.md
└── templates/                    issue 模板
    └── feature.md
```

```yaml
---
title: Render spec boards
status: In progress
issue_type: Feature
labels: [enhancement]
assignees: [alice]
milestone: v1.9.0
priority: High
start_date: 2026-12-05
target_date: 2026-12-20
parent: 12
blocked_by: [7, 9]
date: 2026-12-03
---
```

看板页渲染已保存的视图，布局可以是看板、表格或路线图。issue 列表渲染全部 issue，对应仓库的 Issues 标签页。Git 就是数据库，一次提交就是一次事务，历史就是审计日志。主题只读取文件。Agent 读写的文件，就是人作为网页阅读的那些文件，中间没有 API、令牌或服务。

规则可以用一句话说完：**文件所在的位置决定它是什么，issue 的名字决定它的编号。** 出错时，archetype 创建文件时会报告，每次构建会报告，还可以在合并前报告。

## 背景与证据 {#background}

**需求。** 2026-12-03，负责人提出要一个基于文件的看板，做到 GitHub Projects 与 Issues 能做的事，但不依赖 GitHub。工作由 spec 驱动，每一项都有自然数编号，状态写在 front matter 里，RULE 与 ARCH 是固定的章程页，以后还可以有配套 CLI 管理文件。随后负责人要求数据模型沿用 GitHub 的字段名和可用状态。第二轮中，负责人保留了工作名称，决定内置 GitHub 的默认标签，并指定 OINK Design 栏目为第一个看板。负责人还要求补两部分设计：一是能真正约束住用户的编号方案，编号固定放在名字最前面；二是一套明确设计的目录布局，而不是不加说明的平铺文件夹。

**GitHub 的模型已经变得可以用文件镜像。** 2026-11-23，GitHub 把 issue 状态放进公开预览。七个状态各属一个类别，类别决定 issue 打开还是关闭、以什么原因关闭；通过 REST API 设置状态时，会同步更新 `state` 与 `state_reason`。同一版本还加入了仓库看板，也就是按状态每列显示一组 issue 的已保存视图。issue 类型（默认 Task、Bug、Feature）、issue 字段（默认 Priority、Effort、Start date、Target date）、子 issue、“blocked by”依赖和 issue 模板此前已经存在。现在一个 `status` 键就能决定 issue 在哪一列、是否关闭、为什么关闭，用文件忠实镜像才变得可行。

**已有项目分别覆盖了其中一部分。**

- *基于文件的追踪器* 在仓库里为每个 issue 保存一个 Markdown 或 YAML 文件，例如 ditz（2008）、git-issue、git-issues、tisket、ditz2 和 [Backlog.md](https://github.com/MrLesk/Backlog.md)。Backlog.md 还提供终端看板、本地网页看板、决策记录、文档和面向 Agent 的 MCP 服务器。它们都是 CLI 或本地服务器，没有一个发布静态阅读站点。Backlog.md 会把完成的任务移到别的目录，任务的路径随状态改变。
- *Spec 驱动开发工具* 用的正是这里提出的三个部分。[Spec Kit](https://github.com/github/spec-kit) 有一份章程（`memory/constitution.md`）和带编号的 `specs/001-…/` 目录；Kiro 有 steering 文件（`product.md`、`tech.md`、`structure.md`）和 `.kiro/specs/`；OpenSpec 把现行的 `specs/` 与提议中的 `changes/` 并列保存。它们生成文件、驱动工作流，但没有看板，也没有阅读站点。
- *带编号的提案系列* 证明了带状态元数据的编号 Markdown 加上生成的索引可以支撑大规模使用，例如 PEP、EIP、Swift Evolution、Rust RFC、Kubernetes KEP，以及用 log4brains 发布的 ADR。它们都把编号放在名字最前面，并由人或工具分配：PEP 由编辑分配编号，Rust RFC 合并时取其 pull request 编号，KEP 取其跟踪 issue 的编号，adr-tools 和 Spec Kit 的脚本计算下一个编号。没有一个在站点构建时检查编号是否唯一。
- 2026-12-03 的搜索没有找到提供这类功能的 Hugo 主题。

**OINK 已经在手工使用这种模式。** 本 Design 栏目有 18 份提案和 24 份带日期的研究记录，它们带有 `design_kind`、`design_status`、`proposal_date` 和 `last_verified`，两个索引页靠手工维护它们的表格。2026-12-03 的盘点发现，有两份提案的 front matter 状态与提案索引不一致（见[发现](#oink-design-status)）。看板会自动生成这些表格，并让每条记录只有一个状态。

**消费站证据。** 2026-12-03，`~/www` 与 `~/pgsty` 下的主要 Hugo 检出中，没有任何站点含有 `content/spec`、`content/issues` 或 `content/proj` 目录，因此新增 `spec` 类型不会与任何维护中的站点冲突。

## 目标与非目标 {#goals}

### 目标 {#goals-list}

1. **一个文件就是一个 issue，遵循 GitHub 的模型。** 从 GitHub 导出的 issue 与手写的 issue 使用相同的键和相同的值：状态名与类别、关闭原因、issue 类型、issue 字段、标签、里程碑、父 issue 与子 issue，以及 blocked-by 关系。
2. **一种固定布局。** 文件是什么由它所在的位置决定，issue 的编号由它的名字决定。人和 Agent 只用 `ls` 就能查找、创建和检查文件。
3. **编号可以强制。** 违规在创建文件时、每次构建时报告，也可以在合并前报告。不依赖人记住约定。
4. **视图在构建时生成。** 看板、表格、路线图视图在构建时渲染，不开 JavaScript 也能阅读，能打印，也能被搜索索引。
5. **文档排在最前。** RULE、ARCH 和其他文档在所有列表和输出中都排在 issue 前面。它们是 Agent 动手处理 issue 之前要读的章程。
6. **输出面向 Agent。** 每个 issue 和看板都有 Markdown 输出；另有按需启用的 JSON 输出，结构与 GitHub REST 的 issue 对象一致。
7. **只用 Hugo 就够。** 主题的 archetype 能创建看板和 issue，并检查编号。CLI 可以提供便利，但不是必需。
8. **无效输入只警告并回退。** `hugo server` 保持可用。
9. **第一个看板是 OINK Design。** 只有当它能不丢信息地承载本栏目的真实记录时，设计才算被接受。

### 非目标 {#non-goals}

- 从浏览器写回，例如拖动卡片或填写表单。移动卡片就是改一行 front matter。需要服务端写入的路径属于 [oink serve](/zh/docs/design/proposals/oink-serve/)，不属于主题。
- 评论、表情回应、通知、订阅、锁定、置顶 issue、参与者和权限。
- Pull request，以及 GitHub 根据关联的 pull request 和指派自动驱动的状态变化。
- GitHub Projects 中视图布局以外的部分：跨仓库聚合、草稿 issue、迭代字段、洞察图表和项目状态更新。这些是[第三阶段](#phases)的候选。
- 与 GitHub 同步。导入导出属于 CLI 路线，它有自己的生命周期。
- 构建时的“现在”。静态页面无法知道今天是哪天，所以逾期标记和路线图上的今日线只是客户端提示。
- 取代公开的 bug 提交入口。无法向仓库提交的读者不能在看板上新建 issue。

## 对齐模型 {#alignment}

### 映射 {#mapping}

front matter 键使用 GitHub REST 的蛇形命名。有三处例外是 Hugo 造成的：`type` 用于选择页面布局，`date` 与 `lastmod` 是 Hugo 自己的日期，`authors` 是 OINK 已有的作者键。

| GitHub 概念 | GitHub API 名称 | 看板 front matter | 说明 |
| --- | --- | --- | --- |
| Issue 编号 | `number` | `issues/` 中 issue 文件名或 bundle 目录名的前缀，例如 `0042-` | 唯一权威；显示为 `#42`；见[编号](#numbering) |
| 标题 | `title` | `title` | |
| 正文 | `body` | Markdown 正文 | |
| 状态 | `status` | `status` | 工作流的唯一权威（见[状态](#statuses)） |
| 开闭状态 | `state` | 派生 | 只在没有 `status` 时作为输入 |
| 关闭原因 | `state_reason` | 派生 | 同 `state` |
| Issue 类型 | `type` | `issue_type` | Hugo 保留了 `type`；命名沿用 GraphQL 的 `issueType` |
| 标签 | `labels` | `labels` | 名称列表 |
| 负责人 | `assignees` | `assignees` | 登录名列表；存在对应 term 时通过 `authors` taxonomy 解析 |
| 里程碑 | `milestone` | `milestone` | 里程碑标题 |
| 作者 | `user` | `authors` | OINK 已有的键；第一项是 issue 的作者 |
| 创建时间 | `created_at` | `date` | Hugo 的日期；除非站点构建未来内容，未来日期会隐藏页面 |
| 更新时间 | `updated_at` | `lastmod` | 开启 `enableGitInfo` 时取自 Git |
| 关闭时间 | `closed_at` | `closed_at` | 普通参数，不是 Hugo 日期 |
| 关闭者 | `closed_by` | `closed_by` | 可选的登录名 |
| 父 issue | `parent_issue_url` | `parent` | issue 编号 |
| 子 issue | `sub_issues_summary` | 由 `parent` 派生 | |
| 被阻塞 | `blockedBy` | `blocked_by` | issue 编号列表 |
| 阻塞 | `blocking` | 由 `blocked_by` 派生 | |
| 重复于 | `duplicate_issue_id` | `duplicate_of` | issue 编号；`duplicate` 类别的状态必须提供 |
| Issue 字段 | `issue_field_values` | 每个字段一个平铺的键：`priority`、`effort`、`start_date`、`target_date`、自定义键 | 见 [issue 字段](#issue-fields) |
| 开发 | Development 侧栏 | `development` | 指向任意代码托管平台上 pull request、分支或提交的 URL 列表 |
| 评论、表情、锁定、置顶、草稿 | 多种 | 无 | 不镜像；见[非目标](#non-goals) |

GitHub 在仓库或组织层面维护的词表，在每个看板声明一次：

| GitHub 词表 | GitHub 保存位置 | 看板配置键 | 继承方式 |
| --- | --- | --- | --- |
| 状态（预览期固定；项目的 Status 选项可编辑） | Issue 状态、Projects | `spec.statuses` | 整体替换 |
| Issue 类型 | 组织或个人账户 | `spec.issue_types` | 整体替换 |
| Issue 字段 | 组织或个人账户 | `spec.fields` | 整体替换 |
| 标签 | 仓库 | `spec.labels` | 按名称合并 |
| 里程碑 | 仓库 | `spec.milestones` | 按标题合并 |
| 已保存视图与仓库看板；项目视图 | 仓库、Projects | `spec.views` | 整体替换 |
| Issue 模板 | `.github/ISSUE_TEMPLATE/` | 看板的 `templates/` 目录 | 每个看板各自一份 |

### 状态 {#statuses}

默认列表就是 GitHub 的七个 issue 状态，顺序与 GitHub 相同。

| 状态 | 类别 | 开闭 | 关闭原因 |
| --- | --- | --- | --- |
| Backlog | `backlog` | 打开 | |
| Todo | `planned` | 打开 | |
| In progress | `started` | 打开 | |
| In review | `started` | 打开 | |
| Done | `completed` | 关闭 | `completed` |
| Not planned | `not_planned` | 关闭 | `not_planned` |
| Duplicate | `duplicate` | 关闭 | `duplicate` |

1. **`status` 是唯一权威。** `state` 与 `state_reason` 由状态类别派生，与 GitHub 设置状态时的派生方式相同。
2. **匹配规则沿用 GitHub 的项目同步。** 忽略大小写、多余空格和 emoji，所以 `In Progress` 与 `in progress` 都对应 `In progress`。页面始终显示声明的名称。
3. **缺少状态时派生。** 带 `state: closed` 的 issue 取第一个类别与其 `state_reason` 相符的状态：`completed` 或没有原因时为 Done，`not_planned` 为 Not planned，`duplicate` 为 Duplicate。其他 issue 一律取 `backlog` 类别中的第一个状态，这与 GitHub 给新建和重新打开的 issue 设为 Backlog 一致。
4. **不一致时警告。** 如果同时写了 `status` 与 `state` 或 `state_reason` 且两者不一致，构建会警告，以 `status` 为准。GitHub 的 API 会拒绝这种不一致。
5. **未知状态时警告。** 该 issue 按打开处理，放进 **No status** 列。GitHub 看板也会显示没有状态的条目。
6. **Duplicate 需要目标。** `duplicate` 类别的状态必须提供 `duplicate_of`。缺少时构建警告，页面显示“Closed as duplicate”，不带链接。
7. **看板可以替换整个列表。** 每一项需要 `name` 和六个类别之一，可以再加 `color` 与 `description`。缺少有效类别的项会被丢弃并警告。GitHub Projects 同样允许自定义 Status 选项。决定含义的是类别而不是名称，所以 `backlog` 类别下的 `Sandbox` 状态与 Backlog 的行为相同。

```yaml
spec:
  statuses:
    - {name: Sandbox, category: backlog, color: gray}
    - {name: Todo, category: planned}
    - {name: In progress, category: started, color: yellow}
    - {name: Done, category: completed, color: purple}
    - {name: Dropped, category: not_planned}
```

GitHub 的状态仍是公开预览，可能变化。本提案以类别作为稳定锚点。如果 GitHub 改了状态名，只需在一个附带迁移说明的版本中修改主题的默认列表。

### Issue 类型 {#issue-types}

默认类型是 GitHub 组织的默认值：**Task**、**Bug** 与 **Feature**。每个类型有 `name`、`description` 和 `color`，颜色取自 GitHub 的具名调色板：gray、blue、green、yellow、orange、red、pink、purple。默认的描述和颜色要在实现前与 GitHub 核对。

`issue_type` 未声明的 issue 构建时会警告，按无类型渲染。看板可以声明自己的类型列表。Spec 驱动的看板可以用 Research、Design、Feature、Bug、Verify：类型说明交付物是什么，状态说明工作做到哪一步。

文件如果写了 GitHub 自己的 `type:` 键，会改变页面的 Hugo 内容类型，页面因此脱离看板，用别的布局渲染。看板的 resolver 会在看板下查找内容类型与看板不同、且 `type` 值与某个已声明 issue 类型相符的页面，并逐一警告：请改用 `issue_type`。

### Issue 字段 {#issue-fields}

默认字段是 GitHub 的四个默认字段：

| 字段 | 键 | 类型 | 选项 |
| --- | --- | --- | --- |
| Priority | `priority` | 单选 | Urgent、High、Medium、Low |
| Effort | `effort` | 单选 | High、Medium、Low |
| Start date | `start_date` | 日期 | |
| Target date | `target_date` | 日期 | |

字段类型与 GitHub 相同：`text`、`number`、`date`、`single_select`、`multi_select`。字段的键默认是名称转小写，空格和连字符换成下划线；字段也可以显式声明 `key`。日期写作 `YYYY-MM-DD`。选项名的匹配规则与状态相同。

字段键与保留键冲突时，该字段会被丢弃并警告。保留键包括 Hugo 的 front matter 字段、[映射](#mapping)中的 issue 键和 OINK 的页面参数。值无效或选项未声明时会警告，该 issue 的这个字段留空。

### 标签与里程碑 {#labels-and-milestones}

标签和里程碑是开放词表：任何名称不声明也能用，声明只是补充颜色、描述或截止日期。状态、issue 类型和单选选项是封闭词表，因为它们决定状态、分组和顺序。

主题内置 GitHub 为新仓库提供的九个标签，这是负责人在 2026-12-03 的决定：

| 标签 | 颜色 | 描述 |
| --- | --- | --- |
| `bug` | `d73a4a` | Something isn't working |
| `documentation` | `0075ca` | Improvements or additions to documentation |
| `duplicate` | `cfd3d7` | This issue or pull request already exists |
| `enhancement` | `a2eeef` | New feature or request |
| `good first issue` | `7057ff` | Good for newcomers |
| `help wanted` | `008672` | Extra attention is needed |
| `invalid` | `e4e669` | This doesn't seem right |
| `question` | `d876e3` | Further information is requested |
| `wontfix` | `ffffff` | This will not be worked on |

标签声明按名称逐层合并：主题默认值、`params.ui.spec.labels`、看板的 `spec.labels`。看板新增标签或给某个默认标签换色时，不必重复另外八个。没用到的默认标签没有任何代价，因为页面只显示 issue 实际使用的标签。标签描述会翻译成全部 32 种语言。

标签颜色与 GitHub 一样是六位十六进制值，`#` 可写可不写。页面只用一个小色块显示标签颜色，旁边的文字使用预设自己的墨色。作者提供的颜色从不用作标签底色，所以对比度、暗色模式和强制颜色模式都由预设控制。

里程碑声明与 GitHub 一样包含 `title`、`description`、`due_on` 和 `state`（open 或 closed）。已声明的里程碑显示截止日期和进度，即已关闭 issue 占全部 issue 的数量；未声明的里程碑只显示标题。

### 关系 {#relationships}

- **父 issue 与子 issue。** `parent: 12` 让当前 issue 成为 #12 的子 issue。父 issue 列出子 issue，并按 GitHub 的结构给出汇总：`total`、`completed` 与 `percent_completed`。本提案中 `completed` 统计处于关闭类别的子 issue；GitHub 的确切口径要在实现前核对。主题遵循 GitHub 的上限：每个父 issue 最多 100 个子 issue，最多嵌套八层。
- **依赖。** `blocked_by: [7, 9]` 写在被阻塞的 issue 上，`blocking` 在 #7 和 #9 上自动派生。只要还有阻塞者未关闭，卡片和 issue 页头就显示 **Blocked** 标记，与 GitHub 看板和 issue 列表一致。
- **重复。** `duplicate_of: 17` 显示为链接“Closed as duplicate of #17”。
- **完整性。** 引用不存在的编号、引用两个 issue 共用的编号、引用自己，或某条边会形成父子环时，构建警告并忽略这条边。版本 1 中，引用只在同一个看板内有效。

关系写在 front matter 里，从不用目录表达。子 issue 与父 issue 并列放在 `issues/` 中，所以更换父 issue 只改一行，不移动文件。

### Issue 模板 {#templates}

GitHub 把 Markdown issue 模板放在 `.github/ISSUE_TEMPLATE/`，front matter 有 `name`、`about`、`title`、`labels`、`assignees` 和 `type`。看板把模板放在 `templates/`。GitHub 的 `title` 与 `type` 和 Hugo 自己的键冲突，而模板页本身也需要 Hugo 的 `title` 与 `description`，因此字段这样改名：

| GitHub 模板键 | 看板模板键 | 含义 |
| --- | --- | --- |
| `name` | `title` | 模板名称，显示在导航中 |
| `about` | `description` | 模板的用途 |
| `title` | `issue_title` | 新 issue 的默认标题，例如 `"[Bug] "` |
| `labels` | `labels` | 默认标签 |
| `assignees` | `assignees` | 默认负责人 |
| `type` | `issue_type` | 默认 issue 类型 |

模板正文就是新 issue 的骨架。模板还可以设置 issue 字段的默认值（例如 `priority`）和默认 `status`。

## 看板目录布局 {#layout}

布局是固定的，就像文件系统层级标准（FHS）那样。每个看板形状相同，所以人、Agent、archetype 和 CLI 不需要任何配置就知道东西在哪。

```text
<board>/                          看板根目录：任何类型为 spec 的 section
├── _index.md                     看板页：README 正文与 spec 配置
├── RULE.md                       文档：RULE，weight 1
├── RULE.zh.md                    它的译文
├── ARCH.md                       文档：ARCH，weight 2
├── <name>.md                     更多文档：契约、术语表、流程
├── <group>/                      一组文档，例如 decisions/
│   ├── _index.md
│   └── <name>.md
├── issues/                       保留目录：全部 issue，平铺
│   ├── _index.md                 issue 列表
│   ├── 0001-<slug>.md            issue #1
│   ├── 0001-<slug>.zh.md         它的译文
│   └── 0042-<slug>/              issue #42，leaf bundle 形式
│       ├── index.md
│       └── sequence.png
└── templates/                    保留目录：issue 模板
    ├── _index.md
    └── <name>.md
```

1. **位置决定类型。** 看板根目录的 `_index.md` 是看板页。`issues/_index.md` 是 issue 列表，`issues/` 下的每个普通页面都是 issue。`templates/` 下的页面是模板。看板下的其他页面都是文档。`issues` 与 `templates` 只在看板根目录是保留名，其他位置不保留。
2. **名字决定编号。** issue 的编号是文件名的前缀；bundle 形式的 issue 取目录名的前缀（见[编号](#numbering)）。在 `issues/` 之外，开头的数字只是名字的一部分，ADR 风格的 `decisions/0001-use-hugo.md` 仍然是文档。
3. **固定的在上层，增长的在下层。** 看板根目录只放固定的东西：看板页、文档和两个保留目录，只有 `issues/` 会不断增长。在导航、看板的 Markdown 输出和 LLMS 输出中，文档都排在 issue 前面，按 `weight` 排序。`spec-board` archetype 给 RULE 设 weight 1，给 ARCH 设 weight 2。这两个文件名用大写，与 `README.md`、`AGENTS.md` 的惯例一致，在仓库文件列表里很显眼；Hugo 仍以 `/spec/rule/` 和 `/spec/arch/` 提供它们。
4. **issue 平铺。** `issues/` 中只有 issue 文件和 issue bundle，没有别的东西。状态、类型、父 issue、里程碑和日期都是 front matter。如果用目录表达它们，每次值变化都要移动文件、改变 URL、割裂 Git 历史。已关闭的 issue 原地不动，没有 `archive/` 或 `done/` 目录。
5. **一个 bundle 就是一个 issue。** 需要图片或附件的 issue 写成 leaf bundle，即 `0042-<slug>/index.md`，其他文件都是页面资源。Hugo 不会把 leaf bundle 里的其他 Markdown 文件发布成页面。篇幅较长的配套工作，例如计划或测试报告，应当作为子 issue。
6. **布局相对于看板根目录。** 无论看板在 `content/spec/`、`content/docs/design/`，还是放在代码仓库的 `spec/` 目录、再用 Hugo module mount 挂载到 `content/spec`，布局都一样。

| 路径 | 类型 | 编号 | URL | 列出位置 |
| --- | --- | --- | --- | --- |
| `_index.md` | 看板页 | 否 | `/spec/` | 导航根 |
| `RULE.md`、`ARCH.md` 及根目录其他页面 | 文档 | 否 | `/spec/rule/` | 最先列出，按 weight |
| `<group>/…` | 文档 | 否 | `/spec/decisions/…` | 排在根目录文档之后 |
| `issues/_index.md` | issue 列表 | 否 | `/spec/issues/` | 导航中一个条目，附数量 |
| `issues/0042-<slug>.md` 或 `issues/0042-<slug>/index.md` | issue | 是 | `/spec/issues/0042-<slug>/` | 视图与 issue 列表，从不在导航中逐个列出 |
| `templates/<name>.md` | 模板 | 否 | `/spec/templates/<name>/` | 导航中一个分组 |

**规模。** Git 和 Hugo 都能应付单个目录里成千上万个文件。GitHub 网页的文件浏览器每个目录最多列出 1,000 项，GitHub 建议单个目录不超过 3,000 项。双语看板每个 issue 有两个文件，因此 500 个 issue 以内，GitHub 的列表能显示全部文件。超出之后怎么办，见[待决问题 7](#open-decisions)。

## 编号 {#numbering}

### 规则 {#numbering-rules}

1. **形式。** 编号是名字的第一部分：四位十进制数字，不足补零，然后是连字符和 slug，例如 `0042-spec-boards`。超过 9999 的编号按实际位数书写。slug 只用小写 ASCII 字母、数字和单个连字符。译文保留同一个名字，再加语言后缀：`0042-spec-boards.zh.md`，bundle 内则是 `index.zh.md`。
2. **取值。** 编号是前缀的整数值，从 1 开始。`0000` 不是编号。
3. **唯一。** 一个编号在看板内只属于一个 issue，所有语言都算在内。译文共享同一个名字，所以共享编号。
4. **永久。** 编号不改、不复用。放弃的工作关闭为 Not planned 或 Duplicate，而不是删除。被删除的 issue 的编号永久作废。slug 可以改，旧 URL 随之变成别名。
5. **下一个。** 新 issue 取看板中最大编号加一，已关闭的 issue 和所有语言都计入。空号永不回填。
6. **只看名字。** front matter 中没有 `number` 键，因此永远不会出现第二份与名字不一致的副本。

固定位宽让字母顺序等于编号顺序，在 `ls`、编辑器和 GitHub 文件列表中都是如此。`ls issues | tail -1` 就能看到最大编号，这是人和 Agent 找到下一个编号最简单的办法。

### 约束如何落实 {#numbering-enforcement}

只靠人记住的命名规则，第一个忙碌的星期就会失效。下面每一层都兜住上一层漏掉的情况。

| 层 | 时机 | 归属 | 作用 |
| --- | --- | --- | --- |
| E1 成文规则 | 动笔之前 | `spec-board` archetype | 在 `RULE.md` 中写入“Issue 与编号”一节，列出规则 1 至 6，这是 Agent 最先读的地方。看板页和它的 Markdown 输出显示下一个编号和应创建的确切路径，例如 `issues/0043-<slug>.md` |
| E2 创建 | `hugo new content` | `spec` archetype | 从看板算出下一个编号，填好 `title`、`status` 和 `date`；给出的名字格式不对、已被占用或不是下一个编号时发出警告。2026-12-03 在 Hugo 0.171.0 上的探针确认 archetype 能读取看板并发出警告 |
| E3 构建 | 每次构建和 `hugo server` | 看板 resolver | 对每处违规发出警告（见[诊断](#diagnostics)），并在页面上显示：无编号和编号冲突的 issue 列在 issue 列表顶部的 **Needs attention** 部分，被共用的编号不能被引用 |
| E4 门禁 | pre-commit 钩子、CI | `oink spec check`（CLI，独立生命周期） | 对每个 E3 问题以非零状态退出，并检查需要 Git 才能发现的问题：删除后复用的编号、已发布 issue 被改号、与基准分支的冲突（`--against main`） |
| E5 修复 | 发生冲突之后 | `oink spec renumber` | 把较晚的 issue 改到下一个空闲编号，并改写指向它的 `parent`、`blocked_by` 和 `duplicate_of` 引用 |

E1 至 E3 只需要 Hugo。E4 和 E5 服务于在并行分支上工作的团队和 Agent。主题的 E3 警告从不中止构建；需要硬性门禁的站点运行 E4。

### 冲突 {#numbering-collisions}

- **同一工作树中的两个 Agent。** `oink spec new` 在排他锁下分配编号，两个会话不会拿到同一个编号。不用 CLI 的 Agent 依靠 E2 和 E3。
- **两个分支。** 两个分支可能各自用不同的 slug 创建 #43。文件名不同，Git 不会报冲突。合并后 E3 会报告重复，带 `--against` 的 E4 能在合并前报告。先进入默认分支的 issue 保留编号，另一个在合并前用 E5 改号。它从未发布过，因此不需要别名。
- **导入。** 从 GitHub 导入的 issue 保留 GitHub 编号，本地编号从最大编号继续。pull request 也占用 GitHub 编号，所以导入的看板会有空号，规则 5 允许这种情况。

## 提议行为 {#design}

### 看板 {#boards}

看板是内容类型为 `spec` 的最上层 section。名为 `spec` 的顶层 section 按名字自动获得这个类型；其他 section 要设置 `type: spec` 并通过 cascade 下传，`spec-board` archetype 会写好这两项：

```yaml
---
title: Theme work
description: Specs and work items for the theme.
type: spec
cascade:
  type: spec
  backlinks: true   # 每个 issue 显示“被提及”
spec:
  milestones:
    - {title: v1.9.0, due_on: 2027-01-15}
  labels:
    - {name: presets, color: 5319e7, description: Visual presets}
  views:
    - {name: Board, layout: board, query: "-status:Duplicate"}
    - name: Open bugs
      layout: table
      query: "is:open type:Bug"
      fields: [title, status, assignees, labels, priority]
      sort_by: priority-desc
---

看板的 README，在看板页上排在视图之后。
```

**`spec` 属于文档类型族。** 目前外壳在好几处对 `docs` 和 `book` 一视同仁：侧栏根、顺序翻页、导航 JSON、section 索引、译文对照，以及导航栏中的 Docs 入口。这些地方对 `spec` 同样处理，由一个辅助模板取代那些重复的类型列表。因此看板可以放在 docs 树内部：`content/docs/design/` 保留 docs 侧栏和 Docs 导航入口，读者在看板和其他文档之间来回时不需要切换外壳。

**导航。** 共享侧栏把看板的文档列为普通条目，`issues/` 列为一个带数量的条目，模板列为一个分组。侧栏从不逐个列出 issue，因为一个看板可能有上千个。在 issue 页上，翻页按编号前往上一个和下一个 issue。嵌套 section 自带的 `spec` 映射会警告并被忽略。

### 配置 {#configuration}

站点默认值在 `params.ui.spec` 中，看板的 `_index.md` 用 `spec` 映射覆盖，遵循主题“页面覆盖时去掉 `ui.`”的规则。键有 `statuses`、`issue_types`、`fields`、`labels`、`milestones` 与 `views`。看板上出现的封闭词表整体替换站点的列表：状态、issue 类型、字段和视图。开放词表按名称合并：标签和里程碑。resolver 用共享的 `validate.html` 模式校验条目，通过 `partialCached` 对每个看板、每种语言只运行一次，所有需要看板信息的模板都读取它的结果。

### 视图 {#views}

视图对应 GitHub 仓库看板和项目中的已保存视图。它有 `name`、`layout`（`board`、`table` 或 `roadmap`）、`query`、要显示的 `fields` 和 `sort_by` 设置。看板视图还接受 `column_by`、`columns` 与 `closed_limit`，路线图视图还接受 `dates`。`fields` 可以是[映射](#mapping)中的任何 issue 键、任何已声明字段，以及 Hugo 的 `date` 和 `description`。

看板没有声明视图时，默认提供两个：

| 视图 | 行为 |
| --- | --- |
| **Board** | 按声明顺序每个状态一列。`not_planned` 与 `duplicate` 类别的列折叠在原生的展开控件中。每个关闭类的列显示最近关闭的 `closed_limit`（默认 20）个 issue，按 `closed_at`、再按 `lastmod` 排序，其余的链接到 issue 列表。No status 列只在有 issue 时出现。 |
| **Roadmap** | 在按月划分的网格上，从 `start_date` 到 `target_date` 画出横条，已声明里程碑的 `due_on` 作为标记。只有一个日期的 issue 画成一个点。没有日期的 issue 只计数，并链接到 issue 列表。没有任何 issue 带日期时不显示这个视图。 |

`column_by` 默认是 `status`，也可以是任意单选字段，就像 GitHub 项目看板可以按优先级分列。`columns` 选择并排序要显示的选项。

**查询。** `query` 使用 GitHub 的 issue 搜索语法。版本 1 在构建时支持以下子集：

- 以空格分隔的条件按 AND 组合。同一限定符内用逗号分隔多个候选值，例如 `label:bug,docs`。前缀 `-` 表示取反。含空格的值用双引号括起来。
- 限定符：`is:open`、`is:closed`、`is:issue`、`status:`、`category:`（`not_planned` 类别写作 `not-planned`，与 GitHub 搜索一致）、`reason:`（`completed`、`"not planned"`、`duplicate`）、`type:`、`label:`、`assignee:`、`author:`、`milestone:`、`no:` 与 `has:`（可用于 `label`、`assignee`、`milestone`、`type`），以及用于数字和日期字段、支持 `>`、`>=`、`<`、`<=` 的 `field.<name>:`。
- `sort:` 搭配 `created` 或 `updated`，以及 `-asc` 或 `-desc`。视图的 `sort_by` 对应 GitHub Projects 的“Sort by”设置，可以指定任意字段，优先于 `sort:`。
- 构建时无法处理的写法：自由文本、`AND` 与 `OR` 关键字、括号、`@me`、`@today` 和相对日期、`involves:`、`linked:`、`user:`、`org:`，以及未知限定符。它们都会警告并被忽略，所以视图只会多显示，不会漏掉。支持完整语法的客户端解析器是第三阶段的候选。

**卡片** 显示编号和标题、类型、最多三个标签及其余标签的数量、负责人、子 issue 进度、Blocked 标记，以及视图的 `fields`。

**渲染。** 一个看板的所有视图都作为若干 section 渲染进看板唯一的 HTML 页面。不开 JavaScript 时它们依次排列，顶部有一组跳转链接。启用可选 chunk 后它们变成标签页，选中的标签页记在 URL 的 hash 里。README 作为最后一个 section 排在视图之后，同样变成一个标签页。超大看板是否还需要每个视图单独的 URL，见[待决问题 2](#open-decisions)。

### Issue 列表 {#issue-list}

`issues/_index.md` 渲染的页面对应仓库的 Issues 标签页：一张包含全部 issue 的表格，编号从大到小，分为带数量的两部分：**Open** 和 **Closed**，Closed 部分是原生的展开控件。列为编号和标题、状态、类型、负责人、标签、里程碑和 `lastmod`。看板中有无编号的 issue 或共用编号时，最前面还有 **Needs attention** 部分。这个页面是完整的表格，所以看板视图省略的内容都链接到这里。打印时全部展开。

### Issue 页 {#issue-page}

- **页头**：标题后跟 `#42`，一个带图标和状态名的状态徽标，以及“alice opened on 2026-12-03”这样的署名行。已关闭的 issue 显示“Closed as completed”“Closed as not planned”或“Closed as duplicate of #17”，已知时附上 `closed_at`。
- **正文**：先是 Markdown 正文，之后是 **Sub-issues** 区块，包含进度条，以及各子 issue 的编号、标题和状态。作者可以用 [Update](/zh/docs/design/proposals/component-update/) 标题或 [Timeline](/zh/docs/design/proposals/component-timeline/) 列表记录进展；事件日志仍以 Git 历史为准。
- **右侧栏**：按 GitHub 侧栏的顺序排列：Assignees、Labels、Type、Fields、Milestone、Relationships（Parent issue、Blocked by、Blocking、Duplicate of）、Development。之后是现有的目录组和反向链接组，反向链接组充当 GitHub 的“mentioned in”。
- **左侧栏**：共享侧栏，见[看板](#boards)。

### 文档与模板 {#documents}

文档渲染为普通阅读页，带外壳的目录。看板 `_index.md` 的正文是看板的 README，对应 GitHub 项目的 README。主题不赋予任何文件名特殊含义，顺序由 `weight` 决定。

RULE 只有一份权威文本。仓库的 `AGENTS.md` 只写“先读 `content/spec/RULE.md`”，不复制规则。人读渲染后的页面，Agent 读源文件，两者看到的是同一份文字。

模板在自己的导航分组中渲染为阅读页，骨架之前先列出默认值（issue 标题、标签、负责人、类型和字段）。模板从不出现在视图或 issue 列表中。`oink spec new --template feature` 会把模板复制成新 issue；不用 CLI 时，作者手工复制。

### 输出 {#outputs}

| 输出 | 看板 | Issue 列表 | Issue |
| --- | --- | --- | --- |
| HTML | 视图与 README | Open、Closed 与 Needs attention 表格 | 上文所述页面 |
| 打印 | README 与所有视图，展开控件全部展开 | 全部 issue 完整列出 | 先是静态的元数据列表，然后是正文 |
| Markdown | README；然后按顺序列出文档及其 Markdown URL；然后是“Next issue: `issues/0043-<slug>.md`”；然后每个状态一个列表，例如 `- #42 Render spec boards · Feature · @alice · High`，关闭类状态受 `closed_limit` 限制 | 一张包含全部 issue 的表格 | `# Render spec boards (#42)`、元数据列表、正文、子 issue 与关系；不含组件标记 |
| LLMS / LLMSFULL | 先列文档，再按编号列 issue；看板启用 LLMSFULL 时按相同顺序拼接 | 作为 section 列出 | 作为页面收录 |
| RSS | 通过共享的安全 RSS 模板，按 `date` 列出 issue | | |
| `SPECJSON`（按需启用） | `issues.json`：对象数组，结构与 GitHub REST 的 issue 一致（`number`、`title`、`state`、`state_reason`、`status`、`type`、`labels`、`assignees`、`milestone`、`user`、`created_at`、`updated_at`、`closed_at`、`html_url`、`parent`、`sub_issues_summary`、`issue_dependencies_summary`、`issue_field_values`），另加 `markdown_url`；不含正文；用 `schema/spec-issues.v1.schema.json` 校验 | | |
| 搜索 | 作为 section 页面索引 | 作为 section 页面索引 | `#42`、状态、类型和标签加入页面关键词 |

`SPECJSON` 沿用 `LLMSFULL` 的按需启用方式：由看板加进自己的 `outputs`，主题从不替站点添加。

### 诊断 {#diagnostics}

| 输入 | 警告后的回退 |
| --- | --- |
| `params.ui.spec` 或 `spec` 不是映射，或某个键的结构不对 | 该键使用默认值 |
| 状态缺少有效类别，或两个名称规范化后相同 | 丢弃该项，或保留第一个 |
| `issues/` 中名字没有编号的页面 | 列在 Needs attention 中，没有编号，不能被引用 |
| 编号位数不对，例如 `042-` 或 `00042-` | 编号照常使用；警告给出应写的 `0042-` |
| 前缀为 `0000` | 按无编号处理 |
| 两个 issue 编号相同 | 两者都列在 Needs attention 中；指向该编号的引用被忽略 |
| front matter 中有 `number` 键 | 忽略，以名字为准 |
| issue 位于 `issues/` 的子目录中，且该子目录不是它自己的 bundle | 仍算 issue；警告要求保持平铺 |
| `issues/` 中除 issue 列表外的 section（`_index.md`） | 不算 issue；警告建议改为 `index.md` |
| 看板有 issue 却没有 `issues/_index.md` | 没有 issue 列表页；视图改为链接到看板页 |
| issue 的 `status` 未知 | 按打开处理，放进 No status 列 |
| `status` 与 `state` 或 `state_reason` 不一致 | 以 `status` 为准 |
| `duplicate` 类别的状态缺少 `duplicate_of` | 渲染时不带链接 |
| `issue_type` 未知 | 按无类型处理 |
| issue 或模板上写了 GitHub 的 `type:` 键 | 只警告；页面保留 Hugo 给出的内容类型 |
| 字段值无效或选项未声明 | 该 issue 的这个字段留空 |
| 字段键与保留键冲突 | 丢弃该字段 |
| 标签颜色无效 | 不显示色块 |
| 日期无效（`start_date`、`target_date`、`closed_at`、`due_on`） | 忽略该值 |
| 关系指向不存在的编号、共用的编号或自身，或形成父子环 | 忽略这条边 |
| 不支持的查询条件 | 忽略该条件 |
| 未知的视图布局，或视图没有名称 | 丢弃该视图 |

每条警告都以 `spec:` 开头，注明页面路径和键，格式与主题现有的警告一致。没有一条会中止构建。`spec` archetype 在创建文件时会再给一次编号相关的警告。

### 无障碍、响应式与打印 {#accessibility}

- **看板**：每一列是一个 `section`，由显示状态名和数量的标题标注。卡片放在有序列表中，每张卡片只有一个 Tab 停靠点，即标题链接。折叠的列使用原生 `details`。不支持拖动。
- **表格**：issue 列表和表格视图使用真正的 `table`，caption 写明名称，列头用 `th scope="col"`。chunk 对某列排序时设置 `aria-sort`。宽表在自己的容器内横向滚动。
- **路线图**：每个 issue 的日期以文字显示在横条旁，横条本身只是装饰。坐标轴使用逻辑属性，在 RTL 语言中从右向左。
- **状态与颜色**：状态始终同时显示图标和文字，不单靠颜色。八种具名颜色在每个预设的亮色和暗色调色板中都映射到 token。强制颜色模式下，色块变成描边标记。
- **窄屏**：看板的列纵向堆叠，关闭类的列保持折叠。
- **长标题与长标签**：标题换行；标签截断，完整文字保留在 `title` 属性中。
- **减少动效**：没有任何动画。

### 安全与隐私 {#security}

来自 front matter 的名称和值一律按纯文本处理。标签颜色必须符合六位十六进制格式，才会进入 CSS 自定义属性。状态和类型的颜色来自具名枚举。`development` 中的 URL 经过共享的 URL 策略（`content/url.html`）。JSON 用 `jsonify` 生成。普通构建不下载任何东西，也不新增任何 vendored 文件。

### 国际化 {#i18n}

front matter 中的值是与 GitHub 一致的规范名称，所以同一 issue 的所有译文共用这些值。主题把默认词表的显示名称翻译成全部 32 种语言：七个状态、三个类型、四个字段及其选项、九条标签描述、两个视图名、关闭说明、关系标签、issue 列表的各部分、下一个编号的提示和计数，约 70 条字符串。占位符保持不变，由 `bin/check-i18n.py` 检查各语言一致。

自定义词表显示声明的 `name`。翻译后的看板 `_index.<lang>.md` 可以为某一项设置该语言的 `label`，不影响 issue 使用的 `name`。每种语言的看板只列出该语言的 issue。是否回退显示未翻译的 issue，见[待决问题 4](#open-decisions)。

## 第一个看板：OINK Design {#oink-design}

负责人选定本栏目作为第一个看板和原型语料。这是一次严格的检验：它有六份契约、十四份决策、十八份提案和二十四份研究记录，全部中英双语，而且被其他页面和仓库链接。

### 各层的映射 {#oink-design-layers}

| 现在 | 在看板上 | 理由 |
| --- | --- | --- |
| 契约：`architecture.md`、`components.md`、`shell.md`、`landing.md`、`migration.md`、`expo.md` | 看板根目录的文档，URL 不变；`architecture.md` 充当 ARCH | 它们描述现状，原地修改 |
| `decisions/` | 一组文档，URL 不变 | 解释当前行为的现行理由，原地更新 |
| `_index.md`、`proposals/_index.md` 与 `research/_index.md` 中的流程文字 | 一份新的 `RULE.md` 及其译文 | 权威划分、生命周期、评审门禁、研究规则和编号规则集中在一处 |
| `proposals/`（18 份）与 `research/`（24 份） | `issues/` 中的 42 个 issue，类型为 Proposal 或 Research | 它们记录变化，有日期和生命周期，最终关闭 |
| 手工维护的提案表和研究表 | Board 视图，以及 Proposals、Research 两个表格视图 | 自动生成，不会与实际脱节 |
| “新 PRD 放在哪里”中的 PRD 提纲 | `templates/proposal.md`，另加 `templates/research.md` | 八个必备部分成为新提案复制的骨架 |

按这种映射，提案不再“退役为决策”。提案是一个从 Draft 走到 Done 的 issue；在此过程中，被接受的行为写进契约文档，长期理由写进决策文档，这正是现行生命周期本来的要求。

### 词表 {#oink-design-vocabularies}

`content/docs/design/_index.md` 将包含：

```yaml
type: spec
cascade:
  type: spec
  search_boost: 0.6
  categories: [Design]
spec:
  statuses:
    - {name: Draft, category: backlog, description: Written and under evaluation}
    - {name: Accepted, category: planned, description: Accepted by the owner, not yet implemented}
    - {name: In progress, category: started, color: yellow, description: Partly implemented}
    - {name: Done, category: completed, color: purple, description: Released, or research recorded}
    - {name: Rejected, category: not_planned}
    - {name: Superseded, category: duplicate, description: Replaced by the issue in duplicate_of}
  issue_types:
    - {name: Proposal, color: purple, description: A PRD or RFC}
    - {name: Research, color: blue, description: Dated, non-normative evidence}
    - {name: Task, color: gray}
    - {name: Bug, color: red}
  fields:
    - {name: Evidence, type: text}
  labels:
    - {name: architecture}
    - {name: components}
    - {name: shell}
    - {name: landing}
    - {name: migration}
    - {name: expo}
    - {name: cli}
  milestones:
    - {title: v1.6.0, due_on: 2026-11-23, state: closed}
    - {title: v1.7.0, due_on: 2026-11-28, state: closed}
    - {title: v1.8.0, due_on: 2026-11-28, state: closed}
    - {title: v1.9.0, state: open}
  views:
    - {name: Board, layout: board}
    - name: Proposals
      layout: table
      query: "type:Proposal"
      fields: [title, status, milestone, labels, description]
      sort_by: created-desc
    - name: Research
      layout: table
      query: "type:Research"
      fields: [title, date, evidence]
      sort_by: created-desc
```

六个状态各占一个类别，所以提案生命周期不需要新概念就能放进 GitHub 的模型，`Superseded` 复用 GitHub 的重复链接。标签标明记录影响哪份契约，这正是现行 PRD 提纲要求用文字写出的内容。里程碑就是交付某条记录的主题版本。

### 编号 {#oink-design-numbers}

编号按创建日期分配：提案取 `proposal_date`，研究记录取文件名中的日期，文件名没有日期时取 `last_verified`。同一天内，父 issue 排在子 issue 之前，其余按旧路径排序。迁移脚本按这些规则得出同一张表。研究记录的文件名去掉日期，因为 `date` 已经保存了它；另有一个 slug 改名，避免两个 issue 都叫 `ink-terminal-stabilization`。本提案成为 #42。

| # | `issues/` 中的名字 | 来源 | 日期 | 类型 | 状态 | 里程碑 | 父 issue |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `0001-goldmark-attributes` | `research/goldmark-attributes` | 2026-08-16 | Research | Done | | |
| 2 | `0002-knowledge-graph` | `proposals/knowledge-graph` | 2026-08-19 | Proposal | In progress | | |
| 3 | `0003-media-convergence` | `proposals/media-convergence` | 2026-08-20 | Proposal | In progress | | |
| 4 | `0004-consumer-evidence` | `research/consumer-evidence` | 2026-08-24 | Research | Done | | |
| 5 | `0005-comprehensive-review` | `research/2026-08-26-comprehensive-review` | 2026-08-26 | Research | Done | | |
| 6 | `0006-upstream-review` | `research/2026-09-19-upstream-review` | 2026-09-19 | Research | Done | | |
| 7 | `0007-v1-1-release-review` | `research/2026-09-20-release-review` | 2026-09-20 | Research | Done | | |
| 8 | `0008-oink-cli-roadmap` | `proposals/oink-cli-roadmap` | 2026-09-29 | Proposal | In progress | | |
| 9 | `0009-cli-acceptance` | `research/2026-09-29-cli-acceptance` | 2026-09-29 | Research | Done | | |
| 10 | `0010-cli-maintenance-acceptance` | `research/2026-10-03-cli-maintenance-acceptance` | 2026-10-03 | Research | Done | | |
| 11 | `0011-oink-cli-maintenance-roadmap` | `proposals/oink-cli-maintenance-roadmap` | 2026-10-03 | Proposal | Done | | |
| 12 | `0012-cli-maintenance-acceptance-r1-r5` | `research/2026-10-03-cli-maintenance-acceptance-r1-r5` | 2026-10-03 | Research | Done | | #10 |
| 13 | `0013-cli-maintenance-acceptance-r6-r8` | `research/2026-10-03-cli-maintenance-acceptance-r6-r8` | 2026-10-03 | Research | Done | | #10 |
| 14 | `0014-visual-presets` | `proposals/visual-presets` | 2026-10-04 | Proposal | In progress? | | |
| 15 | `0015-ink-terminal-experiment` | `research/2026-10-05-ink-terminal-experiment` | 2026-10-05 | Research | Done | | |
| 16 | `0016-v1-2-release-review` | `research/2026-10-05-v1-2-release-review` | 2026-10-05 | Research | Done | | |
| 17 | `0017-visual-presets-acceptance` | `research/2026-10-05-visual-presets-acceptance` | 2026-10-05 | Research | Done | | |
| 18 | `0018-theme-review` | `research/2026-10-13-theme-review` | 2026-10-13 | Research | Done | | |
| 19 | `0019-consumer-baseline` | `research/2026-10-18-consumer-baseline` | 2026-10-18 | Research | Done | | |
| 20 | `0020-component-refinement` | `research/2026-10-25-component-refinement` | 2026-10-25 | Research | Done | | |
| 21 | `0021-ink-terminal-stabilization` | `proposals/ink-terminal-stabilization` | 2026-10-26 | Proposal | Done? | v1.8.0? | |
| 22 | `0022-ink-terminal-reading-acceptance` | `research/2026-10-26-ink-terminal-stabilization` | 2026-10-26 | Research | Done | | |
| 23 | `0023-large-table-reading` | `research/2026-10-26-large-table-reading` | 2026-10-26 | Research | Done | | |
| 24 | `0024-document-comparison` | `research/2026-10-29-document-comparison` | 2026-10-29 | Research | Done | | |
| 25 | `0025-review-repairs` | `research/2026-11-06-review-repairs` | 2026-11-06 | Research | Done | | |
| 26 | `0026-v1-5-1-release-review` | `research/2026-11-06-v1-5-1-release-review` | 2026-11-06 | Research | Done | | |
| 27 | `0027-dependency-acceptance` | `research/2026-11-11-dependency-acceptance` | 2026-11-11 | Research | Done | | |
| 28 | `0028-theme-roadmap` | `proposals/theme-roadmap` | 2026-11-21 | Proposal | In progress | | |
| 29 | `0029-local-search-engine` | `proposals/local-search-engine` | 2026-11-23 | Proposal | Done | v1.6.0 | |
| 30 | `0030-content-components-expansion` | `proposals/content-components-expansion` | 2026-11-27 | Proposal | Done | v1.7.0 | |
| 31 | `0031-component-audio` | `proposals/component-audio` | 2026-11-27 | Proposal | Done | v1.7.0 | #30 |
| 32 | `0032-component-map` | `proposals/component-map` | 2026-11-27 | Proposal | Done | v1.7.0 | #30 |
| 33 | `0033-component-social` | `proposals/component-social` | 2026-11-27 | Proposal | Done | v1.7.0 | #30 |
| 34 | `0034-component-timeline` | `proposals/component-timeline` | 2026-11-27 | Proposal | Done | v1.7.0 | #30 |
| 35 | `0035-component-update` | `proposals/component-update` | 2026-11-27 | Proposal | Done | v1.7.0 | #30 |
| 36 | `0036-component-video` | `proposals/component-video` | 2026-11-27 | Proposal | Done | v1.7.0 | #30 |
| 37 | `0037-ink-news-presets` | `proposals/ink-news-presets` | 2026-11-28 | Proposal | In progress | | |
| 38 | `0038-oink-serve` | `proposals/oink-serve` | 2026-11-28 | Proposal | Draft | | |
| 39 | `0039-architecture-review` | `research/2026-11-30-architecture-review` | 2026-11-30 | Research | Done | | |
| 40 | `0040-map-basemaps` | `research/2026-12-01-map-basemaps` | 2026-12-01 | Research | Done | | |
| 41 | `0041-gap-review` | `research/2026-12-02-gap-review` | 2026-12-02 | Research | Done | | |
| 42 | `0042-spec-boards` | `proposals/spec-boards` | 2026-12-03 | Proposal | Draft | | |

带问号的值需要负责人确认。

### 状态盘点发现 {#oink-design-status}

这次盘点发现了一些问题，如果每条记录只有一个状态权威，它们本不会出现：

- **#14 `visual-presets`。** front matter 写着 `partially-implemented`，提示框说它为了 Ink 与 Terminal 的设计验收仍保持活动；提案索引却说六套预设都已在 v1.8.0 交付。
- **#21 `ink-terminal-stabilization`。** front matter 写着 `draft`，提示框说 v1.7.0 已取代它的排版部分；提案索引又把它列为 v1.8.0 交付的依据。Done、Superseded、In progress 三种判断都有依据。
- **混合记录。** #2（G1 已交付，G2、G3 仍是草案）、#3（M4 未决）、#8（后续阶段仍是草案）、#28（R0 已交付，R1 至 R3 仍是草案）和 #37（三部分未完成）都是部分完成、部分草案。表中暂定为 In progress。按 GitHub 的做法，应把已交付的部分关闭为 Done，其余部分开成新的 Draft 子 issue。是否拆分由负责人决定。
- **研究等级。** 研究记录使用了九种 `design_status` 值，例如 `review-snapshot`、`local-verification`、`dated-evidence`。它们表示证据的等级，而不是生命周期，所以原样移入文本字段 `evidence`。所有研究 issue 都是 Done，`closed_at` 取其日期。

### 迁移步骤 {#oink-design-migration}

1. **前提。** 站点已固定到一个包含 S1 阶段的主题版本。站点的 `check` 目标使用本地主题，但 `build`、`serve` 和线上构建使用已发布的版本，所以内容不能先于主题发布而迁移。
2. **移动。** 按上表用 `git mv` 把每条记录及其译文移到 `issues/`。在两种语言的文件中都把旧 URL 加入 `aliases`。键的映射：`design_kind` 变为 `issue_type`，`design_status` 变为 `status` 和 `evidence`，`proposal_date` 变为 `date`。补上 `closed_at`、`milestone` 和 `parent`。去掉 `weight`，因为 issue 按编号排序。
3. **编写。** 用三个索引页的流程文字加上编号规则，写出 `RULE.md` 与 `RULE.zh.md`。写出双语的 `templates/proposal.md` 与 `templates/research.md`，以及上文的看板配置。删除 `proposals/_index*.md` 与 `research/_index*.md`，把它们的 URL 作为别名指向 `issues/`。决策文档保留现有的键。
4. **链接。** 把站点现行内容中的链接改为新 URL。历史版本说明保留原链接，依靠别名跳转。重新生成 Markdown golden。更新主题、站点和 CLI 三个仓库 `AGENTS.md` 中指向 Design 的说明，各自在本仓库提交。
5. **验证。** 站点的 `check` 与 `browser` 目标通过；两种语言的每个旧 URL 都能跳转；没有 issue 保留 `design_kind` 或 `design_status`；Board 的计数与上表一致；Proposals 与 Research 视图列出的记录与原先手工表格一致。

## 取舍与备选方案 {#alternatives}

- **状态用 taxonomy（否决）。** 状态是单值状态机，taxonomy 是多对多关系。看板列需要从一处声明中得到顺序、类别和上限，而 taxonomy 属于站点配置，主题不声明 taxonomy。`labels` 仍可由站点 taxonomy 提供 term 页面，但看板的任何功能都不依赖它。
- **以 `state` 为权威（否决）。** 这是 GitHub 2026 年 11 月之前的模型：打开或关闭是事实，项目的 Status 是另一个字段，靠工作流保持同步。两个权威可能不一致。GitHub 现在的模型和本提案都以状态为唯一权威。
- **issue 与 task 分目录（否决）。** 那意味着两套编号、两种模板，以及 Agent 可能选错的选择题。issue 类型和子 issue 已能表达这种区别，GitHub 也是这么做的。
- **按状态、类型、父 issue 或日期分目录（否决）。** Backlog.md 把完成的任务移到别的目录，Spec Kit 把一个功能的任务嵌在它的目录里。这样每次值变化都要移动文件、改变 URL、割裂历史，而 front matter 只需改一行。
- **文档与 issue 放在同一个平铺目录（否决）。** 要区分两者，就得保留编号（例如给模板用 `0000-`）或定命名规则，固定文档也会淹没在成百上千个 issue 中。用目录区分，是一条谁都不用记的规则。
- **front matter 中写编号键（否决）。** 它会成为文件名之外的第二个权威。要改 URL，用 `slug`。
- **计数器文件（否决）。** 在 `_index.md` 写一行 `next: 43`，可以让并行分配变成 Git 冲突。但它同样是第二个权威，一旦有人手工添加文件就会失准。
- **随机或基于时间的 ID（否决）。** ULID 或日期前缀能避免冲突，但放弃了负责人要求的自然数编号和 GitHub 的 `#42`。
- **决策作为带编号的 issue（对 OINK Design 否决）。** ADR 的惯例是给决策编号。但 OINK 的决策是原地更新的现行理由，所以仍作为文档。其他看板仍可以用 Decision 类型的 issue 给决策编号。
- **所有词表都用十六进制颜色（否决）。** GitHub 的 issue 类型和项目选项用具名颜色，具名颜色让每个预设保持自己的风格。标签为兼容 GitHub 保留十六进制，但只渲染为色块。
- **路线图用 Mermaid 或 ECharts（否决）。** 它们需要运行时，难以打印，也不理会预设。构建时生成的 CSS 网格没有这些问题。
- **通过本地服务器拖放（推迟）。** 从浏览器写文件属于 [oink serve](/zh/docs/design/proposals/oink-serve/)。

## 兼容与迁移 {#compatibility}

- 改动是纯增量的。现有的键和布局含义都不变。`issue_type` 这类键只在 `spec` 页面上有意义，`issues/` 与 `templates/` 只在看板根目录保留。
- `spec` 加入 `params.ui.shell_types` 的默认值，因为页面框架、脚本和搜索都依赖这个列表。自行设置该列表的站点必须加上 `spec`，升级说明会写明。
- 文档类型族辅助模板取代原先写着 `docs` 和 `book` 的类型列表。`docs` 与 `book` 页面的行为不变，由归属检查器证明。
- 随主题发布 `layouts/spec/` 会改变现有内容类型为 `spec` 的 section 的渲染方式。盘点在维护中的站点里没有发现这样的 section。若有站点存在，为该 section 改用其他类型即可。
- 主题第一次新增 `archetypes/` 目录。
- 生成的 front matter 与站点参数 Schema 加入新键。
- 如果 GitHub 的状态预览发生变化，默认值可能在附带迁移说明的次版本中调整。自行声明状态的看板不受影响。
- OINK Design 迁移只改变本站的 URL，并为每个旧 URL 设置别名（见[步骤](#oink-design-migration)）。

## 实现计划 {#implementation}

### 主题 {#implementation-theme}

| 范围 | 改动 |
| --- | --- |
| 布局 | `layouts/spec/{baseof,list,single}.html`、打印变体和 Markdown 模板。`baseof` 很薄，复用外壳 partial，做法与 Expo 相同。list 模板按位置渲染看板页、issue 列表或文档分组的 section 页 |
| Partial | `layouts/_partials/spec/`：`config.html`（resolver）、`issues.html`（每种语言对每个看板收集并解析一次：按位置分类型、按名字取编号、派生状态、关系与诊断）、`query.html`、`board.html`、`table.html`、`roadmap.html`、`issue-list.html`、`card.html`、`state.html`、`issue-aside.html`、`template-defaults.html` |
| 外壳 | 一个文档类型族辅助模板，供侧栏根、翻页、导航 JSON、section 索引、译文对照和导航栏使用；侧栏把 `issues/` 显示为一个条目；翻页按编号遍历 issue |
| 配置 | `hugo.yaml` 中 `params.ui.spec` 的默认值，含九个标签；`spec` 加入 `shell_types`；输出格式 `SPECJSON`；重新生成的 Schema；`schema/spec-issues.v1.schema.json` |
| 样式 | 新增样式层 `assets/css/td/spec.css` 并登记在 `layers.html`；每个预设中具名颜色的 token |
| 运行时 | 可选 chunk `js/chunks/spec`，负责标签页、hash 状态、表格排序、今日线和逾期提示，通过 Page Store 能力标志按需加载 |
| Archetype | `archetypes/spec.md`：一个 issue，计算下一个编号并在创建时发出警告。`archetypes/spec-board/`：`_index.md`、带编号一节的 `RULE.md`、`ARCH.md`、`issues/_index.md`、`templates/_index.md`，以及对应三个默认类型的 `templates/{bug,feature,task}.md` |
| 语言文件 | 全部 32 个语言文件各约 70 条字符串 |
| 检查 | 新的归属检查器 `bin/check-spec.py`，加入 `ci.yml`，与 `check-expo.py` 并列。夹具：一个顶层看板、一个嵌在 docs section 下的看板、一个挂载的看板，每条编号和布局诊断各有一个用例。HTML、打印、Markdown 与 JSON golden。`check-output.py`、`check-params.py`、`check-i18n.py`、`check-presets.py` 与 Schema 检查 |

### 文档站 {#implementation-site}

- 在 [Shell 契约](/zh/docs/design/shell/)中新增中英文的“Spec 看板”一节，覆盖目录布局、编号规则和诊断。
- 在[架构契约](/zh/docs/design/architecture/#outputs-and-runtime)中加入 `SPECJSON` 输出。
- 在 [Expo 指南](/zh/docs/write/expo/)旁新增指南 `/docs/write/spec/`，并在配置参考中加入 `params.ui.spec`。
- OINK Design 迁移（见[步骤](#oink-design-migration)），它同时是本站的演示看板和浏览器测试对象。

### CLI（独立生命周期，非规范） {#implementation-cli}

`oink spec new` 在锁保护下分配下一个编号，并可复制模板。`oink spec check` 是 E4 门禁，`--against` 指定基准分支。`oink spec renumber` 修复冲突并改写引用。`oink spec status` 设置状态并写入 `closed_at`。`oink spec import` 与 `oink spec export` 在看板与 GitHub 之间导入导出 issue，这正是与 GitHub 模型对齐的回报。使用看板不需要其中任何一个。

### 阶段 {#phases}

| 阶段 | 范围 |
| --- | --- |
| S1 | 目录布局与编号：resolver、诊断，以及带创建检查的 archetype。issue 页、issue 列表、文档与模板、Board 视图、父 issue 与子 issue、Markdown 与打印输出、文档类型族辅助模板、语言文件、`check-spec.py`、golden、指南与契约。然后以 OINK Design 迁移作为验收语料 |
| S2 | 表格与路线图视图、查询子集、blocked-by 关系、里程碑进度、`SPECJSON` 输出和可选 chunk |
| S3（候选） | 泳道与表格分组、支持完整查询语法的客户端解析器、迭代、跨看板项目、正文中 `#42` 的自动链接、超过 500 个双语 issue 的看板布局、项目状态更新、CLI 导入导出、经由 oink serve 的浏览器写回 |

## 验收标准 {#acceptance}

1. 使用默认状态的夹具看板按 GitHub 的顺序渲染七列。Not planned 与 Duplicate 折叠，关闭类的列遵守 `closed_limit`，No status 列只在有未知状态时出现。
2. 对每个状态类别，派生出的 `state` 与 `state_reason` 与 GitHub 的对照表一致。诊断表的每一行都有夹具，恰好产生该行的警告和回退，`hugo server` 持续可用。
3. 按 GitHub REST issue 导出写成的夹具（`status`、`state`、`state_reason`、`type` → `issue_type`、标签名、负责人登录名、里程碑标题、`created_at` → `date`、`closed_at`）与等价的手写夹具渲染结果相同。
4. 每条编号规则都有夹具，产生对应的警告和标记。`spec` archetype 对已占用、格式错误或跳号的编号发出警告。看板页及其 Markdown 输出显示下一个编号和路径。
5. 顶层看板、嵌在 docs section 中的看板和挂载的看板都能构建。嵌套看板保留 docs 侧栏和导航入口，任何侧栏都不逐个列出 issue，文档分组中带数字的文件仍是文档。
6. 关闭 JavaScript 时，看板、issue 列表、表格和路线图内容完整且可用。打印是静态、全部展开的。Markdown 不含组件标记。`issues.json` 通过其 Schema 校验。
7. 看板中写了 GitHub `type:` 键的页面产生 `issue_type` 警告。
8. resolver 对每个看板、每种语言只运行一次。在生成的 1,000 个 issue 的看板上用模板指标证实这一点，并记录构建时间作为基线。
9. OINK Design 看板容纳 42 条记录。两种语言的每个旧 URL 都能跳转，生成的视图列出原先手工表格列出的记录。站点的 `check` 与 `browser` 目标通过。
10. 在文档站上完成渲染审查：中英文、桌面与移动端、六个预设的亮色与暗色、强制颜色模式，以及一种 RTL 语言。
11. 归属检查器、golden 与 `ci.yml` 的完整列表全部通过。

## 待决问题 {#open-decisions}

1. **`shell_types` 默认值。** 根据消费站证据，本提案把 `spec` 加入默认值。另一种做法是让各站点在自己的列表中按需启用。
2. **视图 URL。** 一个页面容纳所有视图（版本 1 的提议），或通过输出格式让每个视图有自己的 URL，后者更适合超大看板。
3. **子 issue 进度。** 核实 GitHub 如何统计 `completed`，以及 Not planned 和 Duplicate 的子 issue 是否计入 `total`。
4. **多语言看板。** 每种语言只列自己的 issue（提议），或未翻译的 issue 回退到默认语言并加标记。
5. **正文中的 `#42`。** 保持纯文本（版本 1 的提议），或增加一道需要跳过代码的自动链接处理。
6. **`closed_limit` 默认值。** 按提议取 20，或取其他值。
7. **大看板。** 在任何看板接近 GitHub 的 1,000 项列表上限之前，要么规定一种固定的分桶方案（例如 `issues/1000/1042-…`），要么建议拆成多个看板。
8. **OINK Design 的状态。** 确认这六个状态、两条有冲突的记录（#14 与 #21），以及混合记录是否拆成子 issue。
9. **文档文件名。** 新看板使用大写的 `RULE.md` 与 `ARCH.md`（提议），还是与其他内容文件一样用小写；OINK Design 是保留 `architecture.md` 充当 ARCH（提议，URL 不变），还是改名并设别名。

## 决策日志 {#decision-log}

- **2026-12-03（负责人）**：提出新增一种阅读界面，把 spec 作为本地 Markdown 文件追踪，以 GitHub Projects 与 Issues 为模型，但不依赖 GitHub。每一项有自然数编号，状态写在 front matter 中，RULE 与 ARCH 是固定章程页，以后可以有配套 CLI。
- **2026-12-03（负责人）**：要求数据模型与 GitHub Issues 和 Projects 对齐，包括默认字段名和可用状态。
- **2026-12-03（负责人）**：保留 `spec` 作为工作名称；决定内置 GitHub 的九个默认标签；指定 OINK Design 栏目为原型语料和第一个看板，改造成这一范式。
- **2026-12-03（负责人）**：要求设计一套能约束住用户的编号方案，编号固定放在名字最前面；并要求设计目录布局，而不是平铺文件夹。
- **2026-12-03**：Claude 写出第一版草案。草案与 GitHub 2026-11-23 的 issue 状态预览对齐，以 `status` 为唯一权威，因 Hugo 保留 `type` 而使用 `issue_type`，并把状态写在 front matter 而不是 taxonomy 中。
- **2026-12-03**：Claude 根据负责人第二轮意见修订草案：新增带保留目录 `issues/` 与 `templates/` 的固定布局、带五层落实机制的编号规则、issue 模板、issue 列表页、支持嵌套看板的文档类型族、标签合并规则，以及含 42 条编号记录的 OINK Design 映射。这些是 Agent 的建议，不是负责人的决定。
