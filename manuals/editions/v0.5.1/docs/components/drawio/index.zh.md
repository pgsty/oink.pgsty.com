---
title: Draw.io
linkTitle: Draw.io
description: "把 Draw.io 导出的图当普通图片发布，读者可以在 Draw.io 编辑器里打开、修改并下载。"
weight: 140
search_keywords: [drawio-server, Draw.io, diagrams.net, drawio, mxfile, 可编辑图, SVG, 编辑按钮]
---

从 Draw.io 导出的图可以带着自己的源文件。把这样的导出文件当作普通 Markdown 图片放进页面，主题会给它加一个编辑按钮，在 Draw.io 编辑器里打开这张图；读者或同事可以直接修改并下载结果，不必对着截图重画。没有围栏，也没有 shortcode，唯一的要求是导出 SVG 或 PNG 时勾选「Include a copy of my diagram」。只供查看的图按普通[图片](/zh/docs/components/image/)处理即可。

## 最简例子 {#minimal}

写法与普通图片相同，文件名不受限制，`.drawio.svg` 只是惯例。

```markdown {title="源码"}
![Hugo 构建流水线：content 目录经 Hugo 产出 public 目录](pipeline.drawio.svg)
{width="620" height="140"}
```

![Hugo 构建流水线：content 目录经 Hugo 产出 public 目录](pipeline.drawio.svg)
{width="620" height="140"}

这张图嵌着一份 `mxfile` 副本，因此被包进了 `.drawio` 容器。鼠标移到图上时，右下角出现一个铅笔按钮；点击后在当前页面盖一层全屏 iframe，加载站点配置的编辑器。

## 副本检测 {#detection}

起决定作用的是文件内容：嵌有 Draw.io 副本的导出文件会得到按钮，其它图片不会。下面这张手绘 SVG 与上面那张的写法、属性行完全相同，但它没有副本，所以没有按钮：

```markdown {title="源码"}
![文档外壳的三栏：侧栏、正文、目录](plain-shell.svg)
{width="620" height="140"}
```

![文档外壳的三栏：侧栏、正文、目录](plain-shell.svg)
{width="620" height="140"}

## 带图注 {#caption}

Draw.io 图由普通的图片渲染钩子处理，[图片](/zh/docs/components/image/)的所有属性都适用。加上 `caption` 得到带图注的 figure，编辑按钮仍在图上。

```markdown {title="源码"}
![Hugo 构建流水线](pipeline.drawio.svg)
{caption="内容、配置与主题模板汇进 Hugo，产出 public/ 目录" width="620" height="140"}
```

![Hugo 构建流水线](pipeline.drawio.svg)
{caption="内容、配置与主题模板汇进 Hugo，产出 public/ 目录" width="620" height="140"}

## 编号成书里的图 {#numbered}

加上 `{#id num=…}`，它就成为一张编号图，可以被 `xref` 引用，也会出现在图目录里：

```markdown {title="源码"}
![Hugo 构建流水线](pipeline.drawio.svg)
{#fig_pipeline num="1-1" caption="从内容到静态站点" width="620" height="140"}
```

![Hugo 构建流水线](pipeline.drawio.svg)
{#fig_pipeline num="1-1" caption="从内容到静态站点" width="620" height="140"}

编号与交叉引用的完整规则见[书籍出版](/zh/docs/write/book/)。

## SVG 还是 PNG {#svg-or-png}

两种都识别。Draw.io 导出 PNG 时同样能带上副本，存在 PNG 的文本块里，运行时的判断逻辑相同。

```markdown {title="源码"}
![Hugo 构建流水线（PNG 导出）](pipeline.drawio.png)
{width="620" height="140"}
```

![Hugo 构建流水线（PNG 导出）](pipeline.drawio.png)
{width="620" height="140"}

文档里优先用 SVG：缩放不失真，文字是真实文本（可被搜索、可被读屏器读取），改动的 diff 也读得懂。图特别复杂、或目标平台不支持 SVG 时用 PNG。只有 PNG 能走 Hugo 的图片处理；对 SVG 请求图片处理会使构建失败。

## 编辑流程 {#editing}

编辑按钮把图交给编辑器，再把一个文件交还给读者，站点上的任何东西都不会改变。

{{% steps %}}

### 盖一层遮罩 {#editing-overlay}

页面上插入一个全屏的 `div.drawioframe`，里面是一个 iframe，地址是配置的 `drawio_server` 加上一串固定参数（`embed=1&ui=atlas&proto=json&saveAndEdit=1&noSaveBtn=1`）。

### 图直接送进编辑器 {#editing-load}

编辑器就绪后，读者的浏览器把这张图连同嵌入的副本一起交给编辑器，图不经过你的网站服务器。

### 保存即下载新文件 {#editing-save}

在编辑器里保存，浏览器会按原来的格式（SVG 或 PNG）、用原来的文件名下载这张图。站点上的文件不会被改写：要发布改动，用下载的文件替换 `content/` 里的那一份，再提交。

{{% /steps %}}

这个按钮让读者把图带走修改，并不是站点的在线编辑功能。

## 编辑器地址 {#server}

```yaml {title="hugo.yml"}
params:
  drawio:
    enable: true
    drawio_server: https://drawio.internal.example/
```

- `enable: true` 却没写 `drawio_server` 时会使构建失败。主题不代替站点选择公共服务。
- 编辑过程必须留在组织内部时，部署一份[自托管编辑器](https://github.com/jgraph/docker-drawio)，把地址指向它。
- 公共端点 `https://embed.diagrams.net/` 可用，读者的图会进入第三方页面。

这两个键的完整定义在[配置总览](/zh/docs/customize/config/)。

## 输出形态 {#outputs}

在打印、RSS 与页面的 Markdown 输出里，这张图就是一张普通图片；只有 HTML 页面才有编辑按钮。

## 参数参考 {#reference}

Draw.io 在页面上没有专属参数，属性行沿用[图片](/zh/docs/components/image/)那一套：`caption`、`width`、`height`、`link`、`#id`、`num`、`command` 与 `options`。

站点参数（`hugo.yml`）：

| 参数 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `params.drawio.enable` | bool | `false` | 关闭时不加载任何脚本，图片就是图片 |
| `params.drawio.drawio_server` | string | 无 | 编辑器地址；`enable: true` 时必填 |
{.fields meta="type default"}

## 使用限制 {#limits}

- 只有含 PNG 或 SVG 图片的页面才会检查可编辑副本，每个不同的图片地址只读取一次。
- 导出时没有勾选「Include a copy of my diagram」的文件不带副本，也就没有按钮。
- 编辑需要能访问编辑器。离线时图片照常显示，但编辑器无法加载。
- 保存只是下载一个文件，替换仓库里的文件并提交要你自己完成。
- 导出的 SVG 颜色是固定的，不会跟随深浅色。像本页这两张图一样，把填充设为 `none`、线条与文字用中性灰，两种模式下都清晰可读。

## 相关 {#related}

- [图片](/zh/docs/components/image/) — 图注、编号、尺寸、缩放的完整规则
- [PlantUML](/zh/docs/components/plantuml/) — 另一个需要自建服务的图表集成
- [Mermaid](/zh/docs/components/mermaid/) — 不需要任何服务的文本画图
- [配置总览](/zh/docs/customize/config/) — `params.drawio.*` 的完整定义

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/components/drawio/index.zh.md)
