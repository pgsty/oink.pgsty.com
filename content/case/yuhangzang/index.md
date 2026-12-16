---
title: yuhangzang.github.io
linkTitle: Yuhang Zang
description: >-
  Yuhang Zang’s bilingual research site turns a single publication list into searchable paper pages and downloadable citations.
images: [featured.webp]
site_url: https://yuhangzang.github.io/
case_group: community
weight: 345
date: 2026-12-16
search_keywords: [Yuhang Zang, academic homepage, publications, BibTeX, CVPR, Node.js, bilingual]
tags: [Community, Personal, Bilingual]
---

[Yuhang Zang](https://yuhangzang.github.io/) gives visitors a short research profile and a featured project on the home page. The [publications page](https://yuhangzang.github.io/publications/) opens with 13 selected papers. A reader looking for a particular conference can switch to **Full List** and choose **CVPR** to narrow the full set of 71.

## What it demonstrates {#what-it-demonstrates}

- Try the year and topic filters, open a paper, then look for its BibTeX entry. The list supports discovery, while each paper has a URL a colleague can cite.
- The [site generator](https://github.com/yuhangzang/yuhangzang.github.io#readme) uses Node.js to build paper pages and citation exports from `data/publications.json`. Chinese summaries use the same paper IDs in a separate file, so the [Chinese list](https://yuhangzang.github.io/zh/publications/) can share the author order and venue metadata.
- The filters and exports belong to the site. Hugo renders both languages with OINK’s Paper preset and the author’s own templates.

→ [Languages](/docs/customize/i18n/) · [Layouts and page types](/docs/customize/layout/) · [All OINK cases](/case/)
