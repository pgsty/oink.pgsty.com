---
title: "搜索"
linkTitle: 全文检索
description: 打开本地搜索，控制索引体积与结果排序，让中文查询也能命中。
weight: 60
search_keywords: [offline_search, 全文检索, 搜索, search, 本地搜索, 索引, Lunr, CJK, 中文搜索, search-boost, search-keywords, search-exclude, Algolia, DocSearch, Google CSE]
aliases:
  - /docs/advanced/search/
---

OINK 的搜索完全在读者的浏览器里完成：Hugo 在构建时为每种语言生成一份 JSON 索引，浏览器在第一次搜索时下载它，之后每次查询都在本地完成。不需要搭爬虫、开账号、接 CDN 或任何搜索服务，读者的查询也不会离开页面。搜索默认关闭，一行配置即可开启。

读者从命令面板发起搜索；面板怎么打开、里面还有什么，见[命令面板](/zh/docs/customize/panel/)。

## 打开本地搜索 {#enable}

```yaml {title="hugo.yml"}
params:
  offline_search: true
```

这一个键决定索引、Lunr 运行时与搜索对话框是否进入页面。三个条件同时成立时页面才带上它们：

- `params.offline_search` 为真；
- 页面是首页，或者用了外壳布局（`docs` / `book` / `blog` / `swagger`，见[布局与页面类型](/zh/docs/customize/layout/)），或者是开着 `params.ui.landing_search` 的落地页；
- 当前输出不是打印。

任何一条不成立，构建就不往这个页面里放对话框、索引引用与 Lunr。这些资源不是被隐藏，而是不生成。

`hugo server` 下索引默认 **也会生成**，预览行为与线上一致。站点极大、每次改动都重建全站索引明显拖慢预览时，把它关掉：

```yaml {title="hugo.yml"}
params:
  offline_search: true
  # 预览时跳过索引构建，只在超大站点上需要
  offline_search_on_serve: false
```

## 控制索引体积 {#index-scope}

`offline_search_index` 决定每个页面往索引里写多少内容，因此同时决定两件事：读者能否搜到正文里的词，以及第一次搜索要下载多大的文件。

```yaml {title="hugo.yml"}
params:
  offline_search: true
  offline_search_index: summary
  offline_search_summary_length: 70
  offline_search_max_results: 10
```

| 取值 | 索引进去的内容 | 什么时候用 |
| --- | --- | --- |
| `title` | 标题、标签、分类、`search_keywords` | 只靠标题定位的超大站 |
| `heading` | 上面这些 + 页内各级标题 | 标题写得足够具体时 |
| `summary` | 上面这些 + 描述与摘要 | 千页级站点；本站使用这一档 |
| `content` | 上面这些 + 全文纯文本 | 默认值，几百页以内适用 |

其它取值在普通预览中告警并使用 `content`；发布前应审阅 `invalid params.offline_search_index` 诊断并检查回退结果。

`offline_search_summary_length` 是结果行里摘要的截断长度（默认 70），`offline_search_max_results` 是结果条数上限（默认 10）。这几个键的完整定义在[配置总览](/zh/docs/customize/config/)。

> [!IMPORTANT] 每种语言一份索引，预算是未压缩 2 MiB、gzip 512 KiB。
> 读者搜第一个词之前要先下载整份索引。超过这个量级就把 `offline_search_index` 从 `content` 降到 `summary`。

## 调整排序 {#ranking}

页面在 front matter 里影响自己的排名：

```yaml {title="content/docs/reference/pgsql.zh.md"}
---
title: PostgreSQL 参数
search_keywords: [postgres, postgresql, pg, 数据库参数, GUC]
search_boost: 1.5
---
```

`search_keywords` 是额外的匹配词，可以写一个字符串，也可以写数组。它是这两个键里更有用的一个：读者搜 `pg` 或 `GUC` 即可命中标题只写着「PostgreSQL 参数」的页面。检索时关键词的权重仅次于标题，高于正文。

`search_boost` 是最终得分的正数乘子，默认 `1.0`，作用在文本匹配得分之上。`1.5` 不会把页面固定在第一位，只让它在本来就匹配的结果里前移。零、负数与非数字会告警并按 `1.0` 处理。

整节的默认值用 cascade 一次设定：

```yaml {title="content/docs/_index.zh.md"}
---
title: 文档
cascade:
  search_boost: 1.25
---
```

页面自己写的值覆盖继承来的值。本站 `docs/` 下的页面按这种方式使用 `search_keywords`：每页列出中文说法、英文原词与配置键名。

