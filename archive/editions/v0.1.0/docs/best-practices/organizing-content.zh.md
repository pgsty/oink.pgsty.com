---
title: 组织内容
description: 关于如何组织文档站点的可选指导和建议。
---

[Docsy 示例站点](https://example.docsy.dev/about/)按读者要完成的任务划分文档。

## 必须采用这种结构吗？ {#do-i-need-to-use-this-structure}

当然不必！示例站点的结构面向功能众多、潜在任务复杂、参考资料丰富的大型产品和大型文档集。对于更简单的文档集（比如本站），围绕用户需要了解的具体功能来组织文档就很好。即使面对大型文档集，你也可能发现这套结构不能直接照搬，或者没有必要用到其中的全部分区类型。

不过，我们建议至少提供以下内容（本站也是如此）：

- 产品的
  **概览**——可以放在文档首页，也可以单独成页，用来告诉用户为什么值得关注你的项目；
- **开始使用** 页面；
- 一些 **示例**。

可以为经常遇到的任务编写操作指南。如果想沿用这本 OINK 手册的结构，可把[文档站](https://github.com/pgsty/oink.pgsty.com/tree/d9b13d8809951786283af210451b4ae3f0eb6396/content/docs)中的 `content/docs/` 复制到自己的站点。目录布局见[添加内容](/zh/docs/content/adding-content/#organizing-your-documentation)。

## 为什么采用这种结构？ {#why-this-structure}

Docsy 示例站点用“开始使用”引导读者完成第一个任务，用“示例”提供可复制的样例。读者需要重复执行某项操作时，可以单独编写任务指南。概念解释或参数资料积累到一定规模，再为它们建立独立分区。

## 写作风格指南 {#writing-style-guide}

本指南和示例站点只介绍如何把文档内容组织成页面和分区。至于每个页面应如何组织和撰写内容，我们推荐参考
[Google 开发者文档风格指南](https://developers.google.com/style/)，尤其是其中的[风格指南要点](https://developers.google.com/style/highlights)。

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/best-practices/organizing-content.zh.md)
