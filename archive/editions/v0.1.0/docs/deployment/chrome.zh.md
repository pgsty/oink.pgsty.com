---
title: 页面外壳
description: 主题会在每个页面中渲染完整的品牌导航外壳。
---

主题会在每个适用页面中完整渲染顶部导航栏、侧栏、目录、搜索入口和页脚。无论是常规构建、预览、离线归档、搜索爬虫，还是不运行 JavaScript 的客户端，这都是唯一且规范的生产结构。

本主题不包含上游实验性的 `td.chrome = shared` 供体/恢复模式。`params.td.chrome`
设置不会产生任何效果，迁移站点时应将其删除。只保留一套服务端渲染结构，可以避免出现第二套视觉实现，并让导航、语言选择、无障碍语义和离线行为保持确定。

请使用 Hugo 压缩和托管层压缩来减少传输体积：

```sh
hugo --gc --minify
```

交互式外壳脚本只会增强已经渲染的标记，不负责重建缺失的导航区域。

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/deployment/chrome.zh.md)
