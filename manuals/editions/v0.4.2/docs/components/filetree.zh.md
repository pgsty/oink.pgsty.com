---
title: "文件树"
description: 使用语义化渐进展开列表，展示带注释的仓库与目录结构。
weight: 50
---

用文件树展示仓库中读者需要访问的目录和文件。

## 适用场景 {#when-to-use}

列出读者需要找到的文件。条目由作者填写，同一个例子可以在不同机器上使用。

## 快速开始 {#quick-start}

### 源码 {#source}

```go-html-template
{{</* filetree label="仓库文件" */>}}
  {{</* filetree/folder name="docs" open=true */>}}
    {{</* filetree/file name="README.md" comment="维护人 docs，权限 0644" */>}}
  {{</* /filetree/folder */>}}
{{</* /filetree */>}}
```

### 渲染结果 {#rendered-result}

```filetree {title="仓库文件"}
- docs/
  - README.md   # 维护人 docs，权限 0644
```

## 丰富示例 {#rich-examples}

### 说明文件属主 {#ownership-and-permissions}

用可选的 `comment` 写明属主或权限，见上例。条目不接受单独的 `owner`、`group` 或 `mode` 参数。使用其中任一参数都会导致构建失败。

### 选择图标与颜色 {#semantic-icons-and-colors}

在条目上设置 `icon="fa-solid fa-book"` 或 `color="info"`。目录省略图标时会随折叠状态切换开合图标。

## 给文件树命名 {#root-parameters}

根组件接受纯文本 `label`。在它里面嵌入文件和目录。

## 设置条目属性 {#shared-entry-parameters}

文件和目录都必须填写非空的 `name`。可选显示参数为 `icon`、`color`、`comment`。颜色可选 `neutral`、`primary`、`secondary`、`info`、`success`、`warning` 和 `danger`。

## 默认展开目录 {#folder-parameters}

目录使用布尔值 `open=true` 时，首次打开页面即可看到子项。其余目录默认折叠。

## 给文件加链接 {#file-parameters}

给文件添加 `link="/docs/"` 即可跳转到对应页面。省略链接时，文件名显示为文本。

## 展开或收起目录 {#presentation-and-interaction}

点击目录名，或让目录名获得焦点后按 Enter 或空格。自行指定的图标在开合时保持一致。

## 阅读静态输出 {#semantics-and-fallback}

浏览器使用嵌套列表和原生折叠控件。打印和 RSS 会展开子项。Markdown 保留层级、文件链接及备注。

## 由作者维护内容 {#deliberate-limits}

文件移动后请更新示例。短代码不会扫描目录，也不会读取文件系统上的权限位。

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/components/filetree.zh.md)
