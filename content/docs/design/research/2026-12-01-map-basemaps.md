---
title: Map basemaps, 2026-12-01
linkTitle: Map basemaps
description: What two published OINK reading pages use and what small raster and vector tile experiments showed for PR 61.
weight: 77
icon: fa-solid fa-map
design_kind: research
design_status: dated-evidence
research_date: 2026-12-01
---

> [!NOTE] Dated, non-normative assessment
> This review recommends closing PR #61 as submitted and keeping its Canvas implementation as a prototype. The theme maintainers need not take over a rewrite. [PR #61](https://github.com/pgsty/oink/pull/61) · [Component contract](/docs/design/components/)

## Inputs and method {#inputs}

On 2026-12-01 the review compared OINK `15217bf` and PR head `3025c21`. In travel-site revision `1fe5c43` (2026-11-29), count closed `map` fences with named places and valid coordinates, by article and by language page. Inspect the map figures on the published trek and biography pages. [Travel corpus](https://github.com/Vonng/vonng.com/tree/1fe5c43d966bafd9fbc24b92e9f36c96f872ad0f/content/trip) · [Theme baseline](https://github.com/pgsty/oink/blob/15217bf5aea5c6b5e72c64d35e790601ac13b303/assets/js/content-components.js#L531-L602) · [Reviewed patch](https://github.com/pgsty/oink/commit/3025c2170c313fe36cc420a885971c53c69852b8)

Serve two small PMTiles v3 archives with Go CLI 1.31.2. At z1 include solid and transparent PNGs in one, a water polygon and an empty vector layer in the other. Leave one coordinate missing in both. In Chromium 158.0.8127.18 compare missing tiles, empty and HTML 503 responses. For labels, activate one 144-byte multilingual tile by keyboard. [Archive format](https://github.com/protomaps/PMTiles/blob/3b10e67edb65c6b04549f74c0279cef8328d859c/spec/v3/spec.md) · [Go server](https://github.com/protomaps/go-pmtiles/blob/v1.31.2/pmtiles/server.go#L338-L428) · [PR runtime](https://github.com/ringsaturn/oink/blob/3025c2170c313fe36cc420a885971c53c69852b8/assets/js/content-components.js#L531-L623)

## What readers use {#reading-pages}

Maps appeared in 23 of 26 trips, or 34 of 38 language pages. All 64 fences came from one site. The Gamagou article’s 14 trek stops, 8 viewpoints and 6 approach stops help readers locate photographs. A legible trail and contours would help explain Xiaowu La, whose stated elevation comes from the author. Feng Zhenbiao’s biography uses four linked places to take readers to the corresponding chapters. Both pages use raster tiles. [Trek maps](https://vonng.com/trip/2018-gamagou/#photo-map) · [Trip configuration](https://github.com/Vonng/vonng.com/blob/1fe5c43d966bafd9fbc24b92e9f36c96f872ad0f/hugo.yaml#L130-L137) · [Biography](https://fzb.vonng.com/bio/#route)

Kyoto and Taipei were PR previews. Xue’s weather app uses multilingual vector maps. Its English-only OINK docs had no map fences in the 35 Markdown documents examined. Demand for switching basemap labels on a reading page remains unmeasured. [Previews](https://github.com/pgsty/oink/pull/61) · [Weather app](https://github.com/ringsaturn/xue/blob/7a8a2d1f9ac887d0b0605ca27571d14a97efb5cb/web/src/map/basemap.ts#L153-L179) · [Docs configuration](https://github.com/ringsaturn/xue/blob/7a8a2d1f9ac887d0b0605ca27571d14a97efb5cb/site/hugo.yml) · [Inspected documents](https://github.com/ringsaturn/xue/tree/7a8a2d1f9ac887d0b0605ca27571d14a97efb5cb/docs)

## What the tile experiments showed {#tile-results}

OINK draws markers and routes with Leaflet 1.9.4. The theme’s `loading: click` defers engine and tile requests. Licensed HTTPS raster XYZ already works, including separate dark tiles. An existing server can expose regional raster PMTiles as XYZ. In the Go test, cropping a vector archive preserved a 36-byte MVT tile. Requesting PNG returned 400. [Map configuration](/docs/components/map/#configuration) · [Go tile service](https://github.com/protomaps/go-pmtiles/blob/v1.31.2/pmtiles/server.go#L338-L428)

If a site can host only one static object, the official raster reader is an option. Cross-origin reads needed CORS and correct 206 range responses. A full-file 200 broke a later read. In `pmtiles` 4.5.0 a missing tile hid the image, but an archive-level 503 gave Leaflet no error callback within 1.8 seconds. [Raster reader](https://github.com/protomaps/PMTiles/blob/3b10e67edb65c6b04549f74c0279cef8328d859c/js/src/adapters.ts#L23-L73) · [Storage configuration](https://github.com/protomaps/docs/blob/731ed49eca1db7df01c19f6ccf21e1bc81082a6d/pmtiles/cloud-storage.md)

The prototype accepted vector PMTiles or XYZ, retained Leaflet overlays and drew localized labels on Canvas without WebGL. Empty XYZ 404s and 503s left a gray map with markers. An HTML 503 hid the canvas. Hugo accepted uppercase `.PMTILES`, which the reader fetched without Range. Upstream lists `protomaps-leaflet` 5.1.0 in maintenance mode. The notices omit `fflate` and `quickselect` and reproduce READMEs for `pmtiles` and `@protomaps/basemaps`. [Tile reader](https://github.com/protomaps/protomaps-leaflet/blob/a5f2c0c8888f4e95bfbda0f7bb5a85be20511eec/src/tilecache.ts#L190-L211) · [URL dispatch](https://github.com/protomaps/protomaps-leaflet/blob/a5f2c0c8888f4e95bfbda0f7bb5a85be20511eec/src/view.ts#L237-L252) · [Upstream status](https://docs.protomaps.com/basemaps/leaflet) · [Notices](https://github.com/ringsaturn/oink/blob/3025c2170c313fe36cc420a885971c53c69852b8/assets/third_party/protomaps-leaflet/LICENSES.txt)

With each local distribution file counted once at gzip level 9, Leaflet JS/CSS totaled 45,956 B. The add-on added 36,874 B. Direct MapLibre GL JS 6.20.0 with its worker, CSS and PMTiles 4.5.0 totaled 479,002 B before map data or style assets. A confirmed need for dynamic labels or styles could justify that cost. The site needs WebGL2, a CSP allowing the worker, and a keyboard-usable list on failure. [GL release](https://github.com/maplibre/maplibre-gl-js/releases/tag/v6.20.0) · [Worker and CSP](https://github.com/maplibre/maplibre-gl-js/blob/v6.20.0/docs/guides/v5-to-v6-migration-guide.md) · [PMTiles integration](https://docs.protomaps.com/pmtiles/maplibre)

## Limits and site pilot {#limits}

The fixtures leave regional terrain coverage, mobile performance and production costs unmeasured. The owner of vonng.com chooses the Gamagou basemap. With the owner’s agreement, OINK maintainers could test licensed raster imagery at Xiaowu La, z15. Ask a reader to find the trail and contours from the photo marker. Stop if raster meets the reading need or the data lacks the detail. Compare vector labels at that view only for a confirmed language need. Check mobile labels and keyboard access to the list after a source failure. Contributors are welcome to offer a real page of their own. [Pass waypoint](https://github.com/Vonng/vonng.com/blob/1fe5c43d966bafd9fbc24b92e9f36c96f872ad0f/content/trip/2018-gamagou/index.md#L31-L35) · [Interaction contract](https://github.com/pgsty/oink.pgsty.com/blob/25e679df5f7d65024fee6c0e0b5df5216f12af69/content/docs/design/components.md#L374-L378)
