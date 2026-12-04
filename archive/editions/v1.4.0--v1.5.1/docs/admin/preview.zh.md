---
title: 本地预览
linkTitle: 本地预览
description: "用 hugo server 边保存边看渲染结果，再用 hugo 构建用于部署的 public/ 目录。"
weight: 10
search_keywords: [本地预览, hugo server, 开发服务器, 草稿, 生产构建, 容器, Docker, 缓存, 断网, preview, local, build, air-gapped]
aliases:
  - /docs/tutorial/container/
  - /docs/deploy/local/
---

两条命令覆盖日常工作：`hugo server` 在本机预览改动，`hugo` 产出可以部署到任何静态托管的 `public/`。前提是本机安装了 Hugo Extended（不低于 {{< param hugoMinVersion >}}）；用 Hugo Module 引入主题时还需要 Go。构建不依赖 Node.js、npm 与 PostCSS，它们只服务于本仓库自身的回归检查。

## 预览服务器 {#hugo-server}

在站点根目录（`hugo.yml` 所在目录）执行 `hugo server`，然后打开 <http://localhost:1313/>。每次保存文件、每次切换 Git 分支，Hugo 都会重建并刷新浏览器。首次启动较慢，因为 Hugo 要先把主题模块下载到缓存，之后的启动直接读缓存。

## 常用开关 {#server-flags}

| 开关 | 默认 | 作用 |
| --- | --- | --- |
| `-D` / `--buildDrafts` | 关 | 把 `draft: true` 的页面也构建出来 |
| `-F` / `--buildFuture` | 关 | 把 `date` / `publishDate` 在未来的页面也构建出来 |
| `-E` / `--buildExpired` | 关 | 把 `expiryDate` 已过的页面也构建出来 |
| `--disableFastRender` | 关 | 每次改动都整站重新渲染，而不是只渲染 Hugo 认为受影响的页面 |
| `-M` / `--renderToMemory` | 关（写磁盘） | 从内存提供页面，不往 `public/` 写任何文件 |
| `-N` / `--navigateToChanged` | 关 | 保存哪个页面，浏览器就跳到哪个页面 |
| `--bind` | `127.0.0.1` | 监听地址；要从局域网或容器外访问，设为 `0.0.0.0` |
| `-p` / `--port` | `1313` | 监听端口 |
| `--minify` | 关 | 预览时也压缩输出，用来复现生产环境下的渲染 |
| `--printPathWarnings` | 关 | 两个页面写到同一个输出路径时告警 |
{.fields meta="default"}

写作时推荐这样组合：

```bash {title="终端"}
hugo server -DFE \
  --disableFastRender --renderToMemory --minify \
  --printPathWarnings --logLevel info
```

`-DFE` 是 `-D -F -E` 的合写，草稿、未来日期与已过期的页面在写作期间都能看到。`--renderToMemory` 让这些页面不落进 `public/`，之后部署时就不会被误带上线。

### 改动没有生效 {#fast-render}

Hugo 默认只重新渲染它判断受影响的部分，而布局、配置、`data/` 或被 `include` 引用的文件改动后，这个判断偶尔会漏。页面看起来没变时：

