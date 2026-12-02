---
title: 创作内容
linkTitle: 创作内容
description: "编写文档页、博客文章、书籍、图片相册、发布页与 API 参考，并把它们组织成侧栏。"
weight: 30
icon: fa-solid fa-pen-nib
cascade:
  categories: [创作内容]
aliases:
  - /docs/content/
  - /docs/scenarios/
---

本栏覆盖 OINK 支持的几种内容类型：文档页、博客文章、书籍、发布下载页、OpenAPI 参考。它们共用同一套 Markdown 与 front matter，各自另有约定。

## 一页文档的构成 {#anatomy}

一页文档是一个 Markdown 文件。文件开头两行 `---` 之间是 front matter，即页面元数据：标题、侧栏短名、描述、排序。其余部分是正文，内容为普通 Markdown 加 OINK 的原生组件。下面是一个完整页面：

```markdown {title="content/docs/install.zh.md"}
---
title: 安装 Pigsty
linkTitle: 安装
description: 在一台干净的 EL 9 机器上装出可用的 PostgreSQL 集群。
weight: 20
---

## 前提条件 {#prerequisites}

一台能 SSH 登录的 Linux 机器，`sudo` 免密，Python 3.11 或更高版本。

> [!IMPORTANT]
> 安装脚本会改写 `/etc/yum.repos.d/`，先备份。
```

存为 `content/docs/install.zh.md`，运行 `hugo server` 后页面出现在 `/zh/docs/install/`，侧栏出现「安装」一行。

## 按任务查找 {#map}

| 我想… | 去读 |
| --- | --- |
| 写一篇文档页：front matter、标题锚点、链接、图片、草稿 | [编写页面](/zh/docs/write/pages/) |
| 用纯 Markdown 写提示块、标签页、步骤、卡片或参数表 | [OINK 的 Markdown 扩展](/zh/docs/write/pages/#extensions) |
| 安排目录树与侧栏：`_index.md`、`weight`、图标、折叠、多根侧栏 | [组织内容](/zh/docs/write/organize/) |
| 查某个 front matter 键的作用 | [页面参数](/zh/docs/write/frontmatter/) |
| 发布博客文章或版本公告，附带 RSS | [博客与文章](/zh/docs/write/blog/) |
| 出版一本书：章节编号、图表式例、交叉引用、整本打印 | [书籍出版](/zh/docs/write/book/) |
| 发布图片相册：目录结构、元数据、布局与图片查看器 | [Expo 相册](/zh/docs/write/expo/) |
| 做一个发布下载页：版本卡片、资产表、校验和 | [发布与下载页](/zh/docs/write/releases/) |
| 发布 OpenAPI 参考 | [API 文档](/zh/docs/write/openapi/) |
| 用两种语言写作：成对文件、对齐的锚点、未翻译的页面 | [多语言](/zh/docs/customize/i18n/) |
| 查某个组件的语法与参数 | [组件总览](/zh/docs/components/) |

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/write/_index.zh.md)
