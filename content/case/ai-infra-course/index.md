---
title: AI Infra Visual Course
linkTitle: AI Infra Visual Course
description: >-
  Try a CPU and GPU race with two workloads in this 17-chapter course built from interactive HTML lessons.
images: [featured.webp]
site_url: https://fadewalk.github.io/ai-infra-visual-course/
case_group: community
weight: 232
date: 2026-12-16
search_keywords: [AI Infra, fadewalk, GPU, interactive lessons, HTML, shortcode, Hugo]
tags: [Community, Docs, Chinese]
---

Open [the first lesson](https://fadewalk.github.io/ai-infra-visual-course/01_hardware_architecture/01_gpu_vs_cpu/) of [AI Infra Visual Course](https://fadewalk.github.io/ai-infra-visual-course/) and scroll to the CPU and GPU race. Start with 512 independent tasks, then try 12 steps that depend on one another. The change in the two progress bars makes the cost of waiting for the previous step visible.

## What it demonstrates {#what-it-demonstrates}

- The [catalog](https://fadewalk.github.io/ai-infra-visual-course/catalog/) gives learners a 14-lesson route through 59 interactive pages in 17 chapters. A reader interested in memory access can skip straight to the [latency pyramid](https://fadewalk.github.io/ai-infra-visual-course/01_hardware_architecture/02_latency_pyramid/).
- The [course repository](https://github.com/fadewalk/ai-infra-visual-course#readme) keeps the original HTML lessons. Its migration script creates a Hugo page bundle for each one, with metadata in `index.md` and the lesson body and scripts in `body.txt`.
- The author’s `raw-lesson` shortcode reads that file. OINK provides navigation, local search and appearance controls around the exercise. The original HTML remains the place to edit the lesson.

→ [Writing pages](/docs/write/pages/) · [Search](/docs/customize/search/) · [All OINK cases](/case/)
