---
title: 地图底图选型，2026-12-01
linkTitle: 地图底图选型
description: 两篇已上线的 OINK 阅读页如何使用地图，以及栅格与矢量小样对评估 PR 61 的意义。
weight: 78
icon: fa-solid fa-map
design_kind: research
design_status: dated-evidence
research_date: 2026-12-01
---

> [!NOTE] 带日期的非规范性评估
> 本次评估建议关闭主题 PR #61，不合入当前实现，仅将 Canvas 原型留作参考；主题维护方无需接手重写。[PR #61](https://github.com/pgsty/oink/pull/61) · [组件契约](/zh/docs/design/components/)

## 输入与方法 {#inputs}

2026-12-01 对照主题基线 `15217bf` 与 PR 提交 `3025c21`：先在行记站 2026-11-29 的快照 `1fe5c43` 中按文章目录与语言页面分别统计正确闭合、地点具名且坐标有效的 `map` 围栏，再核对已上线行记页和生平页的实际地图与地点列表。[行记目录](https://github.com/Vonng/vonng.com/tree/1fe5c43d966bafd9fbc24b92e9f36c96f872ad0f/content/trip) · [主题基线](https://github.com/pgsty/oink/blob/15217bf5aea5c6b5e72c64d35e790601ac13b303/assets/js/content-components.js#L531-L602) · [审阅的提交](https://github.com/pgsty/oink/commit/3025c2170c313fe36cc420a885971c53c69852b8)

实验用 Go 版 CLI 1.31.2 启动两份 PMTiles v3 小样：一份在 `z1` 放入实色与透明 PNG，另一份放入水面多边形与空矢量图层，两者各留一个缺片坐标；随后在 Chromium 158.0.8127.18 中对比正常缺片、空响应体 `503` 与返回 HTML 的 `503`，并取一块 144 B 的多语矢量瓦片验证键盘激活后的地名绘制。[归档格式](https://github.com/protomaps/PMTiles/blob/3b10e67edb65c6b04549f74c0279cef8328d859c/spec/v3/spec.md) · [Go 瓦片服务](https://github.com/protomaps/go-pmtiles/blob/v1.31.2/pmtiles/server.go#L338-L428) · [PR 运行时](https://github.com/ringsaturn/oink/blob/3025c2170c313fe36cc420a885971c53c69852b8/assets/js/content-components.js#L531-L623)

## 阅读页上的实际用途 {#reading-pages}

26 篇行记中有 23 篇使用地图（计入译文为 38 页中的 34 页），全部 64 个围栏均出自同一站点。《嘎玛沟行记》中的 14 个徒步航点、8 个观景点与 6 个进藏地点帮助读者辨认照片机位；晓乌拉垭口一带的海拔由作者手填，读者要看懂山势，依赖的是清晰的步道与等高线。冯振彪《生平》则用四个带链接的地点引导读者跳往对应人生章节。两处页面均使用栅格底图。[嘎玛沟行记](https://vonng.com/trip/2018-gamagou/#photo-map) · [行记站图源](https://github.com/Vonng/vonng.com/blob/1fe5c43d966bafd9fbc24b92e9f36c96f872ad0f/hugo.yaml#L130-L137) · [一生足迹](https://fzb.vonng.com/bio/#route)

京都与台北截图来自 PR 预览。Xue 天气应用本身使用多语矢量地图，但其英文 OINK 文档站受检的 35 份 Markdown 正文中没有一处 `map` 围栏，阅读页上按语言切换底图注记的真实需求仍未得到测量。[预览原图](https://github.com/pgsty/oink/pull/61) · [天气应用](https://github.com/ringsaturn/xue/blob/7a8a2d1f9ac887d0b0605ca27571d14a97efb5cb/web/src/map/basemap.ts#L153-L179) · [文档配置](https://github.com/ringsaturn/xue/blob/7a8a2d1f9ac887d0b0605ca27571d14a97efb5cb/site/hugo.yml) · [受检文档](https://github.com/ringsaturn/xue/tree/7a8a2d1f9ac887d0b0605ca27571d14a97efb5cb/docs)

## 瓦片实验结果 {#tile-results}

OINK 基于 Leaflet 1.9.4 绘制标记与路线，并通过 `loading: click` 将引擎和瓦片请求推迟到读者点击之后。现有机制已直接支持带授权的 HTTPS 栅格 XYZ（含独立暗色图源），已有服务端也可将区域栅格 PMTiles 以 XYZ 接口对外提供；Go 实测中，裁切矢量归档仍保留原有的 36 B MVT 瓦片，而请求 PNG 则返回 HTTP 400。[地图配置](/zh/docs/components/map/#configuration) · [Go 瓦片服务](https://github.com/protomaps/go-pmtiles/blob/v1.31.2/pmtiles/server.go#L338-L428)

若站点只能托管单个静态归档，可采用官方栅格读取器，但跨域读取必须配置 CORS 并正确返回 `206 Partial Content` 分段响应（返回整文件 `200` 会导致后续读取失败）。在 `pmtiles` 4.5.0 中，单片缺失会隐藏坏图，而归档整体返回 `503` 时，Leaflet 在 1.8 秒内未收到错误回调。[栅格读取器](https://github.com/protomaps/PMTiles/blob/3b10e67edb65c6b04549f74c0279cef8328d859c/js/src/adapters.ts#L23-L73) · [存储配置](https://github.com/protomaps/docs/blob/731ed49eca1db7df01c19f6ccf21e1bc81082a6d/pmtiles/cloud-storage.md)

PR 原型接受矢量 PMTiles 或 XYZ 图源，保留了 Leaflet 覆盖层，并在无 WebGL 环境下用 Canvas 绘制本地化地名。然而矢量 XYZ 返回空体 `404` 或 `503` 时只留下灰底与标记，返回带 HTML 的 `503` 才会隐藏画布；Hugo 允许大写 `.PMTILES` 路径，读取器遇到大写后缀时却发出了不带 `Range` 的整包请求。此外，上游已将 `protomaps-leaflet` 5.1.0 标为仅维护状态，随包许可清单漏列了 `fflate` 与 `quickselect`，且为 `pmtiles` 和 `@protomaps/basemaps` 附上的是 README 而非许可证正文。[取片逻辑](https://github.com/protomaps/protomaps-leaflet/blob/a5f2c0c8888f4e95bfbda0f7bb5a85be20511eec/src/tilecache.ts#L190-L211) · [URL 分流](https://github.com/protomaps/protomaps-leaflet/blob/a5f2c0c8888f4e95bfbda0f7bb5a85be20511eec/src/view.ts#L237-L252) · [上游维护说明](https://docs.protomaps.com/basemaps/leaflet) · [随包许可清单](https://github.com/ringsaturn/oink/blob/3025c2170c313fe36cc420a885971c53c69852b8/assets/third_party/protomaps-leaflet/LICENSES.txt)

本地发行文件按 gzip 9 级各计一次，Leaflet JS/CSS 共 45,956 B，Canvas 插件另增 36,874 B；而引入 MapLibre GL JS 6.20.0（含 worker、CSS 与 PMTiles 4.5.0）在未计入地图数据与样式资源前已达 479,002 B。只有确认读者确需动态地名或动态样式时，这笔体积及配套的 WebGL2、worker CSP 放行与断源后键盘可用地点列表才值得投入。[GL 发行版](https://github.com/maplibre/maplibre-gl-js/releases/tag/v6.20.0) · [worker 与 CSP](https://github.com/maplibre/maplibre-gl-js/blob/v6.20.0/docs/guides/v5-to-v6-migration-guide.md) · [PMTiles 接法](https://docs.protomaps.com/pmtiles/maplibre)

## 证据边界与站点试点 {#limits}

合成小样未覆盖区域地形细节、手机端性能与生产流量成本。《嘎玛沟行记》的底图由 `vonng.com` 站主决定；经站主同意后，维护方可在预览页固定晓乌拉垭口（`z15`）试用获授权的栅格地形图，检验读者能否顺着照片标记辨出步道与等高线——只要栅格底图已满足阅读需求，或数据源本身缺乏该尺度细节，即可结束试验。仅当确有多语注记需求时，才需在同一视角对比矢量地名，并核验手机端可读性及图源失败后的列表键盘操作；也欢迎贡献者提供自己站点的真实阅读页参与验证。[晓乌拉航点](https://github.com/Vonng/vonng.com/blob/1fe5c43d966bafd9fbc24b92e9f36c96f872ad0f/content/trip/2018-gamagou/index.md#L31-L35) · [交互契约](https://github.com/pgsty/oink.pgsty.com/blob/25e679df5f7d65024fee6c0e0b5df5216f12af69/content/docs/design/components.zh.md#L345-L349)