## 把页面挡在索引外 {#exclude}

```yaml {title="content/internal/draft-plan.zh.md"}
---
title: 内部计划
search_exclude: true
---
```

正文为空的页面也不进索引。只有 `search_exclude` 有效：已停用的 `exclude_search` 与 `excludeSearch` 会被忽略，仍在用它们的页面照样能被搜到；迁移检查器会报告这两个键。

> [!WARNING] 索引是任何人都能下载的静态 JSON 文件，不是访问控制。
> 不该公开的内容不要放进站点，也不要用 `search_exclude` 保护它。

## 中文与 CJK {#cjk}

拉丁字母查询交给 Lunr，按词检索，并尝试通配符和模糊匹配。查询中含汉字或假名时，面板会把整条输入作为连续子串，逐个检查标题、关键词、页内标题、描述和正文，再乘以页面的 `search_boost`。

如果页面只写了「主从复制」，搜索「主从复制」能命中，「复制主从」则搜不到。可以把读者常用的另一种说法写进 `search_keywords`。输入法组字期间会等到文字上屏再检索。


只命中关键词时，结果行显示页面描述或摘要。

## 可选：在线搜索 {#hosted}

Algolia DocSearch 和 Google 可编程搜索默认都关闭。要启用其中一种，把 `params.offline_search` 设为 `false`，只配置选中的服务。查询会发给该服务，请在站点的隐私说明中交代它如何处理数据。

如果同时配置两种在线服务，构建会告警，侧栏会显示两个输入框。如果同时开启本地搜索并填齐 Algolia 配置，侧栏打开的是本地搜索。此时 Hugo 仍会加入 DocSearch 脚本，也不会发出多后端告警。

### Algolia DocSearch {#algolia}

```yaml {title="hugo.yml"}
params:
  search:
    algolia:
      appId: YOUR_APP_ID
      apiKey: YOUR_SEARCH_ONLY_KEY
      indexName: YOUR_INDEX
```

三个值都必填，OINK 也绝不会回退到其他项目的公共索引。DocSearch 的脚本和样式随主题内置，不从 CDN 加载，但每次查询都会发往 Algolia。它需要真实的密钥和索引，所以本页不放在线演示。

缺少任一值时，构建会告警，DocSearch 保持关闭。

### Google 可编程搜索 {#google-cse}

```yaml {title="hugo.yml"}
params:
  gcs_engine_id: YOUR_ENGINE_ID
```

结果还需要一个单独的页面：

```yaml {title="content/search.md"}
---
title: 搜索结果
layout: search
---
```

搜索框把查询提交到 `<baseURL>/search/?q=…`，由 Google 的脚本在那个页面上渲染结果，读者的浏览器必须能访问 `cse.google.com`。它依赖外部服务，所以本页同样不放在线演示。

## 验证 {#verify}

1. 构建，确认每种语言各有一份索引：

   ```bash
   hugo --printPathWarnings
   ls public/offline-search-index.*
   ```

   开发构建的文件名是 `offline-search-index.zh.<hash>.json`，生产构建会加上指纹，形如 `offline-search-index.zh.7ab….json`。少了某个文件，说明那种语言的页面没有进索引。

2. 中文搜不到结果时，先看索引内容：

   ```bash
   python3 -c "import glob,json; f=sorted(glob.glob('public/offline-search-index.zh*.json'))[0]; \
     d=json.load(open(f)); print(f, len(d)); print(d[0])"
   ```

   条目数应接近中文页面数，`keywords` 与 `boost` 字段里能看到 front matter 写进去的值。

3. 打开站点，按 <kbd>/</kbd>，先搜一个英文词，再搜一个中文词。结果按内容根分组，每组以面包屑的第一段命名。

4. 子路径部署（例如 `https://example.com/docs/`）时，打开浏览器的网络面板，确认索引请求带上了子路径。索引请求打到域名根目录会返回 404，而页面本身一切正常，这是「搜索没有结果」最常见的原因。

## 相关 {#related}

- [命令面板](/zh/docs/customize/panel/) — 搜索的入口，以及面板里的命令与页面动作
- [键盘导航](/zh/docs/customize/keyboard/) — 打开搜索与打开命令的四个单键
- [多语言](/zh/docs/customize/i18n/) — 分语言索引与缺译回退
- [配置总览](/zh/docs/customize/config/) — `offline_search*` 各键的完整定义
- [页面参数](/zh/docs/write/frontmatter/) — `search_keywords` / `search_boost` / `search_exclude`

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/customize/search.zh.md)
