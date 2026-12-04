---
title: 多版本手册的搜索收录，2026-12-04
linkTitle: 多版本手册的搜索收录
description: 从 OINK 归档手册和三家文档站的实际做法，看哪些旧版指南值得保留独立的搜索结果，哪些适合合并或退出搜索。
weight: 80
icon: fa-solid fa-magnifying-glass-chart
design_kind: research
design_status: dated-evidence
research_date: 2026-12-04
---

> [!NOTE] 带日期的非规范性研究
> OINK 在本地按生产配置生成的普通归档页，都把自身设为规范 URL，并允许收录。读者搜索时不带版本号，确实可能看到旧版。旧版是否挤掉了新版结果、分走了点击，目前没有实测数据。Google 会把正文相同或高度相似的页面归为一组。站点用 `canonical` 表明自己的首选，Google 将其视为强信号，再结合其他信号选定代表页面。[12 月 2 日的缺口排查](/zh/docs/design/research/2026-12-02-gap-review/#gap-versions) · [Google 如何选择规范 URL](https://developers.google.com/search/docs/crawling-indexing/canonicalization) · [规范化信号](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)

## 本地构建里的 17 个归档版 {#archive-output}

12 月 4 日的生产配置构建使用 Hugo 0.171.0 和 Go 1.27.4。文档站和主题分别取自 `9a153d6e1661` 和 `7e90ab5c949c`，两边都有未提交的改动。计数取自本文加入手册之前。没有版本前缀的“当前手册”是 v1.9。它是默认版本，版本号也最高，当时仍在开发中。站点固定的稳定版主题是 v1.8.0。[v1.8.0 发布说明](/zh/release/1.8.0/)

按文档路径计数，含各级栏目首页。一路径须同时有 HTML 和 Markdown 两种输出，合算一个 URL。中英文合计，**归档版有 2,106 个文档 URL，当前版有 280 个**。每个 HTML 页都只有一个指向自身的规范 URL，并声明 `index, follow`。同一版本的中英文页面用 `hreflang` 互指。每个 URL 都列在所属版本、所属语言的站点地图中。从 `robots.txt` 公告的根索引往下查，当前版的 280 页全部可达，归档版一页也到不了。爬虫仍可沿普通链接找到归档。

对打印输出、非生产构建和测试语言 `xx`，共用的页头模板会声明 `noindex, nofollow`。本次工作树中，禁用索引的角色也采用这个值。Hugo 为别名生成跳转页，规范 URL 指向跳转目标。当天 03:36 UTC，线上中英文当前版《标签页》均返回 200。归档只抽查了三个 URL，即 v1.8 的中英文《标签页》和 v0.1 的英文 Hugo 模块更新指南，均返回 404。[已发布版本的 robots 规则](https://github.com/pgsty/oink/blob/v1.8.0/layouts/%5Fpartials/head.html#L131-L137) · [规范 URL 模板](https://github.com/pgsty/oink/blob/v1.8.0/layouts/%5Fpartials/seo-alternates.html#L1-L10) · [Hugo 别名模板](https://github.com/gohugoio/hugo/blob/v0.171.0/tpl/tplimpl/embedded/templates/alias.html#L3-L8)

## 新版还能回答旧版的问题吗？ {#page-equivalence}

RFC 6596 要求，规范 URL 指向的页面应与原页内容相同，或完整保留原页的内容。对操作手册来说，读者在目标页上仍应能查到适用于旧版本的命令和配置。[RFC 6596 第 3 节](https://www.rfc-editor.org/rfc/rfc6596.html#section-3)

| 本地手册页面 | 逐版对照的结果 |
| --- | --- |
| 标签页，`/v1.8/zh/docs/components/tabs/` | 与当前版 `/zh/docs/components/tabs/` 对照，中文操作说明相同，英文两版也相同。复核时取 `.td-content` 的直接子元素，排除 `.td-page-heading`、`.lead`、`.td-article-meta` 和 `.td-page-end`，拼接各子元素内的文本，把连续空白折合为空格，再按语言比较。页内链接各带其版本路径，归档提示也有区别。[v1.8 原稿](https://github.com/pgsty/oink.pgsty.com/blob/b1d2cb981f1b3c4954fa8c1060faf519a38b472c/content/docs/components/tabs.zh.md) |
| 品牌配置，`/v1.7/zh/docs/customize/brand/` | v1.7 的 `preset_menu` 示例列了四种外观。当前示例列了六种，多出的 `github` 和 `news` 到 v1.8 才加入。[v1.7 原稿](https://github.com/pgsty/oink.pgsty.com/blob/50819366af2cfd54f5ac672b3d799f178822d5a1/content/docs/customize/brand.zh.md) · [版本说明](/zh/release/1.8.0/#presets) |
| Hugo 模块更新，`/v0.1/zh/docs/update/hugo-module/` | 旧命令将主题固定在 `@v0.1.0`。当前版没有同一路径的对应页。从版本菜单切到当前版，中文读者回到 `/zh/`，英文读者回到 `/`。两个首页都没有旧版的更新步骤。[v0.1 原稿](https://github.com/pgsty/oink.pgsty.com/blob/d9b13d8809951786283af210451b4ae3f0eb6396/content/docs/update/hugo-module.zh.md) |

## 三家文档站，三种归档策略 {#deployed-policies}

| 文档站 | 12 月 4 日抽查到的线上行为 |
| --- | --- |
| PostgreSQL | v12 的查询教程把 `current` 下的对应教程列为规范 URL。对于已移除的 `createlang` 命令，9.5 手册指向最后仍有此页的 9.6 版。该命令的 `current` 路径返回 404。[v12 教程](https://www.postgresql.org/docs/12/tutorial-select.html) · [当前教程](https://www.postgresql.org/docs/current/tutorial-select.html) · [9.5 手册](https://www.postgresql.org/docs/9.5/app-createlang.html) · [9.6 手册](https://www.postgresql.org/docs/9.6/app-createlang.html) · [目标选择代码](https://github.com/postgres/pgweb/blob/392a4684e4ad25cb1eb275fca9a102687c55ede1/pgweb/docs/views.py#L124-L153) |
| Elastic | Elasticsearch 7.17 的《Match query》声明 `noindex,nofollow`，同时给读者提供当前文章的链接。站点明确允许爬虫抓取这条旧路径。[7.17 文章](https://www.elastic.co/guide/en/elasticsearch/reference/7.17/query-dsl-match-query.html) · [抓取规则](https://www.elastic.co/robots.txt) |
| Docusaurus | 官网 3.9.2 版的版本管理指南把自身设为规范 URL，页头没有 robots 元标签。3.10.2 的文档插件允许逐版本设置 `noIndex`，默认值为 `false`。[3.9.2 指南](https://docusaurus.io/docs/3.9.2/versioning) · [选项取值代码](https://github.com/meta/docusaurus/blob/f37f9035584917a97a260b91fc2842cba4f8b94f/packages/docusaurus-plugin-content-docs/src/versions/version.ts#L143-L148) |

Read the Docs 的“默认版本”决定访问项目根地址时打开哪一版。规范 URL 的基址则取决于正在构建的版本。该平台自己的文档根地址跳转到 `stable`，而 `stable` 和 `latest` 两版《Canonical URLs》都把各自的地址设为规范 URL。该站的 `robots.txt` 另行禁止抓取 `latest`。[构建变量](https://docs.readthedocs.com/platform/stable/reference/environment-variables.html#envvar-READTHEDOCS_CANONICAL_URL) · [stable 文章](https://docs.readthedocs.com/platform/stable/canonical-urls.html) · [latest 文章](https://docs.readthedocs.com/platform/latest/canonical-urls.html) · [抓取规则](https://docs.readthedocs.com/robots.txt)

## 哪些版本留在搜索结果里，由站点决定 {#site-policy}

建议沿用默认行为，让归档页保留自己的规范 URL，允许收录。将来若增加跨版本合并搜索信号的选项，应由站点指定稳定版，逐页核对同语种内容是否等价。目标页应以自身为规范 URL，允许抓取和收录，并直接以 HTTP 200 返回 HTML。缺少对应页，或只能找到无关页面、菜单回退首页、跳转页、预发布版本时，旧页继续指向自己。归档页标题宜写明版本，页内保留醒目的归档提示。有稳定版对应页时，在提示里给出链接。

若站点有意让某一版退出搜索，可考虑增加独立的按版本 `noindex` 选项，由站点显式启用。要让 Google 读到指令，仍须允许抓取。指令生效后，即使搜索词带有该版本号，也搜不到这个 URL。独立部署的旧版文档须在自己的响应中声明相应标签。站点地图和 `hreflang` 都只列出首选且可收录的 URL，同一版本里实际存在的译文应当互指。站点希望哪个归档版被发现，就在根索引中列出该版各语言的站点地图。[Google 关于禁止收录的说明](https://developers.google.com/search/docs/crawling-indexing/block-indexing) · [站点地图指南](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap#general-guidelines) · [多语言页面指南](https://developers.google.com/search/docs/specialty/international/localized-versions#all-method-guidelines)

## 复核构建结果，衡量搜索成效 {#verification}

在文档站仓库运行以下命令，同级目录应有主题仓库。将全部手册构建到新目录后，依次统计每组的 HTML 与 Markdown 成对路径数、出现在任一站点地图中的路径数、从根索引可达的路径数。遍历时只跟随子站点地图的地址，实际页面以 `<url><loc>` 去重计数。

```sh
out=$(mktemp -d)
make manuals-full manuals_public="$out"
python3 scripts/check-manuals.py "$out"
python3 - "$out" <<'PY'
import sys
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree.ElementTree import parse

out = Path(sys.argv[1])
def locations(file):
    doc = parse(file)
    for loc in doc.findall("{*}sitemap/{*}loc"):
        yield from locations(out / urlsplit(loc.text).path.lstrip("/"))
    for loc in doc.findall("{*}url/{*}loc"):
        yield urlsplit(loc.text).path

root = set(locations(out / "sitemap.xml"))
maps = {url for file in out.rglob("sitemap.xml") for url in locations(file)}
for prefix in ("docs", "zh/docs", "v*/docs", "v*/zh/docs"):
    routes = {"/" + md.parent.relative_to(out).as_posix() + "/"
              for md in out.glob(prefix + "/**/index.md") if md.with_suffix(".html").is_file()}
    print(prefix, len(routes), len(routes & maps), len(routes & root))
PY
```

线上状态另用 GET 核实。要检查规范 URL 和收录指令，可查看最终响应的 `Link`、`X-Robots-Tag` 响应头，以及实际返回的 HTML 页头。

```sh
for path in docs/components/tabs/ zh/docs/components/tabs/ \
    v1.8/docs/components/tabs/ v1.8/zh/docs/components/tabs/ v0.1/docs/update/hugo-module/; do
  curl -sSL --compressed -o /dev/null -w '%{http_code} %{url_effective}\n' "https://oink.pgsty.com/$path"
done
```

调整策略前，先在 Search Console 的“网址检查”中查看新旧两页的 **已编入索引** 信息，比较站点声明和 Google 选定的规范 URL。等 Google 重新抓取后再查一次。对同一主题、同一语言，将带版本号和不带版本号的查询分组，比较调整前后等长时段的展示次数和点击次数。Google 把大部分数据归到规范 URL 名下。若要知道读者实际打开了哪一版，可核对站点自身统计中来自自然搜索的落地页。[网址检查](https://support.google.com/webmasters/answer/9012289?hl=zh-Hans#google-selected-canonical) · [效果数据的归属](https://support.google.com/webmasters/answer/17011259?hl=zh-Hans#canonical-url)
