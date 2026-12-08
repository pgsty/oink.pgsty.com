---
title: xue.ringsaturn.me/docs
linkTitle: Xue
description: >-
  Xue 是一款基于 Zarr v3、WebGL 与 Rust/wasm 的浏览器实时气象与雷达卫星回放项目，采用 OINK Paper 风格配合 Hugo Content Adapter 将原生仓库文档与 Rust API 统一发布。
images: [featured.webp]
site_url: https://xue.ringsaturn.me/docs/
case_group: community
case_featured: true
weight: 60
date: 2026-11-30
search_keywords: [xue, 气象, 雷达, 卫星, Zarr, WebGL, Rust, wasm, 社区案例, Content Adapter]
tags: [社区, 文档, 工程]
---

[xue.ringsaturn.me/docs](https://xue.ringsaturn.me/docs/) 是开源浏览器气象可视化项目 **Xue（雪）** 的技术规范与开发者文档站。项目将 GFS、ECMWF、AIFS、HRRR、MRMS、Himawari 与 GOES 等气象模型和观测数据打包为静态 Zarr v3 存储，通过 WebGL 图层与 Rust/wasm 解码器在浏览器内直接回放。站点维护在 [`ringsaturn/xue`](https://github.com/ringsaturn/xue) 仓库中，共 36 页英文文档，采用 OINK 的 `paper` 风格部署在 `/docs/` 子路径下，并与在线 Viewer 及 Rust API 文档同源衔接。项目作者同时向 OINK 1.9 贡献了 `capabilities` 首页分区的高亮代码图示支持。

## 它展示了什么 {#what-it-demonstrates}

- 使用 Hugo Content Adapter（`content/_content.gotmpl`）直接挂载仓库 `docs/*.md`，让原始 Markdown 在 GitHub 上依然保持自然可读而无需重复拷贝。
- 在同一域名下将 OINK 文档站（`/docs/`）、实时 WebGL 应用与生成的 `rustdoc` API 文档平滑衔接。
- 用 OINK Paper 风格将大气风场可视化首屏与严谨的数据格式规范和开发指南结合在一起。

→ [首页与落地页](/zh/docs/customize/home/) · [页面与目录结构](/zh/docs/write/pages/) · [全部 OINK 案例](/zh/case/)
