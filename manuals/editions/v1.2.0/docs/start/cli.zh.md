---
title: 使用 OINK CLI
linkTitle: OINK CLI
description: 在本地构建可选的 Go 命令行工具，初始化固定 Starter、检查既有站点，并在写入前验证单站点主题升级。
weight: 40
icon: fa-solid fa-terminal
search_keywords: [OINK CLI, oink, doctor, check, init, upgrade, 离线, JSON]
last_verified: 2026-10-04
---

可选的 `oink` 命令行工具调用 Hugo。以下可复现步骤使用 `oink-cli` 提交 `e623d93`。运行 `oink --help` 可查看它提供的六个命令。

10 月 4 日的文档还记录了另一个同样标为 `0.1.0-dev` 的本地维护候选版。标有“10 月 4 日候选版”的小节沿用它的工作流。运行这些示例前，先确认所用二进制的命令帮助。同期验收记录给出了受测文件与二进制的标识。[CLI 契约](/zh/docs/design/decisions/cli/) · [同期验收记录](/zh/docs/design/research/2026-10-03-cli-maintenance-acceptance/)

## 本地构建与安装 {#install}

使用新克隆的 `oink-cli`、Go 1.26.0 或更新版本和 Make。

```sh
git switch --detach e623d93d589c49e5c58b8fae1bd5db720fc904cb
make deps
make build
./bin/oink --version
./bin/oink --help
make install
export PATH="$HOME/.local/bin:$PATH"
```

