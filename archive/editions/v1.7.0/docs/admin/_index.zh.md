---
title: 维护管理
linkTitle: 维护管理
description: 把写好的站点从本机送到线上，并让它在线上稳定运行。
weight: 60
icon: fa-solid fa-screwdriver-wrench
search_keywords: [维护, 运维, 部署, 上线, 预览, 升级, 排错, operations, deploy, preview, upgrade, troubleshooting]
cascade:
  categories: [维护管理]
# The body's task map links every child page; the generated card list
# would repeat it. The Markdown output still lists the children.
no_list: true
---

内容写好之后，剩下的事都在这一栏：在本机预览改动，构建并托管产物，接入评论与访问统计，升级主题版本，以及构建失败或页面出错时查清原因。

## 按任务查找 {#where-to-go}

| 我想… | 去读 |
| --- | --- |
| 边写边看到改动 | [本地预览](/zh/docs/admin/preview/) |
| 构建用于部署的 `public/` 目录 | [本地预览](/zh/docs/admin/preview/#production-build) |
| 发布到 GitHub Pages、Cloudflare Pages、Netlify 或自己的服务器 | [发布上线](/zh/docs/admin/deploy/) |
| 把站点放在 `example.com/docs/` 这样的子路径下 | [发布上线](/zh/docs/admin/deploy/#baseurl) |
| 不让预览部署被搜索引擎收录 | [发布上线](/zh/docs/admin/deploy/#preview-builds) |
| 让读者在页面底部留言 | [启用评论](/zh/docs/admin/comments/) |
| 用 Google Analytics、Plausible 等服务统计访问 | [分析与 SEO](/zh/docs/admin/analytics/) |
| 确认搜索引擎正确收录了站点 | [分析与 SEO](/zh/docs/admin/analytics/#indexing) |
| 升级 OINK，或从 Docsy、OINK 0.4 迁移 | [版本升级](/zh/docs/admin/upgrade/) |
| 排查构建报错、搜索无结果或页面 404 | [排错与检查](/zh/docs/admin/troubleshooting/) |

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/admin/_index.zh.md)
