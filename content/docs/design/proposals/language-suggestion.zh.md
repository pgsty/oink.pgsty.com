---
title: "语言建议条：用读者的语言提示本页译文"
linkTitle: 语言建议条
description: 设计提案草案：浏览器首选语言与当前页面不同、且这一页有该语言的译文时，在正文顶部用那种语言给出一条可关闭的建议。不跳转、不联网、不设 cookie；读者关闭后，同一种语言的建议 365 天内不再出现。
weight: 34
icon: fa-solid fa-language
search_keywords: [语言建议, 语言提示, 浏览器语言, navigator.languages, Accept-Language, 自动跳转, hreflang, 多语言, i18n, 提示条, banner, PRD]
design_kind: proposal
design_status: draft
proposal_date: 2026-12-04
---

> [!WARNING] 草案，2026-12-04
> 本提案描述的行为尚不存在，不能当作配置参考。当前行为由
> [Shell](/zh/docs/design/shell/) 与[架构](/zh/docs/design/architecture/)契约定义。

| 记录 | 内容 |
| --- | --- |
| 状态 | PRD 草案，2026-12-04；未接受，未实现 |
| 负责人 | OINK 维护者 |
| 负责人决定 | 尚无。需求来自负责人 2026-12-04 的提问，参照对象是 Apple 官网的地区提示条；正文中的取值都是建议（[决策日志](#decision-log)） |
| 基线 | Hugo 0.171.0；主题 `main`（`d258cbe`） |
| 新增公共接口 | `params.ui.language_suggest`（布尔）与页面键 `language_suggest`；四个界面文案键；浏览器存储键 `td-language-suggest` |
| 运行时 | 一段页内判定脚本，每页字节相同；读写存储的逻辑放进现有基础脚本 |
| 受影响的契约 | [Shell · 权威来源与导航](/zh/docs/design/shell/#authorities-and-navigation)、[架构 · 输出与运行时](/zh/docs/design/architecture/#outputs-and-runtime)、[架构 · 界面本地化](/zh/docs/design/architecture/#interface-localization)、配置参考与生成的 schema、[部署 · 内容安全策略](/zh/docs/admin/deploy/#csp)、[多语言指南](/zh/docs/customize/i18n/)、全部 32 个语言文件 |
| 相关 | [主题路线图 R1](/zh/docs/design/proposals/theme-roadmap/#small-gaps) 中的“公告”与“缺失译文回退”；[2026-12-02 差距评审](/zh/docs/design/research/2026-12-02-gap-review/) |

## 摘要 {#summary}

OINK 已经能把读者送到译文：语言菜单逐页指向译文，`hreflang` 告诉搜索引擎哪些译文存在。
但读者得自己发现右上角的语言菜单。一位中文读者从搜索结果打开英文页面时，页面不会提示
这一页有中文版。

本提案增加一种提示：**语言建议条**。它只做一件事：

1. **条件。** 读者浏览器的首选语言不是当前页面的语言，而且这一页恰好有那种语言的译文。
2. **形态。** 在正文顶部、版本提示之前，用读者偏好的那种语言写一句话，附一个前往译文的链接和
   一个关闭按钮。首帧即出现，不产生布局位移，不弹窗，不抢焦点。
3. **记忆。** 读者关闭后，同一种语言的建议 365 天内不再出现。读者用任何语言控件显式选过
   语言后，以读者的选择为准。读者不操作，建议就在后续符合条件的页面上继续出现。
4. **边界。** 不跳转，不联网，不设 cookie，不按 IP 猜测。单语站点、没有译文的页面、打印与
   Markdown 输出中都不输出任何内容。

## 背景与证据 {#background}

### OINK 的现状 {#current-oink}

- `language-targets.html` 逐页计算每种语言的目标。有真实译文时 `translated: true`，否则回退到
  该语言首页。语言菜单、页脚列表、`X` 键与命令面板的 `switch_language` 都用这份结果。
- `seo-alternates.html` 只为真实译文输出 `<link rel="alternate" hreflang>`。
- `version-banner.html` 在每个 HTML 外壳的正文开头输出 `td-page-notice`。这是主题唯一的
  页面级提示槽位。
- `<head>` 中已有几段行内启动脚本，其中视觉预设与配色模式两段在首次绘制前读取 `localStorage`。
- 页面注记中的 `translation_notice` 说明哪种语言是原文。它是作者写的静态信息，与读者偏好无关。
- 没有任何机制根据读者的浏览器语言给出提示。路线图 R1 列出的“可关闭的站点公告”也还没有
  实现，将来会与本提案争用同一个槽位。

### 业界做法 {#industry}

下表在 2026-12-04 核实。“实测”指用内置浏览器（`navigator.languages` 为 `zh-CN, zh-Hans-SG,
en-SG`）打开该站的英文页面。

| 站点 | 依据的信号 | 形态与文案语言 | 关闭或选择之后 | 核实方式 |
| --- | --- | --- | --- | --- |
| Apple 官网 | `geo` cookie 中的国家代码（由服务端写入，通常按 IP 推断），加 `navigator.language` 的前两个字母。页面必须有该区域的 `hreflang`，且与 `<html lang>` 不同 | 插入在 `<body>` 最前面、把整页下推的横条。文案取自目标区域的配置，因此用目标语言书写，内容是请读者选择国家或地区。下拉框、“继续”按钮、关闭按钮 | `localStorage` 键 `ls-opt-out` 记录关闭次数，线上配置关闭 1 次即退出。记录在首次判定时创建，30 天后过期，期限从首次判定起算。浏览器不能用 `localStorage` 时不显示。点“继续”不写记录 | 读取 `localeswitcher.built.js` 与 `zh_CN`、`ja_JP`、`en_US` 三份配置 JSON |
| GitHub Docs | `user_language` cookie；没有时取 `navigator.language` 与 `navigator.languages` 中第一个受支持语言，只比较前两个字母 | 只在英文页出现。页顶通知条，用英文写出“本文也有某语言版本”，语言名本身是链接 | 关闭时写入 `user_language=en` cookie，有效期 365 天。同一个 cookie 也决定无语言前缀地址的服务端跳转 | 实测出现提示条；源码 `HeaderNotifications.tsx`、`useUserLanguage.ts`、`cookies.ts` |
| Shopify Geolocation | 浏览器语言与位置 | 建议弹窗 | 国家或地区建议在读者接受或关闭后 14 天内不再出现；语言建议在每个新会话都出现。该应用已于 2025-03-24 下线 | Shopify 帮助中心 |
| MDN | 不提示。语言菜单中可选择“记住语言”，写入 `preferredlocale` cookie，之后由服务端 302 跳转 | 无 | 无 | 实测无提示条；MDN 讨论 #739 |
| Microsoft Learn | 未见提示 | 无 | 无 | 实测 `en-us` 页面无提示条 |
| Google Cloud 文档 | 未核实；实测时浏览器偏好为 `zh-CN` | 打开英文地址后直接得到 `?hl=zh-cn` 的中文页，没有询问 | 无 | 实测 |
| Docusaurus、VitePress、Starlight | 无内置功能 | 无 | 无 | Docusaurus 讨论 #5839 建议在服务端跳转，维护者顾虑 cookie 与 GDPR；Starlight 只为缺失译文的回退页加说明 |

规范与指南：

- [Google Search Central](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)
  建议不要根据推测的用户语言自动跳转，因为这会让用户和搜索引擎看不到其他语言版本；建议在页面上
  链接其他语言版本。按 Google 的[语言区域自适应页面](https://developers.google.com/search/docs/specialty/international/locale-adaptive-pages)
  说明，其抓取器的默认 IP 地址看起来位于美国，请求也不带 `Accept-Language`。
- [W3C 国际化：引导用户到译文页](https://www.w3.org/International/questions/qa-site-conneg)
  认为按浏览器的语言设置自动引导读者通常有益，但要与每页的语言链接结合，并记住读者的选择；IP
  地址不能可靠地说明读者想读哪种语言；语言名用该语言自己书写；不要用国旗代表语言。
- [MDN：Accept-Language](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Accept-Language)
  指出，出于防指纹考虑，`navigator.languages` 可能只包含部分偏好，且不应覆盖读者的显式选择。
- [Smashing Magazine 2022](https://www.smashingmagazine.com/2022/05/designing-better-language-selector/)
  的语言选择器清单：提示而不跳转、使用非模态界面、允许读者覆盖。
- [WebKit 跟踪防护](https://webkit.org/tracking-prevention/)：Safari 在用户连续 7 天（按 Safari
  使用天数计）没有与某站交互后，清除该站全部脚本可写的存储，包括 `localStorage` 和用 JavaScript
  写入的 cookie。

### 从证据得出的结论 {#evidence-conclusions}

1. **只提示，不跳转。** Google 与 Smashing 明确反对按推测的语言自动跳转。W3C 认为协商通常
   有益，但它讨论的是服务端为同一个地址挑选语言版本；OINK 的每个地址本身就带着语言，纯静态站点
   也没有服务端可以协商，能做的只有跳转或提示。Google Cloud 文档实测是直接切换的，Google 的
   搜索指南并不建议这样做。
2. **依据浏览器语言，而不是所在地。** Apple 先看所在国家，因为它要确定的是购物区域；文档站
   关心的是读者能读哪种语言。静态站点也拿不到 IP。
3. **只在目标页真实存在时提示。** Apple 要求页面有对应的 `hreflang`。GitHub 不检查，因为它的
   全部文章都有译文。OINK 的站点大多只翻译了一部分页面。
4. **文案用目标语言书写。** Apple 是这样做的。GitHub 用英文书写，只对能读英文的读者有效，
   而这条提示的对象恰恰可能读不懂当前页面的语言。
5. **关闭后的静默期各不相同**：30 天（Apple）、14 天（Shopify 的地区建议）、365 天（GitHub，
   实际上相当于永久）。在 Safari 上，读者只要 7 天（按使用天数）不来，脚本写下的记录就会被
   清空，所以长期限只对常来的读者有效。

## 目标与非目标 {#goals}

### 目标 {#goals-list}

1. 浏览器首选语言与当前页面不同、且本页有该语言译文时，在首帧给出一条用该语言书写的建议。
2. 关闭一次，同一种语言的建议就不再出现；显式选过语言的读者以其选择为准。
3. 不发网络请求，不设 cookie，不需要服务端；单语站点与没有译文的页面不增加任何字节。
4. 不影响搜索引擎：不跳转，不改动 `hreflang` 与 canonical，建议文字不出现在静态 HTML 的正文中。
5. 不产生布局位移，不打断阅读：不是弹窗，不移动焦点，没有动画。

### 非目标 {#non-goals}

- 任何形式的自动跳转，包括客户端跳转。
- 依据 IP、时区或地理位置推断语言。
- 无语言前缀根地址（`/`）的语言协商。它与本提案相关，但是另一种行为（[待定决策 5](#open-decisions)）。
- 国家、地区或货币选择。
- 把读者偏好同步到服务器，或在多个域名之间同步。
- 统计与埋点。
- 机器翻译，或在没有译文时提示。

## 提议的行为 {#design}

### 何时显示 {#when}

以下条件全部满足时显示，否则这一页什么都不显示：

1. 站点启用了本功能（[配置](#configuration)），页面没有关闭它。
2. 输出是 HTML，页面不在框架中，也不是译文对照的窗格（`html[data-td-compare-pane]`）。
3. 本页在同一角色与版本内至少有一种真实译文，即 `language-targets.html` 中
   `translated: true` 且不是当前语言的目标。这与语言菜单的来源相同，比 `hreflang` 更宽：
   设置了 `noindex` 的译文虽然不进入 `hreflang`，但读者仍然可以阅读，所以照样可以建议。
   博客索引第 2 页起各语言的分页边界不同，不输出。
4. 浏览器可以读写 `localStorage`。存储不可用时不显示，因为记不住关闭就会在每一页打扰读者。
   Apple 也是这样处理的。
5. 按[语言匹配](#matching)得到的目标语言不是当前语言，而且本页有它的译文。
6. 读者没有在 365 天内关闭过这种语言的建议。

建议在页面首帧出现，不等待、不随滚动触发。读者不操作时，后续每个满足条件的页面都继续显示。
本提案不设“忽略几次后自动静音”之类的隐式规则：这类规则难以预测，而关闭只需要一次点击。

### 语言匹配 {#matching}

偏好列表是读者的显式选择（如有）加上 `navigator.languages`（为空时用 `navigator.language`）。
按顺序逐项比较这一页可用的语言，**包括当前语言**。第一个能匹配上任何一种可用语言的偏好项
决定结果：

1. 先比较语言与文字。两边都用 `Intl.Locale.prototype.maximize()` 补全，所以 `zh-TW` 是
   `zh-Hant`，`zh-CN` 与 `zh` 是 `zh-Hans`，`sr` 是 `sr-Cyrl`，`en-GB` 与 `en-US` 都是 `en-Latn`。
2. 再退到只比较主语言子标签，例如 `zh-TW` 可以匹配只有简体译文的 `zh-CN`。
3. 浏览器不支持 `Intl.Locale` 时，只做第 2 步。

匹配到的是当前语言时不显示。Apple 与 GitHub 都只比较前两个字母；第 1 步让同时提供简体与
繁体、塞尔维亚语西里尔与拉丁两种文字的站点能给出正确的那一个。

| 读者偏好 | 当前页 | 本页译文 | 结果 |
| --- | --- | --- | --- |
| `zh-CN, zh, en` | `en` | `zh-CN` | 提示中文 |
| `en-US, zh-CN` | `en` | `zh-CN` | 不提示：第一项就是当前语言 |
| `ja, en` | `en` | `zh-CN` | 不提示：`ja` 没有译文，下一项是当前语言 |
| `ja, zh, en` | `en` | `zh-CN` | 提示中文 |
| `zh-TW, en` | `en` | `zh-CN` | 提示简体中文（主语言回退） |
| `zh-TW, en` | `en` | `zh-CN, zh-TW` | 提示繁体中文 |
| `zh-CN`，但显式选过 `en` | `en` | `zh-CN` | 不提示：显式选择排在最前 |
| `zh-CN`，但关闭过中文建议 | `en` | `zh-CN` | 不提示 |
| `en-US`，显式选过 `zh-CN` | `en` | `zh-CN` | 提示中文 |

同一页最多只显示一条建议。

### 文案 {#copy}

结构固定为一句话、一个动作、一个关闭按钮。整个提示条用目标语言而不是当前页面的语言书写，并带有目标语言的
`lang` 与 `dir`。下面是建议的四个文案键，`{{ .Language }}` 是目标语言在站点配置中的
`languages.<lang>.label`，与语言菜单显示的名称一致：

| 键 | `en` | `zh` | `zh-tw` | `ja` |
| --- | --- | --- | --- | --- |
| `language_suggest_label` | Language suggestion | 语言建议 | 語言建議 | 言語の提案 |
| `language_suggest_message` | This page is also available in {{ .Language }}. | 此页面也有{{ .Language }}版本。 | 此頁面也有{{ .Language }}版本。 | このページは{{ .Language }}でもご覧いただけます。 |
| `language_suggest_action` | Read in {{ .Language }} | 阅读{{ .Language }}版 | 閱讀{{ .Language }}版 | {{ .Language }}で読む |
| `language_suggest_close` | Close language suggestion | 关闭语言建议 | 關閉語言建議 | 言語の提案を閉じる |

因为文案用目标语言书写，`{{ .Language }}` 几乎总是这种语言自己的名称（中文提示条里写“中文”，
日文提示条里写“日本語”），所以各语言的语法搭配是固定的。其余 28 个语言文件在实现时由母语
译者补齐，不能用英文填充。

写作原则：

- 只陈述事实，即“此页面也有中文版本”。不写“我们检测到你的浏览器或所在地……”：这样写让人
  不安，而且常常不准。
- 不用国旗，不写国家名。
- 不提问，不要求读者回答“是”或“否”。前往译文的链接就是“是”，关闭就是“否”。
- 动作中重复语言名，这样读屏器单独读到链接时也能理解。

### 位置与外观 {#placement}

- **槽位。** 所有调用 `version-banner.html` 的布局都在它之前调用新的 `language-suggest.html`。
  在阅读外壳中位于 `<article>` 开头、面包屑与标题之前；在 Landing 中位于 `<main>` 开头。固定
  顶栏、侧栏与目录的粘性偏移都不受影响。Apple 与 GitHub 把横条放在整页最上方，OINK 的固定
  顶栏占着那条横带，放在那里就要改动所有与 50px 顶栏有关的偏移。
- **外观。** 沿用 `td-page-notice` 的结构，新增修饰类。底色和边框用中性色，只有动作链接
  使用强调色：这是一条建议，不是警告。图标用装饰性的 `fa-language`，与语言菜单一致。关闭按钮
  在行内末端。桌面上排成一行，窄屏上折行，关闭按钮始终在第一行末端。
- **没有动画。** 提示条随页面一起出现，关闭时直接移除。
- **Hero 博文。** 与版本提示相同，位于 hero 之后（[待定决策 4](#open-decisions)）。
- **其他提示。** 与版本提示同时出现时排在它之前。R1 的公告实现时与本条共用这个槽位，两者的
  先后在公告提案中决定。

### 记忆与过期 {#memory}

存储使用一个 `localStorage` 键，按源（origin）区分：

```json
{
  "choice": { "lang": "zh-CN", "at": 1764806400000 },
  "dismissed": { "ja-JP": 1764806400000 }
}
```

| 读者的动作 | 写入 | 效果 | 有效期 |
| --- | --- | --- | --- |
| 看到提示条但不操作 | 不写 | 后续满足条件的页面继续显示 | 无 |
| 点提示条中的动作链接 | `choice` 设为目标语言 | 在目标语言的页面上不提示。以后落到有该语言译文的其他语言页面时，仍然提示该语言 | 365 天，每次显式选择都刷新 |
| 用语言菜单或列表、`X` 键、命令面板切换语言 | `choice` 设为所选语言 | 同上。选的是当前语言时，相当于“我就读这种语言” | 同上 |
| 点关闭按钮 | `dismissed[目标语言]` 记为当前时间 | 任何页面都不再建议这种语言；其他语言的建议不受影响 | 365 天 |
| 存储不可用或读取出错 | 无 | 不显示；内容无效时删除该键，与预设启动脚本的处理方式相同 | 无 |
| 在 Safari 中连续 7 天未访问 | Safari 清空存储 | 按初次访问处理 | 无 |

**为什么关闭只记这一种语言，而不是像 GitHub 那样记成“偏好当前语言”。** GitHub 的建议条只在
英文页出现，所以写成“偏好英文”没有副作用。OINK 支持任意默认语言，提示是双向的。读者在英文页
关闭中文建议，只说明读者此刻愿意读英文；如果把它记成“偏好英文”，读者打开中文页时反而会看到
“此页也有英文版”。

**为什么是 365 天。** Apple 的 30 天服务于购物区域，它希望隔一段时间重新确认。文档读者关闭
母语建议，说明读者能读当前语言。GitHub Docs 面对同类读者，选择的是 365 天。保留时间戳而不是
永久记录，是为了让过期的记录能够清理，也为以后调整策略留下余地。在 Safari 上，“365 天”实际上
是“只要 7 天内回来过就一直有效”。

**不计关闭次数。** Apple 的脚本支持“关闭 N 次才退出”，但线上配置是 1 次。计数要多保存一份
状态，没有看到相应的好处。

### 首帧与无位移 {#first-paint}

建议如果在首次绘制之后才插入，会把正文往下推。初次访问时脚本还不在缓存里，而初次访问正是
提示条最常出现的时候。因此：

1. 构建时，为本页每一种真实译文输出一个 `<template data-td-language-suggest="<语言标签>">`，
   里面是完整的提示条标记。`<template>` 的内容是惰性的：不渲染，不进入页面文字，不会被当作
   隐藏文本。
2. 紧接在这些模板后面放一段行内判定脚本。解析器读到它时，它同步读取 `localStorage`、
   `navigator.languages` 与 `<html lang>`，选中一个模板后插入到自己的位置。此时下方的正文还没有
   解析，所以不会发生位移。
3. 判定脚本的源码放在 `assets/js/` 下，压缩后内联。所有页面上它的字节都相同，因此只对应一个
   CSP 哈希。
4. 写入存储（动作、关闭、其他语言控件）的逻辑在基础脚本中只实现一次。基础脚本加载前点击动作
   链接，链接照常跳转，只是不留记录。

为了让文案使用目标语言，模板通过目标语言页面的 `.Render` 渲染一个视图模板。2026-12-04 在
Hugo 0.171.0 的临时站点上实测：在英文页面中对日文译文调用 `.Render`，`T` 返回日文文案；同样的
模板用 `partial` 调用时仍然返回英文。站点 i18n 文件中的键覆盖主题，站点没有的键由主题补齐，与普通的 `T` 相同，因此不需要第二份文案表。
文案只取决于目标语言，可以按目标语言缓存，逐页只替换链接。

字节开销：判定脚本约 1 KB，每种译文约 0.4 KB（均为估计，未经实测）。单语站点、关闭本功能的
页面和没有译文的页面都不输出。

### 配置 {#configuration}

```yaml
params:
  ui:
    language_suggest: true   # 建议的默认值，见待定决策 1
```

- 只接受布尔值。非布尔值告警一次并使用默认值。
- 页面或 cascade 可以用 `language_suggest: false` 关闭，例如活动页或法律文本。解析顺序与其他
  `ui` 键相同。
- 静默期、位置与文案都不提供配置项。站点可以通过自己的 i18n 文件覆盖这四个文案键。

### 输出、隐私与搜索引擎 {#outputs}

- 只出现在 HTML 中。打印、Markdown、LLMS、RSS 与搜索索引都不包含模板和文案。
- 关闭 JavaScript 时什么都不显示，语言菜单照常可用。
- 不发网络请求，不设 cookie，不读取 IP、时区或位置。`navigator.languages` 只在本地比较，不会
  发送出去。只有在读者点击之后才写 `localStorage`，显示本身不写任何东西。
- 不跳转，`hreflang` 与 canonical 保持不变。
- 提示条的内容包在带 `data-nosnippet` 的 `<div>` 中（Google 只承认 `span`、`div`、`section`
  上的这个属性）。会执行 JavaScript 的抓取器可能看到它（例如 Googlebot 以英文偏好渲染中文页），
  这个属性让它不进入搜索摘要；`lang` 属性标明这是另一种语言的片段。
- 多个语言使用不同域名时，动作链接是绝对地址，记录按域名各自保存。
- 目标页与语言菜单一样，限定在当前角色与版本之内。

### 无障碍与本地化 {#accessibility}

- 根元素是 `<aside>`，可访问名称取自 `language_suggest_label`，`lang` 与 `dir` 用目标语言。
- 它在解析时插入，读屏器按文档顺序读到它。不使用实时区域，也不移动焦点。
- 关闭按钮的命中区不小于 24×24 CSS 像素，粗指针下不小于 44×44；用键盘关闭后，焦点移到
  `#td-main-content`。
- 使用逻辑属性，覆盖从右向左的语言：在英文页上给阿拉伯语读者的提示条整体从右向左排列。
- 覆盖强制颜色模式、窄屏和长标签。打印时隐藏。
- 全部 32 个语言文件新增相同的四个键，`check-i18n.py` 保证结构一致。

## 兼容性与迁移 {#compatibility}

- 如果默认开启，多语言站点升级主题后就会出现提示条，不需要任何配置。不想要的站点设置
  `params.ui.language_suggest: false`。变更日志需要写明这一点。
- 多语言站点的 HTML 每页会多出模板与判定脚本，相应的 HTML 黄金文件需要有意识地更新。
- 设置了 CSP 的站点要把新的内联脚本哈希加入策略。部署指南的 CSP 一节需要列出这段脚本。
- 不涉及内容迁移，现有配置键都不改名。

## 实施计划 {#implementation}

主题（`github.com/pgsty/oink`）：

| 部分 | 位置 | 归属检查 |
| --- | --- | --- |
| 槽位与模板 | 新增 `layouts/_partials/language-suggest.html`；在调用 `version-banner.html` 的全部 9 个布局中，在它之前调用；新增目标语言视图模板 | `bin/check-shell.py`：出现与不出现的条件矩阵 |
| 目标集合 | 复用 `language-targets.html`，结果中加上目标页面，供 `.Render` 使用 | `bin/check-shell.py`、`bin/check-goldens.py` |
| 判定脚本 | 新增 `assets/js/language-suggest-boot.js`，压缩后内联 | `node --test`：匹配表、过期、存储不可用、框架与对照窗格；判定脚本与基础脚本读写同一存储格式 |
| 写入存储 | 基础脚本中的委托监听；`keyboard-nav.js` 的 `cycleLanguage`；`action-registry.js` 的 `switch_language` | `node --test`；`bin/check-keyboard.py`、`bin/check-actions.py` |
| 样式 | `assets/css/td/alerts.css` 中的 `td-page-notice` 修饰类，不新增层 | `bin/check-stylesheets.py` |
| 文案 | 32 个语言文件各增加四个键 | `bin/check-i18n.py` |
| 配置 | `hugo.yaml` 默认值；非布尔值告警与回退；生成的 schema | `bin/check-params.py`、`bin/generate-config-schema.py --check` |
| 输出边界 | 打印、Markdown、LLMS、RSS 中不出现 | `bin/check-output.py`、`bin/check-goldens.py` |
| 夹具 | `tests/site` 中有译文与无译文的双语页面、关闭本功能的页面、分页博客 | 上述检查 |

文档站（`oink.pgsty.com`）：Shell 与架构契约中英文各一节；多语言指南新增“语言建议条”一节；
部署指南 CSP 一节列出新的内联脚本；配置参考。

## 验证 {#verification}

主题单元检查之后，用站点的 `make check` 与 `make browser` 验证。浏览器测试借助 Playwright
上下文的 `locale` 选项设置 `navigator.languages`：

1. `zh-CN` 打开有中文译文的英文页：提示条以中文出现在首帧；`PerformanceObserver` 记录的
   `layout-shift` 中没有来自提示条的条目。
2. `en-US` 打开同一页：没有提示条。`zh-CN` 打开没有译文的英文页：没有提示条。
3. 关闭后刷新，以及打开另一篇有中文译文的英文页：都没有提示条。改用 `ja-JP` 并存在日文译文时，
   日文建议照常出现。
4. 点动作链接后返回英文页：仍提示中文。在中文页上没有提示条。
5. 用语言菜单选择英文后，`zh-CN` 打开英文页：没有提示条。
6. 用初始化脚本让 `localStorage` 抛出异常：没有提示条，没有控制台错误。
7. 对照窗格中没有提示条。
8. 阿拉伯语从右向左、手机宽度、深色、强制颜色模式下截图审查；axe 无新增问题。
9. 没有网络请求，没有新的 cookie。

## 验收标准 {#acceptance}

- [何时显示](#when)与[语言匹配](#matching)两张表中的每一行都有自动化测试，结果与表格一致。
- 首帧出现，提示条不引起布局位移。
- 关闭后，同一种语言的建议 365 天内在该源的任何页面都不再出现；其他语言不受影响。
- 显式选择以后，在所选语言的页面上不提示。
- 单语站点、没有译文的页面、`language_suggest: false` 的页面不输出任何字节。
- 打印、Markdown、LLMS、RSS 与搜索索引中没有相关内容；静态 HTML 的文字中没有提示条文案。
- 32 个语言文件结构一致，文案由母语译者完成。
- 不发网络请求，不设 cookie。

## 待定决策 {#open-decisions}

1. **默认开启还是显式启用。** 建议默认开启：它只在多语言站点上、只对有真实译文的页面生效，
   其他情况下没有任何输出，而它的价值恰恰在于读者初次访问时就在那里。路线图 R1 写有“凡是增加
   标记的都需要显式启用”，那是 agent 起草时写下的规则，不是负责人的决定，需要负责人确认它是否
   适用于本功能。
2. **只针对本页译文，还是在没有译文时退到目标语言首页。** 建议只针对本页译文：把读者送到首页
   会丢失正在看的内容，而语言菜单已经提供了这条路径。如果选择回退，需要另写一句“本站有中文版”，
   即第五个文案键。
3. **静默期。** 建议关闭与显式选择都是 365 天。备选是把关闭缩短为 90 或 180 天。
4. **Hero 博文中的位置。** 建议与版本提示一样放在 hero 之后。备选是移到 hero 之前，这要处理
   hero 的叠加顶栏。
5. **根地址 `/` 的语言协商。** 启用 `defaultContentLanguageInSubdir` 的站点，其根地址是一个跳转页。
   在这里按浏览器语言选择首页，是 GitHub Docs 与 MDN 唯一允许自动跳转的地方。建议另立提案。
6. **动作文案是否重复语言名。** 建议重复（理由见[文案](#copy)）。备选是只用“阅读”一类的动词。

## 决策日志 {#decision-log}

- **2026-12-04（负责人）**：提出需求：读者访问英文站点时，如果浏览器语言或所在地区对应另一个
  语言版本，就像 Apple 官网那样在顶部首次提示一条，用读者能看懂的语言询问是否访问，关闭后就不再
  出现。负责人指出，OINK 在首次访问时没有“此页有中文版”的引导，并请 Claude 调研业界做法，设计
  过期时间、提示时机、文案与影响范围。
- **2026-12-04**：Claude 完成调研，内容包括 Apple 的提示条脚本与线上配置、GitHub Docs 的源码，
  在 MDN、Microsoft Learn 与 Google Cloud 文档上的实测，以及 Google、W3C、WebKit、Shopify 的
  文档；在 Hugo 0.171.0 上验证了跨语言渲染文案的做法；写成本草案。负责人要求全程自动执行，
  因此正文中的取值都是建议，等待负责人决定。
