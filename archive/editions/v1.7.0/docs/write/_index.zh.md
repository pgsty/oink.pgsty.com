---
title: 创作内容
linkTitle: 创作内容
description: 编写文档页、博客文章、书籍、图片相册、发布页与 API 参考，并把它们组织成侧栏。
weight: 30
icon: fa-solid fa-pen-nib
cascade:
  categories: [创作内容]
aliases:
  - /docs/content/
  - /docs/scenarios/
# The body's task map links every child page; the generated card list
# would repeat it. The Markdown output still lists the children.
no_list: true
---

读者看到的一切都来自 `content/` 下的 Markdown 文件，本栏讲怎么写它们：一篇文档页、构成侧栏的目录树，以及自带版式的各类内容，如博客文章、书籍、图片相册、发布页和 API 参考。它们共用同一套 Markdown 写法和同一组 front matter 键，所以在[编写页面](/zh/docs/write/pages/)里学到的，换到其它类型同样适用。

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
