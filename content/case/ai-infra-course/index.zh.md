---
title: AI Infra 可视化课程
linkTitle: AI Infra 可视化课程
description: >-
  17 章交互课件保留了原有 HTML 动画，第一课就能让 CPU 和 GPU 跑一场比赛。
images: [featured.webp]
site_url: https://fadewalk.github.io/ai-infra-visual-course/
case_group: community
weight: 232
date: 2026-12-16
search_keywords: [AI Infra, fadewalk, GPU, 交互课程, 可视化, HTML 课件, 短代码]
tags: [社区, 文档, 中文]
---

打开 [AI Infra 可视化课程](https://fadewalk.github.io/ai-infra-visual-course/)的[第一课](https://fadewalk.github.io/ai-infra-visual-course/01_hardware_architecture/01_gpu_vs_cpu/)，找到 CPU 和 GPU 赛跑。先跑 512 个互相独立的小任务，再换成前后相依的 12 步。对比两轮进度条，就能看出等待上一步结果会怎样影响并行计算。

## 它展示了什么 {#what-it-demonstrates}

- [课程目录](https://fadewalk.github.io/ai-infra-visual-course/catalog/)从 17 章、59 个可视化页面中挑出 14 节主线课。只想弄懂访存延迟的读者，可以直接跳到[延迟金字塔](https://fadewalk.github.io/ai-infra-visual-course/01_hardware_architecture/02_latency_pyramid/)。
- [课程仓库](https://github.com/fadewalk/ai-infra-visual-course#readme)保留了原始 HTML 课件。迁移脚本为每一课生成一个 Hugo 页面包，`index.md` 里放标题、摘要等信息，`body.txt` 里放正文和交互脚本。
- 作者自写的 `raw-lesson` 短代码负责读入课件，OINK 提供导航、本地搜索和外观切换。修改课程时，作者仍然编辑原始 HTML。

→ [编写页面](/zh/docs/write/pages/) · [本地搜索](/zh/docs/customize/search/) · [全部 OINK 案例](/zh/case/)
