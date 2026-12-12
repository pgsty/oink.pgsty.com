---
title: Landing Markdown 内容
description: 独立渲染的 Markdown 保留代码块标识和内容样式。
search_exclude: true
comments: false
layout: landing
outputs: [HTML, print]
sections:
  - type: hero
    data:
      title: Landing Markdown 内容
  - type: markdown
    id: first-markdown
    data:
      title: 第一段 Markdown
      body: |
        参阅[第二段](#second-markdown)。

        ```text {title="first.txt" collapse="3"}
        first 01
        first 02
        first 03
        first 04
        first 05
        first 06
        first 07
        first 08
        first 09
        first 10
        first 11
        first 12
        ```
  - type: markdown
    id: second-markdown
    data:
      title: 第二段 Markdown
      body: |
        ```text {title="second.txt" collapse="3"}
        second 01
        second 02
        second 03
        second 04
        second 05
        second 06
        second 07
        second 08
        second 09
        second 10
        second 11
        second 12
        ```
  - type: cards
    id: action-names
    data:
      items:
        - {title: '   ', desc: '**安装文档**', url: /docs/start/}
        - {text: 发行说明, url: /release/}
  - type: metrics
    id: metric-actions
    data:
      items:
        - {label: 版本数, value: 2, link_label: '   ', url: /docs/customize/versions/}
        - {label: 历史, value: 1, link_label: 查看发布记录, url: /release/}
---
