---
title: c2j.github.io/ogsql-parser
linkTitle: OGSQL Parser
description: >-
  OGSQL Parser 的命令行和 Rust 文档共用一份双语参考，涵盖 61 条 SQL 检查规则。
images: [featured.webp]
site_url: https://c2j.github.io/ogsql-parser/
case_group: community
weight: 245
date: 2026-12-16
search_keywords: [OGSQL Parser, openGauss, GaussDB, SQL, Rust, 命令行, 双语, 规则手册]
tags: [社区, 文档, 双语]
---

[OGSQL Parser](https://c2j.github.io/ogsql-parser/) 有两类读者。想试一条命令，可以打开[命令行参考](https://c2j.github.io/ogsql-parser/docs/cli/)。要把解析器接入 Rust 应用，可以从[开发指南](https://c2j.github.io/ogsql-parser/docs/library/)读起。遇到同一条 SQL 检查提示时，两类读者都需要查到相同的规则定义。

## 它展示了什么 {#what-it-demonstrates}

- 对照[英文规则页](https://c2j.github.io/ogsql-parser/docs/linter/)和[中文规则页](https://c2j.github.io/ogsql-parser/zh/docs/linter/)。两边都从示例讲起，解释四个严重级别，再按编号分组列出 61 条规则。切换语言后，读者仍可以按原来的编号查找。
- 整份规则手册放在一个长页面里。读者可以从右侧目录跳到某一组规则，再用左侧导航回到命令行参考或开发指南。
- 项目把两种语言的文档放在同一个 [`docs/` 目录](https://github.com/c2j/ogsql-parser/tree/main/docs)下，还在顶部导航提供了离线手册下载入口。

→ [多语言](/zh/docs/customize/i18n/) · [导航与菜单](/zh/docs/customize/navigation/) · [全部 OINK 案例](/zh/case/)