1. 加 `--disableFastRender` 重启。
1. 强制刷新浏览器（`Cmd`/`Ctrl` + `Shift` + `R`），排除浏览器缓存。
1. 仍然是旧内容，就[清缓存](#clean-caches)后重启。
{.steps}

### 从其它设备访问 {#bind}

预览服务器只监听 `127.0.0.1`，手机或另一台电脑访问不到。要让它们访问，就监听所有网卡，并把对方能访问的地址写进 `--baseURL`：

```bash {title="终端"}
hugo server --bind 0.0.0.0 --port 1313 --baseURL http://192.168.1.10:1313/
```

不写 `--baseURL` 时页面也能打开，但样式表、搜索索引这些走绝对路径的资源仍然指向 `localhost`。

## 生产构建 {#production-build}

部署产物用 `hugo` 构建，不用 `hugo server`：

```bash {title="终端"}
hugo --gc --minify --printPathWarnings
```

产物写入 `public/`，该目录可以脱离源码树独立部署。三个开关各管一件事：

| 开关 | 说明 |
| --- | --- |
| `--gc` | 构建后清掉 `resources/_gen` 里不再被引用的缓存资源 |
| `--minify` | 压缩 HTML、CSS、JS 与 XML 输出 |
| `--printPathWarnings` | 两个页面撞到同一个输出路径时告警，多语言站点最常见的静默错误 |
{.fields}

统一使用 Hugo Extended 0.168.0，告警保持可见。禁止启用 `--panicOnWarning`
或 `HUGO_PANICONWARNING`，上游 LibSass 弃用告警允许出现。giscus 配置缺失或主题
取值无效时也会告警并降级；发布前应核对这些诊断与实际产物。

本站 CI 使用上面的生产构建命令。验证公开主题版本时，关闭本地模块替换与两种工作区。

### baseURL 与构建环境 {#baseurl-and-environment}

`baseURL` 写在 `hugo.yml` 里，也可以在命令行覆盖：

```yaml {title="hugo.yml"}
baseURL: https://oink.pgsty.com
```

```bash {title="终端"}
hugo --minify --baseURL "https://example.com/docs/"
```

部署到子路径时 `--baseURL` 必须带上那段路径，细节见[发布上线](/zh/docs/admin/deploy/#baseurl)。

构建环境用 `-e` / `--environment` 选择，`hugo` 默认 `production`，`hugo server` 默认 `development`。这个选择在 OINK 里有三处可见后果：

- `production` 下才输出 `<meta name="robots" content="index, follow">`，其它环境输出 `noindex, nofollow`。
- `production` 下 `robots.txt` 是 `Allow: /`，其它环境是 `Disallow: /`。
- `production` 下才渲染 Hugo 的 Google Analytics 模板，静态资源也才做指纹与 SRI。

预览部署（PR preview、staging）用非 production 环境构建，产物自带不被搜索引擎收录、不上报分析的行为：

```bash {title="终端"}
hugo --minify --environment staging --baseURL "$PREVIEW_URL"
```

## 容器内预览 {#container}

容器不是必需的。两种情况适合用容器：团队需要固定工具链版本，或不希望在每台开发机上安装 Hugo。

```dockerfile {title="Dockerfile" collapse=16}
FROM debian:bookworm-slim

ARG HUGO_VERSION=0.168.0
ARG GO_VERSION=1.27.3
ARG TARGETARCH

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl git \
    && curl --fail --location -o /tmp/hugo.deb \
      "https://github.com/gohugoio/hugo/releases/download/v${HUGO_VERSION}/hugo_extended_${HUGO_VERSION}_linux-${TARGETARCH}.deb" \
    && apt-get install -y /tmp/hugo.deb \
    && curl --fail --location -o /tmp/go.tgz \
      "https://go.dev/dl/go${GO_VERSION}.linux-${TARGETARCH}.tar.gz" \
    && tar -C /usr/local -xzf /tmp/go.tgz \
    && rm -rf /var/lib/apt/lists/* /tmp/hugo.deb /tmp/go.tgz

RUN case "${TARGETARCH}" in \
      amd64) sass_arch=x64; sass_sha=a530ee08d5792c80bdb9d9614b45fb58219c890cb42a280a80775f0af9c29582 ;; \
      arm64) sass_arch=arm64; sass_sha=40c7a1946f654163daab34d3824cf572d2e72cc48a2efcf9ca0a33140007d374 ;; \
      *) exit 1 ;; \
    esac \
    && curl --fail --location -o /tmp/sass.tgz \
      "https://github.com/sass/dart-sass/releases/download/1.105.2/dart-sass-1.105.2-linux-${sass_arch}.tar.gz" \
    && echo "${sass_sha}  /tmp/sass.tgz" | sha256sum --check \
    && tar -C /opt -xzf /tmp/sass.tgz \
    && rm /tmp/sass.tgz

ENV PATH="/usr/local/go/bin:/opt/dart-sass:${PATH}"
WORKDIR /src
EXPOSE 1313
ENTRYPOINT ["hugo"]
CMD ["server", "--bind", "0.0.0.0", "--disableFastRender"]
```

```bash {title="终端"}
docker build -t oink-hugo .

# 预览：把站点源码挂进去，顺带挂上 Go 模块缓存
docker run --rm -it -p 1313:1313 \
  -v "$PWD:/src" \
  -v "$HOME/go/pkg/mod:/root/go/pkg/mod" \
  oink-hugo

# 生产构建：覆盖默认的 server 命令
docker run --rm --user "$(id -u):$(id -g)" \
  -v "$PWD:/src" \
  oink-hugo --gc --minify
```

镜像里装 Go 的原因：用 Hugo Module 引入主题时，Hugo 需要 Go 解析并下载模块。用 submodule、离线归档或直接克隆的站点可以去掉 Go，镜像会小很多。

> [!WARNING] 不要让 root 写 `public/`
> 容器里的进程默认是 root，生成的 `public/` 属于 root，宿主机上删不掉。共享环境里用 `--user "$(id -u):$(id -g)"` 映射用户 ID（上面的生产构建命令已经带了）。

镜像不需要 Node.js、npm 与 PostCSS，也不应出现拉取远程浏览器资源的步骤。网络隔离环境需要预先镜像基础镜像与这两个软件包。

## 清缓存 {#clean-caches}

Hugo 的中间产物分三处，从轻到重依次清：

| 目录 / 命令 | 内容 | 什么时候清 |
| --- | --- | --- |
| `public/` | 上一次的构建产物 | 删了页面但线上还在；或用 `hugo --cleanDestinationDir` 让构建自己清 |
| `resources/_gen/` | 处理过的图片与编译出的 CSS | 换了图片处理参数、换了字体或主色，页面还是旧样子 |
| `hugo mod clean` | Hugo Module 缓存 | 换了主题版本但解析出来还是旧的；加 `--all` 清整个模块缓存 |
{.fields}

```bash {title="终端"}
rm -rf public resources/_gen
hugo mod clean          # 只清当前项目用到的模块
hugo mod clean --all    # 清整个模块缓存，下次构建重新下载
```

`public/` 与 `resources/` 都应该写进 `.gitignore`，不要提交生成产物。

## 对着本地主题预览 {#theme-workspace}

同时修改主题与站点时，用 `HUGO_MODULE_REPLACEMENTS` 让这一条命令改用本地的主题 checkout。`go.mod` 不动，替换也就不会被误提交：

```bash {title="终端"}
HUGO_MODULE_REPLACEMENTS='github.com/pgsty/oink -> /absolute/path/to/oink' hugo server
```

目录布局和 Go workspace 的替代做法见[从零建站](/zh/docs/start/from-scratch/#local-theme-checkout)。

> [!WARNING] 替换会盖掉你固定的版本
> 只要这个变量还在，或者 Go workspace 处于生效状态，构建用的就是本地 checkout，与 `go.mod` 写的版本无关；CI 任务也可能继承其中任何一个。要构建公开发布的版本，先移除 `HUGO_MODULE_REPLACEMENTS`，设置 `GOWORK=off` 和 `HUGO_MODULE_WORKSPACE=off`，检查 `go.mod` 与 Hugo 配置里有没有持久的 `replace` 指令、站点里有没有 `_vendor/` 副本，再在同一环境下用 `hugo mod graph` 确认精确版本。不要提交写有本机路径的 workspace 文件。

## 断网构建验证 {#air-gapped}

站点要在网络隔离环境里使用时，切断网络，把构建和浏览器两头都测一遍：

1. 从一份已校验的主题归档与空的模块缓存开始（`hugo mod clean --all`）。
1. 阻断出站 HTTP、HTTPS 与 Go module proxy。
1. 运行生产构建 `hugo --gc --minify --printPathWarnings`。
1. 每种语言都浏览一遍：文档页、博客页、首页、404。
1. 实际操作搜索、深浅色切换、图表，以及站点用到的内容组件。
1. 检查所有子资源的来源，确认没有意外的远程主机。
{.steps}

最后一步用输出检查器完成。从与站点固定版本相同的主题 checkout 里运行它，只需要 Python 3。把两个路径换成自己的目录，base URL 与构建时一致：

```bash {title="终端"}
python3 /path/to/oink/bin/check-output-security.py \
  --public /path/to/my-site/public --base-url https://docs.internal.example.com/
```

脚本读取 HTML、打印、Markdown 与 RSS 输出里的每个 `href`、`src`、`srcset`、`poster` 与表单 `action`，要求它们是站内相对路径，或者使用 `http`、`https`、`mailto`、`tel`；行内 `on*` 事件处理器与 `javascript:` URL 一律拒绝。指向其它主机的 `<iframe>`、`<script>`、`<link>`、`<img>`、`<video>`、`<audio>`、`<embed>`、`<object>`、`<source>` 都算错误。站点有意嵌入第三方内容时加 `--third-party`；各语言分布在多个域名时，用 `--allow-host` 补充首方主机。

一次通过只说明这一次构建没问题，每次升级主题后都要重跑。

## 验证 {#verify}

从空缓存开始，避免旧产物掩盖问题：

```bash {title="终端"}
rm -rf public resources/_gen
hugo --gc --minify --printPathWarnings
```

以 `Total in …` 结束且没有 ERROR 即为构建通过。然后确认：

- 日志里没有 npm、PostCSS、Autoprefixer 或下载资源的步骤。出现了，说明配置里残留着 Docsy 的流程。
- `public/` 下有 `sitemap.xml` 和 `robots.txt`，`robots.txt` 内容是 `Allow: /`。
- 启用本地搜索时，`public/` 下每种语言各有一份索引，生产构建的文件名是 `offline-search-index.<语言>.<hash>.json`（开发构建不带 hash）。打开搜索，确认页面 `data-td-index-src` 属性给出的 URL 返回 200。
- 在 `hugo server` 里，文档页、博客页、首页和 404 在每种语言、两种配色下都显示正常。

部署之后，按[验收清单](/zh/docs/admin/deploy/#checklist)在线上站点再查一遍。构建失败或结果不对，见[排错与检查](/zh/docs/admin/troubleshooting/)。

## 相关 {#related}

- [发布上线](/zh/docs/admin/deploy/) — 把 `public/` 发到 GitHub Pages、Cloudflare 或别处
- [排错与检查](/zh/docs/admin/troubleshooting/) — 构建、语言、搜索与平台故障
- [从零建站与其它安装方式](/zh/docs/start/from-scratch/) — Hugo Module、submodule 还是离线归档
- [配置总览](/zh/docs/customize/config/) — `hugo.yml` 里每个键的定义

OINK {{< param version >}} · [同期原稿](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/admin/preview.zh.md)
