---
title: 语言建议条
linkTitle: 语言建议条
description: OINK 如何提示本页已有的译文、尊重读者的语言选择，并记住关闭操作。
weight: 71
design_kind: decision
design_status: accepted
decision_date: 2026-12-04
aliases:
  - /docs/design/proposals/language-suggestion/
---

> [!NOTE] 已接受，2026-12-04（随 OINK 1.9.0 发布；Unreleased 演进为顶部统一通知带与显式开启默认值）
> [外壳契约](/zh/docs/design/shell/#language-suggestion)规定显示条件，[运行时契约](/zh/docs/design/architecture/#language-suggestion-runtime)规定存储和渲染行为，站点配置见[多语言指南](/zh/docs/customize/i18n/#language-suggestion)。
> v1.9.0 的站点开关只接受布尔值，默认开启。文档站的本地 `make dev`、`make check` 和浏览器测试使用通知带配置预览未发布行为。

## 在顶部通知带提示本页译文 {#placement}

从搜索结果进入站点的读者可能不知道当前页有译文。语言建议始终直达本页在读者偏好语言下的译文。缺少译文时，只有语言菜单提供前往另一种语言首页的链接。

v1.9.0 的提示语和单独的操作链接可能重复显示语言名。尚未发布的建议条位于顶栏上方，直接把句中唯一的语言名做成链接，既节省手机上的空间，也让译者自行安排语序和空格。屏幕阅读器单独列出链接时，读者仍能通过[操作文案](/zh/docs/customize/i18n/#suggestion-copy)了解链接的去向。提示语、操作文案和关闭按钮都使用目标语言。

开发版默认关闭建议条。站点可以只在首页开启，也可以在所有已翻译的页面开启。只在首页开启时，读者在内页语言菜单中的选择仍会影响下次访问首页时的建议。页面或级联设置可以单独开启或关闭建议条。

## 多个偏好的匹配顺序 {#matching}

对每项偏好先查规范化的完整标签，再查同语言、同文字的候选。同一档先选当前页，再按站点的语言顺序选择。读者列出的偏好都没有强匹配时，才考虑使用其他文字的译本。偏好为 `pa-PK, en` 的读者访问英文页时，即使有 `pa-IN` 译文，也会留在英文页。读者只要求 `zh-TW`，英文页只有 `zh-CN` 译文时，可以提示简体中文版。显式选择排在偏好列表首位。

## 记住读者的操作 {#memory}

在英文页关闭中文建议，会让同源页面上的这个目标语言静默。读者并未表示希望在中文页收到英文建议。以后显式选择中文，会解除之前对该目标的静默。各目标单独存储，两个标签页可以同时关闭不同语言。采用独立域名的语言站点各自保存偏好。存储静默失效或不可读时，读者仍可正常切换语言。

## 在顶栏之前完成排版 {#first-paint}

位于 `.td-ribbons` 中、紧随惰性译文模板之后的行内脚本在解析器读到顶栏和正文标题之前插入建议条。因此顶栏与正文在首次排版时即落在通知带下方，不发生布局跳动。建议条使用系统字体，允许在窄屏上折行。即使页尾脚本还在加载，关闭按钮也能立即使用。从浏览器往返缓存返回时，重新核对已保存的选择。

## 2026-12-04 核对的业界证据 {#industry}

- Apple 的地区选择器先按 `geo` cookie 中的国家筛选本页候选，再用浏览器语言的前两个字母从同一国家的候选项中选择。中、日、美三份配置均为关闭一次、有效期 30 天。脚本首次检查关闭状态时创建记录并开始计时，此后点关闭只用剩余天数。脚本只证实读取 cookie，服务端如何推断地区需另行取证。可见文案已经本地化，中日配置的外层无障碍标签仍是英文。[Apple 脚本][apple-script] · [中国配置][apple-cn] · [日本配置][apple-jp] · [美国配置][apple-us]
- GitHub Docs 在英文页用英文提示其他语言版本。客户端先查偏好 cookie，再查浏览器语言，取首个受支持的两字母语言码。关闭时写入有效期 365 天的 `user_language=en`。译文地址可能暂时返回英文内容，无语言前缀的深链接也会按偏好跳转。[提示组件](https://github.com/github/docs/blob/c6821311120f69980bf7a6964d116d7bb11eb68d/src/frame/components/page-header/HeaderNotifications.tsx#L48-L65) · [语言匹配](https://github.com/github/docs/blob/c6821311120f69980bf7a6964d116d7bb11eb68d/src/languages/components/useUserLanguage.ts#L13-L31) · [Cookie](https://github.com/github/docs/blob/c6821311120f69980bf7a6964d116d7bb11eb68d/src/frame/components/lib/cookies.ts#L9-L14) · [缺译处理](https://github.com/github/docs/blob/c6821311120f69980bf7a6964d116d7bb11eb68d/src/languages/README.md#L51-L61) · [深链测试](https://github.com/github/docs/blob/c6821311120f69980bf7a6964d116d7bb11eb68d/src/languages/tests/redirects.ts#L10-L46)
- Shopify 已下线的 Geolocation 应用在读者接受或关闭地区建议后静默 14 天。语言建议会在每个新会话出现。应用于 2025-03-24 下线。[Shopify 帮助](https://help.shopify.com/en/manual/international/geolocation) · [下线公告](https://changelog.shopify.com/posts/geolocation-app-removal)
- WebKit 可以在连续七个 Safari 使用日没有站内交互时清理脚本可写的存储。点击、轻点和键盘输入算作交互，单纯访问或滚动不能续期。主屏幕 Web App 的第一方域有豁免。记录仍存在时，OINK 自身采用 365 天上限。[WebKit 跟踪防护](https://webkit.org/tracking-prevention/) · [Safari 使用日](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/)

[apple-script]: https://www.apple.com/ac/localeswitcher/4/en_US/scripts/localeswitcher.built.js
[apple-cn]: https://www.apple.com/ac/localeswitcher/4/zh_CN/content/localeswitcher.json
[apple-jp]: https://www.apple.com/ac/localeswitcher/4/ja_JP/content/localeswitcher.json
[apple-us]: https://www.apple.com/ac/localeswitcher/4/en_US/content/localeswitcher.json
