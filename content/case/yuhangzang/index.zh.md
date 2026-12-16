---
title: yuhangzang.github.io
linkTitle: 臧宇航
description: >-
  臧宇航的双语学术主页用同一份论文数据生成中英文详情页和引用文件。
images: [featured.webp]
site_url: https://yuhangzang.github.io/
case_group: community
weight: 345
date: 2026-12-16
search_keywords: [臧宇航, Yuhang Zang, 学术主页, 论文库, BibTeX, CVPR, 双语]
tags: [社区, 个人, 双语]
---

[臧宇航的主页](https://yuhangzang.github.io/)用一屏介绍研究方向和代表项目。[论文库](https://yuhangzang.github.io/publications/)默认只列 13 篇代表作。想找某个会议的论文，可以切到 **Full List**，再点 **CVPR**，从全部 71 篇论文里筛选。

## 它展示了什么 {#what-it-demonstrates}

- 用年份和研究方向缩小范围，打开单篇论文，再找它的 BibTeX 条目。列表适合浏览，每篇论文又有可以单独引用的地址。
- [站点生成脚本](https://github.com/yuhangzang/yuhangzang.github.io#readme)用 Node.js 从 `data/publications.json` 生成论文页和引用文件。中文摘要单独存放，按论文 ID 关联，[中文版](https://yuhangzang.github.io/zh/publications/)可以沿用同一份作者顺序和发表信息。
- 筛选和导出由站点自行实现。Hugo 使用 OINK 的 Paper 风格和作者编写的模板渲染两种语言的页面。

→ [多语言](/zh/docs/customize/i18n/) · [布局与页面类型](/zh/docs/customize/layout/) · [全部 OINK 案例](/zh/case/)
