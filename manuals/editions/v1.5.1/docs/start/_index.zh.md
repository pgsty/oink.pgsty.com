---
title: 快速上手
linkTitle: 快速上手
description: 从官方 OINK Starter 建立可运行的本地基线，再依次定制内容、语言、品牌、集成与部署。
weight: 20
icon: fa-solid fa-rocket
no_list: true
search_keywords: [快速上手, agent 技能, AI agent, OINK Starter, 模板, 安装, Hugo, 本地预览, 部署]
aliases:
  - /docs/tutorial/
  - /docs/tutorial/prerequisites/
  - /docs/tutorial/project-site/
---

新建站点推荐从公开的 GitHub 模板
[`pgsty/oink-starter`](https://github.com/pgsty/oink-starter) 开始。该模板固定了已发布的 OINK 版本，开箱即可构建，仅包含干净的示例内容与部署 workflow，不夹带本站的回归测试套件。

> [!NOTE] 环境要求
> OINK 站点使用 Git、Go 1.27.3 或更高版本，以及 Hugo Extended {{% param hugoMinVersion %}} 或更高版本构建（使用 Hugo 内置 Sass 编译器，无需安装 Node.js、npm 或外部 Sass）。
> 保留 Hugo 的 LibSass 弃用告警，并检查其他诊断。使用旧 Starter 快照时，把工作流里的 Hugo 版本更新到这里列出的版本。

## 用 AI agent 建站 {#agent-skill}

OINK 发布了一个 agent 技能 **Oink 建站**（`oink-site`）：一个 Markdown 文件，教编程
agent 搭建、迁移和打磨 OINK 站点，内含 OINK 自家站点的审阅标准和[案例库](/zh/case/)
中的经验。语法细节它会让 agent 回来查本文档，并要求 agent 在浏览器里检查自己的成果。

- English：[https://oink.pgsty.com/skill.md](https://oink.pgsty.com/skill.md)
- 简体中文：[https://oink.pgsty.com/skill.zh.md](https://oink.pgsty.com/skill.zh.md)

保存为技能后，开启一个新的 agent 会话：

```bash {tab="Claude Code"}
mkdir -p ~/.claude/skills/oink-site
curl -fsSL https://oink.pgsty.com/skill.zh.md -o ~/.claude/skills/oink-site/SKILL.md
```

```bash {tab="Codex"}
mkdir -p ~/.codex/skills/oink-site
curl -fsSL https://oink.pgsty.com/skill.zh.md -o ~/.codex/skills/oink-site/SKILL.md
```

然后描述你想要的站点，例如“用 oink-site 技能为这个项目搭建一个中英双语文档站”。
没有技能目录的 agent，把地址交给它就能直接读取。想要英文版，把地址换成
`skill.md`。重新下载即可更新；文件里写明了它对应的 OINK 版本。

## 下一步 {#next}

继续阅读[完整 Starter 教程](/zh/docs/start/starter/)。如果模板有你不需要的结构，
按[仓库导览](/zh/docs/start/anatomy/)安全删减。只有在给既有站点接入 OINK，或者
明确想亲手组装每个文件时，才走[从零建站](/zh/docs/start/from-scratch/)路径。

## 选择起点 {#choose}

| 你手上有 | 走这条路 | 最后得到 |
| --- | --- | --- |
| 什么都还没有 | [OINK Starter](/zh/docs/start/starter/) | 一个中、英、法三语的精简 Docs、Blog、Book 站点，附 GitHub Pages 与 Cloudflare Pages workflow |
| 一个有内容的 Hugo 站点 | [从零安装](/zh/docs/start/from-scratch/) | 加上主题模块和三项 Goldmark 设置后，原有内容由 OINK 渲染 |
| 一个 Docsy 站点或旧版 OINK 站点 | [版本升级](/zh/docs/admin/upgrade/) | 内容不变，受支持的语法完成迁移，站点覆盖逐项审过 |

## 五分钟建立基线 {#baseline}

1. ### 安装工具 {#tools}

   安装 Git、Go 1.27.3 或更新版本，以及 Hugo Extended 0.168.0 或更新版本。Hugo
   输出必须包含 `extended`：

   ```console
   $ go version
   go version go1.27.3 darwin/arm64
   $ hugo version
   hugo v0.168.0+extended+withdeploy darwin/arm64
   ```

   macOS 可以执行 `brew install git go hugo`。Linux 与 Windows 请按官方
   [Hugo 安装指南](https://gohugo.io/installation/)和
   [Go 下载页](https://go.dev/dl/)安装，并确认选择 Hugo **Extended**。

1. ### 创建或克隆站点 {#clone}

   准备长期维护时，请打开 Starter 仓库并点击 **Use this template**，然后克隆
   GitHub 为你创建的新仓库。只想在本机评估原始模板时执行：

   ```bash
   git clone https://github.com/pgsty/oink-starter.git my-docs
   cd my-docs
   git checkout --detach f648c37d0daeb54581707eb4bba69ab912099f1c
   hugo server
   ```

1. ### 打开基线 {#open}

   打开 <http://localhost:1313/>。默认 Starter 还在 `/zh/` 发布中文，在 `/fr/`
   发布法语。开始修改前，先确认 Docs、Blog、Book、本地搜索、语言切换与深浅色
   模式都能工作。

1. ### 完成一个可见修改 {#first-change}

   修改 `hugo.yaml` 顶部的站名与规范 URL，再修改 `data/home/en.yaml` 中的一句话。
   浏览器刷新后能同时看到两处变化，才算证明配置、内容与固定版本的主题已经正确连通。
{.steps}

## 换成自己的站点 {#learning-path}

每次只改一层，改完就预览。出了问题，你立刻知道是哪一处修改引起的。

- [使用 OINK Starter](/zh/docs/start/starter/) — 完整流程：语言、身份、首页、内容、导航、品牌、集成、部署，按这个顺序来。
- [Starter 仓库导览](/zh/docs/start/anatomy/) — 哪个文件管站点的哪一部分，哪些可以删。
- [编写页面](/zh/docs/write/pages/) — front matter、标题、链接、图片与草稿。
- [组件总览](/zh/docs/components/) — 提示块、标签页、图表等组件，等内容树稳定后再加。
- [品牌外观](/zh/docs/customize/brand/) — Logo、强调色、字体、页宽与自定义 CSS。
- [发布上线](/zh/docs/admin/deploy/) — 使用自带的 GitHub Pages 或 Cloudflare Pages workflow，并检查线上站点。
{.cards}

## 发布门禁 {#publication-gate}

首次推送前，先在本地执行与 Starter workflow 一致的生产构建：

```bash
hugo --cleanDestinationDir --gc --minify --environment production \
  --printPathWarnings
```

确认命令正常退出并输出 `Total in …`，且 `public/` 下已生成各语言根目录以及代表性的 Docs、Blog、Book 页面。构建时请保持告警可见以便审阅，请勿启用 `--panicOnWarning` 或 `HUGO_PANICONWARNING`（Hugo 内置 LibSass 的弃用提示属预期现象）。推送后，再进一步核对 CI workflow 状态与线上公开地址的渲染结果。

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/start/_index.zh.md)
