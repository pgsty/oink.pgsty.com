---
title: OINK 发布注记
version_shared: true
linkTitle: 发布
description: Oink 发布说明、仅依赖 Hugo 的构建要求与历次升级记录
search_keywords: [OINK 发布, 发布注记, 更新日志, 版本历史, 版本升级]
weight: 60
type: blog
icon: fa-solid fa-tags
aliases: [/blog/release/]
sidebar_root_for: self
sidebar_root_link_self: true
footer_style: fat
comments: true
backlinks: false
navbar_autohide: false
blog_index: table
blog_index_toggle: true
# 整节按沉浸式呈现:小节题图作 hero 开场,无侧栏和面包屑,
# 右栏是去掉分类法云的随文目录。索引页自己带一份键(cascade 不
# 作用于声明它的页面),再把同一配方传给下面的每篇发布注记。
images: [/images/releasenote.webp]
featured_image: hero
sidebar_enabled: false
toc_taxonomies: false
# 分区身份：发布注记用翠绿色。
cascade:
  theme_color: '#047857'
  theme_color_dark: '#34d399'
  type: blog
  navbar_autohide: false
  images: [/images/releasenote.webp]
  featured_image: hero
  toc_style: flow
  toc_taxonomies: false
  sidebar_enabled: false
  footer_style: fat
  comments: true
  reading_time: true
  share: [x, bluesky, mastodon, reddit, hackernews, email, copy]
  feedback: false
  search_boost: 0.9
---

> [!NOTE] 按版本保留的历史记录
> 每篇发布说明记录对应版本发布时的要求与验收结果。当前 Hugo 与 Go 要求见[工具链契约](/zh/docs/design/architecture/#hugo-toolchain)。

[OINK 1.9.0](/zh/release/1.9.0/) 支持在一次 Hugo 构建中发布多个版本的手册和受众空间。读者可以在当前版本内搜索、并排对照译文或其他版本，也可以分享当前版本的页面地址。

1.3.1 引入的改动及其作者见[阅读修复与贡献者致谢](/zh/release/1.3.1/#thanks)。
