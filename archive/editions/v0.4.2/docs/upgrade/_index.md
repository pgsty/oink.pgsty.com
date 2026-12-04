---
title: Upgrade and migrate
linkTitle: Upgrade
weight: 80
icon: fa-solid fa-arrow-up-right-dots
description: Upgrade the OINK version, or migrate from Docsy.
cascade:
  categories: [Upgrade]
---

## In this chapter {#in-this-chapter}

- [Upgrade to 0.4.0](v0-4/): Scenario Components migration and behavior review
- [Upgrade OINK](upgrade/): version-to-version steps and breaking changes
- [Migrate from Docsy](from-docsy/): move an existing Docsy site to OINK

## Principles {#principles}

- Production sites **pin a release tag** rather than following `main`.
- Read the target version's breaking changes before upgrading.
- Upgrade on a branch, verify fully, then merge.
- A green local build **is not** permission to publish: preview deployment and
  hosted smoke tests are separate gates.

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/upgrade/_index.md)
