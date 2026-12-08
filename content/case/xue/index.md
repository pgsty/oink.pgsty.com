---
title: xue.ringsaturn.me/docs
linkTitle: Xue
description: >-
  Xue: browser-based weather model, radar, and satellite playback docs on OINK Paper, published alongside Rust API docs from plain GitHub Markdown via Hugo content adapters.
images: [featured.webp]
site_url: https://xue.ringsaturn.me/docs/
case_group: community
case_featured: true
weight: 60
date: 2026-11-30
search_keywords: [xue, weather, radar, satellite, Zarr, WebGL, Rust, wasm, community, content adapter]
tags: [Community, Docs, Engineering]
---

[xue.ringsaturn.me/docs](https://xue.ringsaturn.me/docs/) is the specifications and developer documentation portal for **Xue (雪)**, an open-source browser weather viewer playing back GFS, ECMWF, AIFS, HRRR, MRMS, Himawari, and GOES datasets from static Zarr v3 stores through a WebGL layer and Rust/wasm decoder. Maintained in [`ringsaturn/xue`](https://github.com/ringsaturn/xue), the 36-page site runs on OINK's `paper` preset under `/docs/` and links directly to the live viewer and generated Rust API docs. Its author also contributed the highlighted code-line visual support for the `capabilities` landing section in OINK 1.9.

## What it demonstrates {#what-it-demonstrates}

- Mounting plain repository Markdown (`docs/*.md`) into an OINK site through a Hugo content adapter (`content/_content.gotmpl`) so files stay readable directly on GitHub without front-matter duplication.
- Publishing an OINK documentation portal under a `/docs/` subpath beside a live WebGL application and generated `rustdoc` API pages under the same origin.
- Pairing a live atmospheric visualization in the landing hero with crisp technical specifications and developer guides on OINK Paper.

→ [Home and landing pages](/docs/customize/home/) · [Pages and structure](/docs/write/pages/) · [All OINK cases](/case/)
