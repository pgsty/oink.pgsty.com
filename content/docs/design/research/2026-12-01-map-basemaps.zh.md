---
title: 地图底图选型，2026-12-01
linkTitle: 地图底图选型
description: 两篇已上线的 OINK 阅读页如何使用地图，以及栅格与矢量小样对评估 PR 61 的意义。
weight: 77
icon: fa-solid fa-map
design_kind: research
design_status: dated-evidence
research_date: 2026-12-01
---

> [!NOTE] 带日期的非规范性评估
> 本次评估建议关闭主题 PR #61，不收当前实现，保留 Canvas 原型供参考。主题维护方无需接手重写。[PR #61](https://github.com/pgsty/oink/pull/61) · [组件契约](/zh/docs/design/components/)

## 输入与方法 {#inputs}

2026-12-01 对照主题 `15217bf` 与 PR 提交 `3025c21`。在行记站 2026-11-29 的快照 `1fe5c43` 中，按文章目录和语言页面分别统计正确闭合、地点有名称且坐标有效的 `map` 围栏，再核对一篇上线行记和一篇生平文章的地图与列表。[行记目录](https://github.com/Vonng/vonng.com/tree/1fe5c43d966bafd9fbc24b92e9f36c96f872ad0f/content/trip) · [主题基线](https://github.com/pgsty/oink/blob/15217bf5aea5c6b5e72c64d35e790601ac13b303/assets/js/content-components.js#L531-L602) · [审阅的提交](https://github.com/pgsty/oink/commit/3025c2170c313fe36cc420a885971c53c69852b8)

用 Go 版 CLI 1.31.2 发布两份 PMTiles v3 小样。一份在 z1 放实色和透明 PNG，另一份放水面多边形和空矢量图层，两者各留一个缺片坐标。在 Chromium 158.0.8127.18 中比较正常缺片、空体 503 与带 HTML 的 503。另取一块 144 B 的多语矢量瓦片，用键盘激活地图后核对地名。[归档格式](https://github.com/protomaps/PMTiles/blob/3b10e67edb65c6b04549f74c0279cef8328d859c/spec/v3/spec.md) · [Go 瓦片服务](https://github.com/protomaps/go-pmtiles/blob/v1.31.2/pmtiles/server.go#L338-L428) · [PR 运行时](https://github.com/ringsaturn/oink/blob/3025c2170c313fe36cc420a885971c53c69852b8/assets/js/content-components.js#L531-L623)

## 阅读页上的实际用途 {#reading-pages}

26 篇行记有 23 篇使用地图，计入译文为 38 页中的 34 页，64 个围栏都来自一个站点。《嘎玛沟行记》的 14 个徒步航点、8 个观景点和 6 个进藏地点帮助读者找到照片拍摄地。要看懂晓乌拉垭口的山势，清楚的步道和等高线才有帮助，标记上的海拔是作者填的。冯振彪《生平》的读者可从四个带链接的地点跳到对应人生阶段。两页都用栅格底图。[嘎玛沟行记](https://vonng.com/trip/2018-gamagou/#photo-map) · [行记站图源](https://github.com/Vonng/vonng.com/blob/1fe5c43d966bafd9fbc24b92e9f36c96f872ad0f/hugo.yaml#L130-L137) · [一生足迹](https://fzb.vonng.com/bio/#route)

京都和台北截图来自 PR 预览。Xue 的天气应用使用多语矢量地图，它的 OINK 文档只配了英文，检查的 35 份 Markdown 正文均无地图围栏。阅读页上切换底图地名的需求仍未测量。[预览原图](https://github.com/pgsty/oink/pull/61) · [天气应用](https://github.com/ringsaturn/xue/blob/7a8a2d1f9ac887d0b0605ca27571d14a97efb5cb/web/src/map/basemap.ts#L153-L179) · [文档配置](https://github.com/ringsaturn/xue/blob/7a8a2d1f9ac887d0b0605ca27571d14a97efb5cb/site/hugo.yml) · [受检文档](https://github.com/ringsaturn/xue/tree/7a8a2d1f9ac887d0b0605ca27571d14a97efb5cb/docs)

## 瓦片实验结果 {#tile-results}

OINK 基于 Leaflet 1.9.4 绘制标记和连线，由主题层的 `loading: click` 把引擎和瓦片请求推迟到读者点击之后。现有配置可直接使用已获授权的 HTTPS 栅格 XYZ，暗色图源可另配。已有服务器也可把区域栅格 PMTiles 按 XYZ 提供图片。Go 实测中，裁切矢量归档后取出的仍是原来的 36 B MVT 瓦片，请求 PNG 得到 400。[地图配置](/zh/docs/components/map/#configuration) · [Go 瓦片服务](https://github.com/protomaps/go-pmtiles/blob/v1.31.2/pmtiles/server.go#L338-L428)

若站点确实只能托管一个静态对象，可考虑官方栅格读取器。跨域读取需要 CORS 和正确的 206 分段响应，返回整文件 200 时后续读取失败。`pmtiles` 4.5.0 遇到缺片会隐藏图片，归档本身返回 503 后的 1.8 秒内，Leaflet 没收到错误回调。[栅格读取器](https://github.com/protomaps/PMTiles/blob/3b10e67edb65c6b04549f74c0279cef8328d859c/js/src/adapters.ts#L23-L73) · [存储配置](https://github.com/protomaps/docs/blob/731ed49eca1db7df01c19f6ccf21e1bc81082a6d/pmtiles/cloud-storage.md)

原型支持矢量 PMTiles 或 XYZ 图源，保留了 Leaflet 的标记和连线，关闭 WebGL 后仍可在 Canvas 上绘制本地化地名。矢量 XYZ 的空体 404 或 503 留下灰底和标记，带 HTML 的 503 则隐藏画布。Hugo 接受大写 `.PMTILES`，读取器却发出不带 Range 的请求。`protomaps-leaflet` 5.1.0 已进入维护模式。随包许可清单漏列 `fflate` 和 `quickselect`，给 `pmtiles` 和 `@protomaps/basemaps` 两项收入的是 README。[取片逻辑](https://github.com/protomaps/protomaps-leaflet/blob/a5f2c0c8888f4e95bfbda0f7bb5a85be20511eec/src/tilecache.ts#L190-L211) · [URL 分流](https://github.com/protomaps/protomaps-leaflet/blob/a5f2c0c8888f4e95bfbda0f7bb5a85be20511eec/src/view.ts#L237-L252) · [上游维护说明](https://docs.protomaps.com/basemaps/leaflet) · [随包许可清单](https://github.com/ringsaturn/oink/blob/3025c2170c313fe36cc420a885971c53c69852b8/assets/third_party/protomaps-leaflet/LICENSES.txt)

本地发行文件各按 gzip 9 级压缩、各计一次，Leaflet JS/CSS 共 45,956 B，Canvas 插件另增 36,874 B。MapLibre GL JS 6.20.0 直连 PMTiles 4.5.0，加上 worker 和 CSS 共 479,002 B，尚未计入地图数据和样式资源。若读者确实需要动态地名或样式，这笔开销才值得考虑。站点还需支持 WebGL2、通过 CSP 允许 worker，并在绘制失败时保留键盘可操作的地点列表。[GL 发行版](https://github.com/maplibre/maplibre-gl-js/releases/tag/v6.20.0) · [worker 与 CSP](https://github.com/maplibre/maplibre-gl-js/blob/v6.20.0/docs/guides/v5-to-v6-migration-guide.md) · [PMTiles 接法](https://docs.protomaps.com/pmtiles/maplibre)

## 证据边界与站点试点 {#limits}

小样没有测量区域地形覆盖、手机性能或生产费用。《嘎玛沟行记》的图源由 vonng.com 站主决定。若站主愿意，OINK 维护方可在站点预览页固定晓乌拉垭口和 z15，试用一份有授权的栅格图，请读者从照片标记找到步道、辨出等高线。栅格能满足阅读任务，或样本缺少所需细节，就停止试验。有确切换语需求时，再在同一视角对照矢量地名，检查手机上的注记以及断源后的键盘操作。也欢迎贡献者自愿提供自己站点的真实页面。[晓乌拉航点](https://github.com/Vonng/vonng.com/blob/1fe5c43d966bafd9fbc24b92e9f36c96f872ad0f/content/trip/2018-gamagou/index.md#L31-L35) · [交互契约](https://github.com/pgsty/oink.pgsty.com/blob/25e679df5f7d65024fee6c0e0b5df5216f12af69/content/docs/design/components.zh.md#L345-L349)