`make deps` 下载 Go 依赖。`make install` 默认安装到 `$HOME/.local/bin`。9 月 29 日在 macOS arm64 上的验收使用 Go 1.27.1、Hugo Extended 0.166.0 和 OINK v1.1.0。10 月的平台验收另有各自的本地二进制记录。[9 月验收](/zh/docs/design/research/2026-09-29-cli-acceptance/) · [10 月平台验收](/zh/docs/design/research/2026-10-03-cli-maintenance-acceptance-r6-r8/#a18)

## 从固定 Starter 创建站点 {#init}

先在模块缓存中预备指定主题，再创建双语站点。

```sh
GOWORK=off GOTOOLCHAIN=local go mod download github.com/pgsty/oink@v1.1.0
export GOMODCACHE="$(go env GOMODCACHE)"
oink init my-docs --languages en,zh
```

`init` 通过验证后才将站点写入新目录或空目录。可选 `en`（默认）、`en,zh` 或 `all`（英、中、法三种语言）。内嵌的 Starter 采用 MIT 许可，来自提交 `137843b25bacd76ddd1f7ce71330bf2e3155b954`。这份二进制将主题固定为 v1.1.0，写入两条 Go 校验和，并为首次构建关闭 `enableGitInfo`。

编辑 `baseURL`、标题和示例内容，然后在站点目录运行 Hugo。[Starter 教程](/zh/docs/start/starter/)

```sh
cd my-docs
GOWORK=off HUGO_MODULE_WORKSPACE=off GOPROXY=off HUGO_MODULE_PROXY=off hugo --environment production
cd ..
```

**10 月 4 日候选版。** 它可用 `--profile` 选择 `project`、`docs`、`blog` 或 `book`。六命令版遇到这个选项会报错。

## 创建普通内容 {#authoring}

**10 月 4 日候选版。**

从上文初始化的双语站点开始。预览新页面包和中文草稿，检查 diff 与候选结果，
再应用保存的计划：

```sh
oink new content/docs/guide --site ./my-docs --title "Getting started" --translations zh --kind docs --plan new-guide.json
oink plans apply new-guide.json --site ./my-docs
```

`--language` 默认采用生效默认语言，`--kind` 默认为 `page`，也支持 `docs`、`blog`、
`book`。站点相对包路径必须通过实际内容挂载及语言站点矩阵得到明确映射。语言
目录保留不同物理索引，共享文件名采用实际语言关系。已有包或占用同一页面
的同级文件被保留。主文件是普通页面，选定译文是以输入标题为占位内容的草稿。
只有显式人工审阅后才有审阅状态。每份新文件须由实际 Hugo 识别为一个具有实际
渲染输出的站点自有页面；仅链接/无输出、忽略或 build-never 新文件不能仅凭既有
内容构建正常而通过。保存计划
不写对应站点文件，应用重新核对绑定的新目录/源码状态，失败时保留后续编辑器附件。

编辑器设置与片段由普通编辑器管理，CLI 不再生成这些配置。

## 检查页面与已提交变更影响 {#project-graph}

**10 月 4 日候选版。**

使用实际页面 ID、Hugo Path、permalink 或捕获的源文件路径。language:path ID
可避免多语言选择歧义：

```sh
oink inspect 'en:/docs/old' --site my-docs --offline --json
oink impact --since HEAD --site my-docs --offline --json
oink check links --since HEAD --site my-docs --offline --json
```

从实际捕获页面事实中选择 ID；示例页面需要在你的站点中存在。`inspect` 展示观察到
的引用、实际输出、翻译同伴与物理 bundle 输入。`impact` 渲染选定 Git 已提交树及
当前站点，纳入已删除的旧身份和未修改的入站页面。全局配置、模板、数据或不确定
归属的变更扩大范围。观察到无法证明页面归属的 alias 输出时也扩大为全范围，不按
front matter 猜测归属。

`check --since` 当前执行完整当前检查。分别阅读 `data.check_scope: full` 与
描述因果范围的 `data.impact.full_scope`。完成的 `inspect`/`impact` 事实查询返回 `0`，
质量发现保留在 `data.current_check`；完整检查仍按政策返回发现 `1`。历史缺失或
不能渲染为必需未完成 `2`：已知当前事实继续可见，旧身份与变更保持未知。不会借用
当前外部本地依赖作为历史字节。支持已提交的站点内部主题；符号链接、submodule、
必需历史不受支持或不完整均明确声明。

## 预览并应用内容移动 {#content-moves}

**10 月 4 日候选版。**

```sh
oink move content/docs/old content/docs/new --site my-docs --offline \
  --plan /tmp/oink-move-plan.json --json
oink plans apply /tmp/oink-move-plan.json --site my-docs --offline --json
```

使用干净的物理站点相对文件/bundle 路径，将新计划保存在选定站点之外。预览展示
原始检查、临时路由探测、最终验证、翻译/附件映射、字节/完整模式 diff、实际新旧
路由、alias 建议与人工引用。临时探测可能产生旧链接发现 `1`；只有最终候选能验证
计划。不重写原始 HTML、shortcode 输出、变换或歧义目标。它们的最终断链返回 `1`，
不保存计划。重复的普通 Markdown 目标若无法证明精确源码/输出出现位置归属，也
保持人工处理，包括聚合/打印输出。在编辑器中审阅人工源码位置与实际输出 pointer，
再创建新预览。附件移动需要证明新的发布 URL，不能只依据新物理路径。配对且字节
相同的处理后图片输出可被证明，而绝对原始资源 URL 仍可能人工处理；不自动构造
这些未证明 URL。alias 仅供审阅，不自动序列化 front matter。

显式应用已保存计划前重新捕获并生成实际证明，再写选定文件。完整源码哈希、模式、
清单、外部输入与新目标目录持续受保护。已有目标、后续源码/附件/配置编辑或模式
变化返回 `2`，不覆盖这些改动。移动保留原始模式、二进制字节、无关文件与 Git
index，不提交。所得普通 Hugo 输入可脱离 CLI 继续构建。若应用在写入期间失败，
检查报告中命名的恢复目录。

## 诊断并验证既有站点 {#check}

选择一个站点。`doctor` 检查工具、配置和实际解析的主题。`check` 还会在临时目录中构建，并检查站内链接、锚点、资源和受支持的机器输出。

```sh
oink doctor --site ./my-docs
oink check --site ./my-docs --release --json > check.json 2> check.log
```

检查时，`--release` 关闭两套 workspace 和环境变量指定的模块替换。`--keep-work` 保留临时目录供检查。`--config FILE` 可选择站内配置，`--base-url URL` 可指定带子路径的地址。

这份 CLI 在隔离构建时自动加上 `--panicOnWarning`。

**10 月 4 日候选版。** 下文记录了它的 `check links` 和 `--since` 工作流。六命令版直接运行 `check`，不接受位置参数指定检查名称。

## 选择检查并记录项目政策 {#project-policy}

**10 月 4 日候选版。**

项目需要显式检查政策时，在站点根目录创建普通文件 `oink.yaml`，在一个 YAML
文档中使用 `schema_version: oink.policy/v1`。语言、菜单、URL 和主题版本保留在
已有 Hugo/模块输入中。未知政策字段/分组、无效审阅和禁用的必需分组返回 `2`。

下面保留必需链接，并演示经审阅的问题与单独部署的 URL 范围。
请将示例路径和审阅元数据替换为项目的实际决策：

```yaml
schema_version: oink.policy/v1
checks:
  links: {enabled: true, required: true}
rules:
  ANCHOR_MISSING: warning
exclusions:
  - rule_id: REFERENCE_MISSING
    file: docs/legacy/index.html
    reason: Reviewed legacy reference awaiting removal
    reviewed_by: site-maintainer
    reviewed_at: "2026-10-03T00:00:00Z"
external_scopes:
  - url: https://example.org/status/
    reason: Separately deployed status application
    reviewed_by: site-maintainer
    reviewed_at: "2026-10-03T00:00:00Z"
```

规则使用确切诊断 ID 和 `error`、`warning` 或 `info`。
排除 glob 使用规范相对路径，不支持递归 `**` 和逃逸路径。
被排除的问题仍可见，附有 `disposition: "excluded"` 和审阅元数据。
检查不会把创建审阅记录作为副作用；政策不会改变必需构建/输入/工具失败和不支持覆盖的 `2`。

站点位于 `https://example.org/manual/` 时，同 origin 的 `/status/` HTML
引用通常会因位于发布 base path 之外而失败。经审阅的范围声明该应用单独部署，
但可访问性仍未检查。按完整路径段匹配，不包含 `/status-other/`。
范围不能隐藏 `/manual/` 内缺失目标，也不能豁免机器输出的必需本地引用。

没有政策时，`check` 启用必需的链接、翻译和风格检查。`check links`、
`check translations`、`check style` 分别选择一个必需引擎；未选中分组报告
可选 `not_checked`。显式政策分组可以关闭可选检查。每次检查仍保留其严格 Hugo 前提。

## 声明翻译覆盖 {#translations}

**10 月 4 日候选版。**

先读取 `check --json` 的 `data.pages` 中 Hugo 实际页面身份，再声明源 `Page.Path`
范围与必需的已启用语言。路径是 Hugo 源页面身份，不受 slug、URL、别名或语言
前缀影响。扩展同一个 `oink.yaml` 对象；下面的完整示例同时声明受保护正文与基线路径：

```yaml
schema_version: oink.policy/v1
checks:
  links: {enabled: true, required: true}
  translations: {enabled: true, required: true}
  style: {enabled: true, required: true}
translations:
  scopes:
    - path: /docs/handbook
      source_language: en
      required_languages: [zh]
      mode: localized
      drafts: include
      constraints:
        explicit_ids: true
        ids: [setup]
        placeholders: ["${SERVICE_NAME}"]
        code_labels: [bash]
        required_fields: [title]
        equal_fields: [weight]
style:
  protected:
    - file: content/docs/handbook.md
      literal: "${SERVICE_NAME}"
      count: 1
baseline: .oink/baseline.json
```

请使用项目实际页面路径、文件名、ID 和受保护字符串。`mode` 默认 `localized`，
`drafts` 默认 `include`。严格模式配合 `explicit_ids: true` 要求完整的已识别
显式 ID 对应；本地化模式保护选定 `ids`。占位符数量、指定围栏代码、必需点分字段
和点分值相等分别是显式约束。其他正文、标题数量和代码可以不同。

`drafts: ignore` 跳过草稿源页面，并将草稿目标视为不可用；`require-published`
要求源页面与必需目标存在于生产视图。Hugo 已知但禁用的语言为可选
`not_applicable`；未知语言导致政策加载失败。没有范围时，检查已有默认语言配对及
重复关系，但不要求全站普遍本地化。JSON `data.translations` 分别展示缺失、草稿
和哈希审阅状态。显式不可发布的分析包含草稿/未来/过期页面，从不替代生产输出或
发布这些页面。

## 检查源码规则与来源 {#native-content}

**10 月 4 日候选版。**

```sh
oink check style --site ./my-docs --json
```

通用规则检查已识别的显式 ID 和声明的受保护正文。解析器遵循 Hugo 生效的
`markup.goldmark.parser.attribute.title` 和 `.block`，以及
`markup.goldmark.extensions.passthrough.enable` 和配置的 `.delimiters`。
这些设置保留在 Hugo 配置中。解析器保留原始 UTF-8/CRLF/BOM 偏移，并接受未知但合法的
YAML/TOML/JSON front matter。代码、短代码主体、原始 HTML 和数学内容不参与
正文证据；围栏后面的属性不会被当作受支持的代码属性。必需源码语法不支持，或
声明的受保护输入不存在时，返回 `2`。

小型 OINK v1.1.0 原生目录对代码/表格冲突、弃用归属字段和公开主题丢弃的属性
提供建议。`data.native_rule_provenance` 记录不可变源码/许可证哈希。
只有实际公开模块缓存挂载经过 SHA 验证时才运行目录。其他版本、replacement、
vendor 副本和未知身份报告可选 `native-theme-rules: not_checked`，通用规则仍运行。
判断某个组件是否检查完整前，应先审阅这项覆盖。

## 审阅翻译并应用元数据计划 {#review-plans}

**10 月 4 日候选版。**

使用报告中的确切 Hugo ID 或无歧义捕获源文件名：

```sh
oink translations status --site ./my-docs --json
oink translations diff 'en:/docs/handbook' --site ./my-docs
oink translations review 'en:/docs/handbook' 'zh:/docs/handbook' \
  --site ./my-docs --reviewed-by site-maintainer \
  --reason 'Reviewed source and translation together' --plan /tmp/oink-review.json
oink plans apply /tmp/oink-review.json --site ./my-docs
```

审阅在候选验证后预览 `.oink/translations.json`（`oink.translations/v1`），
预览阶段不写站点。记录绑定完整源文件/译文的字节 SHA-256 和显式审阅人/理由/时间。
`--reviewed-at RFC3339` 可选，默认当前 UTC。无记录为 `unknown`；`current`、
`source_changed`、`translation_changed`、`both_changed` 描述审阅后的哈希变化，
不判断翻译准确度。修改时间不是审阅证据，`diff` 展示捕获的源码文本供比较。

明确确认已完成检查中审阅过的既有问题，并保持其可见：

```sh
oink baseline capture --site ./my-docs --reviewed-by site-maintainer \
  --reason 'Reviewed existing findings for this maintenance baseline' \
  --plan /tmp/oink-baseline.json
oink plans apply /tmp/oink-baseline.json --site ./my-docs
```

默认基线为 `.oink/baseline.json`（`oink.baseline/v1`）；政策 `baseline` 可以
选择其他规范相对文件。确认过的确切规则、规范化位置/指针及条件仍保留
`disposition: "baseline"` 和审阅元数据。严重度变化不会改变指纹，新条件仍阻断。
必需但未完成的工作不能被捕获或经基线隐藏。

两种预览命令均要求审阅人和理由。`--plan FILE` 创建新的 `oink.plan/v1` 文件而
不覆盖；省略时只打印已验证计划。运行 `plans apply` 前，审阅可读 diff、站点、
文件列表及基础字节/模式保护条件。该命令重新验证隔离候选，拒绝过期保护条件、
逃逸、`.git`、符号链接和非普通文件，仅写入计划选定文件；这些命令不使用
`--write`。部分写入失败会还原本次拥有且未变化的文件，保留编辑器后续字节、模式
或删除状态。报告的恢复目录保留原始/并发证据。

## 预览并应用单站点主题升级 {#upgrade}

在已有站点选择要测试的发布标签，审阅预览给出的模块变更。

```sh
oink upgrade --site ./my-docs --to v1.2.0 --json > upgrade-plan.json
```

检查模块差分和 `data.plan_id`。要应用计划，在相同站点和标签上加 `--write --expect-plan ID`，用审阅过的 ID 替换占位符。CLI 会验证候选站点，并保护已有未提交改动的模块文件。使用 `_vendor` 的站点需单独更新并审阅 vendored 文件。

## 通过 Hugo 预览与构建 {#hugo}

```sh
oink dev --site ./my-docs -- --port 1315 --bind 127.0.0.1
oink build --site ./my-docs -- --minify
```

`--` 后面的参数直接传给 Hugo。CLI 展示生效命令并转发进程取消。
`dev` 运行 `hugo server`；`build` 默认选择生产环境，并添加 `--panicOnWarning`。
这两项默认直接调用 Hugo，可能创建站点通常使用的产物与缓存文件，不执行
`oink check` 所包含的引用检查。

## 检查并导出一次构建 {#checked-artifacts}

**10 月 4 日候选版。**

在 `OINK_PUBLIC_BASE_URL` 中设置实际发布 URL，预备站点的准确依赖，再使用新产物
目录和单独的新清单：

```sh
OINK_ARTIFACT_DIR=$(mktemp -d)
oink build --check --site ./my-docs --release \
  --base-url "$OINK_PUBLIC_BASE_URL" \
  --destination "$OINK_ARTIFACT_DIR/public" \
  --manifest "$OINK_ARTIFACT_DIR/build-manifest.json" --marker
```

仅当本次操作需要下载依赖或必需远程资源时，才添加 `--network`。示例/本地发布地址
属于发布错误；普通诊断报告警告。`--release` 也独立检查实际公开主题解析，不以本地
Git 历史或声明 pin 代替证据。

Hugo 只渲染一份隔离生产产物。CLI 检查、封装并导出同一目录树，不重新构建，也不
修改站点源码。必需覆盖未完成时返回 `2`，发现阻断项时返回 `1`；两种结果都不会
产生已验证导出。显式翻译范围政策需要被排除发布的 Hugo 身份时，返回 `2`。
可以运行独立 `check`/`translations` 获取完整不可发布维护视图，或明确选择生产
政策。命令不根据文件名推断身份。

目标必须是新目录或空目录，且父目录已存在。清单必须是公开产物树之外的新文件。
既有条目保持不变；部分导出失败后仍明确标记为未验证。可选 `--marker` 仅在
`.well-known/oink-build.json` 添加产物身份；不传该参数时不添加标记。本地
`oink.artifact/v1` 清单记录原始输入身份、已知 Git 状态、生效设置/主题/工具、
必需覆盖、Hugo 路由及准确文件摘要/模式，不包含本机绝对路径或日志，以 `0600`
模式保存。请将它保留在上传树之外。

受管理构建仅允许 `--` 后的 `--minify`、`--gc`、`--ignoreCache` 与 `--noTimes`，
以及可选布尔形式 `=true`/`=false`。上文普通 `build` 示例仍透明透传 Hugo 参数。

## 验证产物与已部署站点 {#artifact-verification}

**10 月 4 日候选版。**

上传前立即离线检查导出目录：

```sh
oink artifacts verify --artifact "$OINK_ARTIFACT_DIR/public" \
  --manifest "$OINK_ARTIFACT_DIR/build-manifest.json"
```

这项检查比对准确文件集合、字节及完整模式。文件缺失、新增或修改会使先前身份失效。
上传这个目录，不再构建；启用标记时保留隐藏的 `.well-known` 文件。

完成单独授权的部署后，显式验证公开 URL：

```sh
oink verify --site "$OINK_PUBLIC_BASE_URL" \
  --manifest "$OINK_ARTIFACT_DIR/build-manifest.json" --network
```

验证读取每个声明文件与不同的实际 Hugo 路由，包括语言/子路径 URL，并比对有界
解码后的响应摘要、已记录的 HTML 规范 URL/语言身份及启用的标记。HTTP 无法检查本地
文件模式。错误内容、soft-404 或不同的已捕获身份返回 `1`。超时、认证/限流失败、
服务不可用及缺少必需标记返回 `2`；离开选定 origin/path 的跳转会被阻止。
命令不发现或发送凭据。构建的 `--network` 权限不授权这次后续请求或任何上传。

## 已撤下 CI 生成 {#ci-generation}

**10 月 4 日候选版。**

移除 `ci init`。CI 配置保留在站点或 Starter 中。
本地 CLI 验证不执行托管 CI，也不部署站点。`plans apply` 拒绝旧 CI 计划。

## 检查显式登记的站点 {#workspace-registry}

**10 月 4 日候选版。**

> [!NOTE] R6 受支持本地范围已接受
> 工作区与适配器示例通过归属/运行时、实际协议、四消费者一致性/保护及规范
> 源码/渲染门禁。A07/A15 受支持范围已在
> [R6 记录](/zh/docs/design/research/2026-10-03-cli-maintenance-acceptance-r6-r8/#r6)中本地接受。
> 这些示例不代表 CLI 已公开发布或平台刷新已经完成。

在选定项目旁创建独立登记文件，例如 `oink.workspace.yaml`。站点字段只有 `name`
与 `directory`；Hugo 设置保留在各站，检查政策保留在该站的 `oink.yaml`。

```yaml
schema_version: oink.workspace/v1
sites:
  - name: docs
    directory: ../docs-site
  - name: blog
    directory: ../blog-site
```

```sh
oink workspace list --workspace ./oink.workspace.yaml
oink workspace check --workspace ./oink.workspace.yaml --offline --json
oink workspace check links --workspace ./oink.workspace.yaml \
  --sites docs,blog --offline --json
oink check style --workspace ./oink.workspace.yaml --site docs --offline --json
```

| 命令 | 选择范围 |
| --- | --- |
| `workspace list --workspace FILE` | 不运行 Hugo，只列出显式条目 |
| `workspace check [GROUP] --workspace FILE [--sites NAME,NAME]` | 按登记顺序检查全部或准确子集 |
| `check ... --workspace FILE --site NAME` | 对一个登记名称运行普通单站检查 |
| `plans apply FILE --workspace FILE --site NAME` | 重新验证并只应用绑定该名称规范目录的计划 |

名称是区分大小写的 ASCII 标识符，符合 `[A-Za-z][A-Za-z0-9_-]{0,63}`。
非符号链接的普通登记文件只含一份严格 YAML 文档、1–64 个不重叠站点，最多
256 KiB。目录是相对其实际父目录的字面路径，或绝对路径；不展开环境变量/glob，
不发现同级站点。规范别名识别同一站点，不能重复登记。缺失目录仍列出；检查它
返回 `2`，其余显式站点仍继续检查。汇总优先级是 `2`、`1`、`0`，保留完整逐站
发现项与覆盖。省略 `--sites` 选择全部登记站点；显式列表拒绝空项、重复项和未知
名称，仍按登记顺序处理。

直接命令必须提供 `--site NAME`，没有默认登记站点。`init`、`artifacts`、`verify`
不接受登记选择。将审阅计划保存到站点外，再显式应用到同一个名称：

```sh
oink translations review en:/docs/manual zh:/docs/manual \
  --workspace ./oink.workspace.yaml --site docs \
  --reviewed-by 'Maintainer' --reason 'Reviewed terminology and examples' \
  --reviewed-at 2026-10-03T00:00:00Z --plan ./review.plan.json --offline
oink plans apply ./review.plan.json \
  --workspace ./oink.workspace.yaml --site docs --offline
```

审阅选择器使用你自己站点检查返回的实际页面身份。将绑定 `docs` 的计划改选为
`blog` 时，在源码写入前返回 `2`。预览、验证、新鲜度与字节/模式保护和直接单站
使用相同；不会自动更新其他登记或邻近站点。

## 配置已预备的可选工具 {#optional-checkers}

**10 月 4 日候选版。**

CLI 不安装 markdownlint、Vale 或 lychee。独立预备工具后，在选定站点的
`oink.yaml` 中增加显式配置。当前协议为 markdownlint-cli `0.49.1`、Vale `3.24.0`
与 lychee `0.24.2`；其他上报版本在完成验证前仍不受支持。

```yaml
schema_version: oink.policy/v1
tools:
  markdownlint:
    required: false
    config: .markdownlint.yaml
    timeout_seconds: 60
  vale:
    required: false
    config: .vale.ini
    timeout_seconds: 60
  lychee:
    required: false
    config: lychee.toml
    timeout_seconds: 60
```

`enabled` 默认 `true`，`required` 默认 `false`，`command` 默认与工具种类同名。
可以按名称或绝对路径选择一个已预备可执行文件；命令不是 shell 片段。配置必须是
捕获站点内的干净相对路径。进程时间默认 60 秒，非默认值限 1–300。缺失的可选工具
显示遗漏；必需工具缺失或协议不受支持返回 `2`。问题基线或降低规则严重度不能把
必需工作未完成变成成功。

Markdownlint 与 Vale 归属 `style`；lychee 归属 `links`。选择你准备运行工具的
检查组：

```sh
oink check style --workspace ./oink.workspace.yaml --site docs --offline --json
oink check links --workspace ./oink.workspace.yaml --site docs --network --json
```

第二条命令显式允许实际外部 HTTP 请求。没有 `--network` 时，不调用 lychee：
可选覆盖为 `not_checked`，必需覆盖返回 `2`。原生本地链接检查通过不能证明外部
可用性。HTTP `401`、`403`、`408`、`425`、`429`、`5xx`、DNS/TLS 失败与超时
是不确定结果，不是确定的断链。其他失败 `4xx` 响应是类型化发现项。外部位置保持
实际输出文件与 DOM pointer；CLI 不猜测其 Markdown 行号。

Markdownlint 使用声明式 JSON、YAML 或 TOML，例如：

```yaml
default: true
MD013: false
```

不支持 JS/JSONC 配置、自定义规则与 `extends`。CLI 将私有规则对象放在不可预测
JSON pointer 后，上游 rc 数据不会改变其有效规则。Vale 需要显式 INI 与捕获的风格。
受支持的最小配置是：

```ini
StylesPath = styles
MinAlertLevel = warning

[*.md]
BasedOnStyles = Project
```

在 `styles/Project/` 提供声明式规则文件。支持的规则种类是 `existence`、
`substitution`、`repetition`、`occurrence`、`consistency`、`capitalization` 与
`sequence`。Actions、scripts、packages、sync、转换资产与风格流水线需要人工
审阅，此适配器不执行它们。Lychee 只接受这些有界请求设置：

```toml
timeout = 10
max_retries = 0
max_concurrency = 8
```

允许范围为 1–300 秒、0–3 次重试、1–32 个并发请求。还接受字面 `cache = false`，
拒绝 `cache = true`。关闭缓存与预处理器，不接受任意额外工具参数。适配器不修复
或格式化源文件。代码正文不参与源码归因；markdownlint 仍能读取 Markdown 结构
和围栏/行内代码边界，Vale 使用纯正文遮蔽。私有遮蔽保留 front matter、短代码、
原始 HTML、已配置数学公式与属性周围已证明的 UTF-8/BOM/CRLF 边界；排除/生成
文本的发现项保留为遗漏。文字工具只读取已捕获的站点自有 Markdown。

解释退出码之前，检查 `data.adapters`、`adapter.KIND` 覆盖和原始 `evidence`。
每个适配器保留版本/可执行文件/配置哈希与协议来源。不传入调用者的代理 URL/凭据
与 Node 预加载设置；已验证运行时可以保留字面的 `NO_PROXY`/`no_proxy` 主机列表
数据。这不禁用所有操作系统代理路由，也不构成网络沙箱。网络检查不验证外部片段、
浏览器行为或远端内容身份。

## 已撤下本地 Studio {#studio}

**10 月 4 日候选版。**

CLI 移除 `studio`。使用普通编辑器与 `oink dev` 预览站点；通过 `inspect`
及结构化报告读取维护事实。带日期 R7 验收保留为对应输入的历史证据。

### 已撤下 Studio 视图 {#studio-views}

**10 月 4 日候选版。**

使用 `inspect`、`check` 与结构化报告读取页面和质量事实。

### 已撤下浏览器目标 {#studio-tests}

**10 月 4 日候选版。**

Studio 浏览器测试目标随实现移除。当前 CLI 验证使用 Go 与真实 Hugo 测试。

## 已撤下通用编辑 {#editing}

**10 月 4 日候选版。**

移除 `edit` 与 Studio 编辑。使用普通编辑器修改源码，再运行 `check`。
`new`、`move`、审阅记录与基线计划继续保留候选验证和字节/模式保护。
旧编辑计划会被拒绝，带日期 R8 记录保留为历史证据。

### 已撤下 edit 命令 {#editing-cli}

**10 月 4 日候选版。**

移除 `edit text|field|snippet|attachment` 命令族。
保留的有界文件流程见 `new --help` 或 `move --help`。

### 已撤下 Studio 编辑 {#editing-studio}

**10 月 4 日候选版。**

CLI 不提供编辑器，也不接受浏览器 Apply 请求。

### 保留计划审阅 {#editing-review}

**10 月 4 日候选版。**

保留的预览展示完整拟议 diff。保存新计划后，显式运行
`plans apply FILE --site DIR`。候选验证、源码/外部输入保护与并发编辑恢复仍为必要条件。

## 网络与离线运行 {#offline}

默认禁止网络访问；`--offline` 可以显式表达这一选择。缺少依赖会返回未完成结果。
CLI 不安装 Hugo，不下载 Go 工具链，不修改全局配置，也不启用遥测。只有明确需要时，
才允许当前操作联网：

```sh
oink check --site ./my-docs --network
```

`--network` 和 `--offline` 不能同时使用。诊断与验证操作使用临时缓存，在其中下载
依赖，并不意味着下一次离线运行已有持久缓存。需要可重复的离线工作流时，应在普通
Go 模块缓存中预备确切版本，并按上文显式设置 `GOMODCACHE`，同时包含站点所需的
全部传递依赖。隔离验证复用已预备的模块下载制品，不复用 Hugo 全局远程资源
（`GetRemote`）缓存。仅预热远程资源缓存，不能使这项检查离线运行。应将必需的远程
内容实际保存为站点本地资源，或为该次构建显式使用 `--network`。主题已经以内置本地
文件提供的资源无需这样的下载。

## 文本、JSON、YAML 与自动化 {#json}

直接运行 `oink check --site ./my-docs` 可阅读文字结果。脚本读取结果时，分别保存 JSON 和工具日志。

```sh
oink check --site ./my-docs --json > check.json 2> check.log
```

标准输出包含一个 `oink.result/v1` 对象。退出码 `0` 表示请求完成且没有阻断项，`1` 表示发现问题，`2` 表示必要工作未完成。判断结果时应同时查看覆盖记录。

**10 月 4 日候选版。** 它还支持 `--yaml`、`-J`、`-Y` 和 `--verbose`。六命令版使用完整选项 `--json`。

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/start/cli.zh.md)
