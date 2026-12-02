---
title: OINK CLI
linkTitle: CLI
description: "了解可选的 OINK 命令行工具能做什么，以及如何构建尚未发布的本地候选版。"
weight: 80
type: docs
icon: fa-solid fa-terminal
comments: false
aliases:
  - /docs/start/cli/
  - /docs/start/cli-overview/
---

可选的 `oink` 命令行工具可以建站、检查 Hugo 产物或预览主题升级。站点仍由 Hugo 渲染。CLI 在独立仓库中开发，当时仍是本地构建的 `0.1.0-dev`。

## 能做什么 {#capabilities}

| 命令 | 用途 |
| --- | --- |
| `oink init` | 从固定的 Starter 创建站点并选择语言。 |
| `oink doctor` | 检查工具、配置和实际解析的主题来源。 |
| `oink check` | 在临时目录中构建，检查链接、锚点、资源和受支持的输出。 |
| `oink dev` / `oink build` | 运行 Hugo 预览服务或生产构建。 |
| `oink upgrade` | 预览主题模块文件的变更，审阅后再应用。 |

下面固定的源码提供六个命令，支持用 `--json` 输出 JSON。10 月 4 日的本地维护候选版另有 `new`、`move`、翻译审阅、工作区、产物检查和 `--yaml`。使用这些示例前，先在所用二进制的帮助中确认相应命令或选项。[维护候选版说明](/zh/docs/design/decisions/cli/)

## 本地试用 {#try-locally}

在新克隆的 `oink-cli` 仓库中，用 Go 1.27.4 或更新版本和 Make 构建。

```sh
cd oink-cli
git switch --detach e471a571ba69f2b938c98688f58b882869b481c2
make deps
make build
./bin/oink --help
./bin/oink doctor --site ../my-docs
./bin/oink check --site ../my-docs
```

将 `../my-docs` 换成你的站点目录。这份 CLI 检查 Hugo Extended 0.169.0 或更新版本。它的 Starter 使用 Hugo Extended 0.169.0 或更新版本，声明 Go 1.27.0，并固定 OINK v1.3.2。

`make deps` 预备构建依赖。模块缓存就绪后，站点命令可离线运行；某次调用需要尚未缓存的输入时，加上 `--network`。`upgrade` 默认预览变更。`dev` 和 `build` 会写入正常的 Hugo 产物和缓存。

## 延伸阅读 {#further-reading}

- [10 月 4 日的维护候选版](/zh/docs/design/decisions/cli/)
- [维护路线图](/zh/docs/design/proposals/oink-cli-maintenance-roadmap/)

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/cli.zh.md)
