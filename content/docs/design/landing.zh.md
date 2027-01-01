---
title: 落地页契约
linkTitle: 落地页
description: 落地页数据、内置区块注册表、语言解析、运行时、无障碍与输出的维护者契约。
weight: 40
icon: fa-solid fa-panorama
search_keywords: [OINK 落地页契约, 落地页区块, 首页数据, 渐进增强, 落地页输出]
contract_status: v1.10.0
---

> [!NOTE] OINK 1.10.0
> 本契约适用于 [OINK 1.10.0](/zh/release/1.10.0/)。

共享规则见[架构契约](/zh/docs/design/architecture/)与
[组件契约](/zh/docs/design/components/)；迁移行为属于
[迁移边界](/zh/docs/design/migration/)。

## 外壳与数据 {#shell-and-data}

任何普通页面都可以声明 `layout: landing`。它渲染顶部导航栏、全宽画布与页脚，
不显示 docs 侧栏或 TOC 导轨。首页继续把 `data/home/<lang>.yaml` 作为兼容的创作
路径，并通过同一个渲染器处理。

非首页依次从内联 front matter、`data/landing/<key>/<lang>.yaml`、单个
`data/landing/<key>.yaml` 中精确匹配语言的条目，以及英文或无后缀本地数据中
解析 `sections`。落地页绝不抓取可变事实；星标数、价格、截图与头像必须在 Hugo
运行前提交或生成。

Landing 布局名的大小写不影响窄屏导航抽屉和本地搜索。`params.ui.landing_search` 适用于首页以外的 Landing 页面，包括 `type: docs` 的页面。其默认值为 `true`，站点启用 `offline_search` 后才会显示本地命令面板。
`params.ui.github_stars` 与 `params.ui.alt_site` 是可选的本地
界面事实。

## 区块注册表 {#section-registry}

注册表恰好有 22 种内置区块：

- `hero`、`metrics`、`capabilities`、`principles`、`cards`、`logo-wall`、
  `gallery`、`testimonials`、`contributors`、`faq`、`markdown`、`cta`；
- `pricing`、`pricing-compare`、`command-box`、`steps`、`timeline`、
  `code-plate`、`preview`、`case-study`、`download`、`bar-chart`。

条目可以是类型字符串，也可以是包含 `type`、`key`、`id`、`enabled`、内联
`data` 或有意指定的本地 `partial` 的 map。作者提供唯一 ID，OINK 把它规范为
锚点安全值。未知类型遵循共享的警告与安全回退策略，绝不静默消失。内置区块由 `landing/` partial 负责；已经移除的
`home/` partial 名称不是 API。

`preview` 通过站点渲染钩子，把 Markdown `source` 放在 `RenderString` 输出旁，
因此其内容会登记与 docs 内容相同的运行时。源码面板使用 Chroma，并带默认值为
`page.md` 的 `file` 名称。Markdown 输出使用四个反引号包围的 `markdown` 围栏；
RSS 省略它。面板标签来自主题 i18n。

`hero.align` 可取 `start` 或 `center`。Center 只适用于文本；与图片组合时会警告，
并回退到 `start`，同时保留图片。

当首个启用的区块是使用本地图片的内置 Hero 时，HTML 会预加载当前可见的图片。单图直接使用链接。明暗图片不同时，页头脚本按已生效的颜色模式选择，包括读者保存的选择。预加载遵从 `media.hide_below` 和部署子路径。Print、外部图片和自定义区块模板均省略这一提示。
v1.9.0 的 `cards` 条目有目标地址时，底部会单独显示操作链接。[1.9.1 的卡片布局](/zh/docs/customize/home/#landing-cards)把可选图标或配图放在 `h3` 旁，`meta` 放在标题下方，`desc`（或 `text`）放在标题区域下方。若 `url` 或 `href` 有效，标题链接的点击范围覆盖整张卡片。标题为空或已有链接时，改用带视觉隐藏标签的独立链接，避免嵌套锚点。说明中的链接仍可单独点击。没有目标地址的卡片在悬停时不会抬起。新布局省略了 `link_label` 所在的操作行。

1.9.1 跳过空白卡片标题。卡片的独立链接和仅含图标的操作链接按顺序取标题、名称、标签、问题、说明或正文中的首项非空文本作为无障碍名称。缺少可用文本时使用目标地址。

`download` 消费与 shortcode 相同的
`data/download/<key>.yaml` 结构，不引入第二套 channel、版本、发布或插值模型。
HTML 在各渠道标题下展示下载链接或未发布提示。`landing.js` 加载后，每个有可用渠道的产品
各自显示一组标签。Tab 聚焦当前渠道，左右方向键遵循标签组的书写方向，Home 和 End
分别跳到首个和末个可用渠道。切换后，新显示的面板发出向上冒泡的 `td:tab-shown` 事件。
如果产品的全部渠道都未发布，页面继续显示静态标题和状态。

## 语言、运行时与无障碍 {#language-runtime-and-accessibility}

叙述文件可以按语言拆分。共享事实字段依次解析 `<field>_<exact language>`——其中
`-` 规范为 `_`——再解析 `<field>_<primary language>`，最后解析无后缀字段。
不接受 camelCase 别名。叙述字段通过站点渲染钩子渲染行内或区块 Markdown；复用
为无障碍名称的值会转为纯文本。区块文案属于站点数据；只有主题控件使用 OINK
i18n。

每次内置 Markdown 渲染都有稳定的区块、条目和字段作用域。重复正文和跑马灯
副本使用不同的自动代码 ID，复制按钮、标题、视口和行链接也随之对应。作用域
不依赖渲染次序或输出次序。显式代码 ID 保持不变；整页出现重复显式 ID 时会
警告，构建继续并保留告警。自定义 partial 重复调用 Markdown 辅助模板时，应为
每个渲染位置传入不同且稳定的 `scope`。

区块 Markdown 正文使用共享 `.td-content` 组件作用域，并登记实际内容所需的
运行时。代码折叠、表格、图片及其他内容组件在落地页内保留正常样式。该作用域
仅包围正文，不改变外层营销标题或网格。

交互式 HTML 设置 `hasLanding`，从而只按需添加 `landing.js`。运行时复用
`OinkSurfaceCoordinator`，负责出现动画、数字递增、复制、紧凑菜单与主题图片
增强。没有 JavaScript 或 Landing 脚本加载失败时，服务端输出仍然完整可见。
出现动画的候选元素默认可见，只有成功安装观察器后才标记为等待动画。数字指标
由服务端按配置输出完整的数字格式、前缀和后缀，递增动画的最后一帧使用同一显示文本。

在交互式 HTML 中，读者可以用 Tab 聚焦 `capabilities` 或 `code-plate` 的代码面板，
再用方向键横向滚动长行。静态 Print 输出以纯文本显示源码，代码面板不占用 Tab 焦点。

`capabilities` 的 `type: code` 面板支持两种互斥写法：用 `lines` 为每行的提示符或状态前缀单独上色，
或用非空白的 `code` 字符串交由 Hugo 在构建期做语法高亮；可选的 `lang` 默认为 `text`，类型有误时告警并按纯文本展示。
完整主题样式表与站点外壳使用的 `chrome`、`landing` 组合均提供 Chroma 深色语法配色。两项输入均未填写、同时填写，
或 `code` 为空白、非字符串时，构建会告警并略过该面板，条目本身的标题、正文和链接照常显示。

跑马灯只用 CSS 复制；副本带 `aria-hidden` 与 `inert`，本地化复选框无需
JavaScript 也能持久保存暂停状态。减少动画会停用动画，强制颜色保留控件，主题
图片响应共享主题事件。顶部导航栏的 mega 面板与其 `columns` 参数已退役：仍然配置 `columns` 的菜单会告警并保持单列。紧凑菜单使用真实链接
与按钮，不捕获焦点，也不复制桌面导航树。

## 输出与兼容性 {#outputs-and-compatibility}

| 输出 | 契约 |
| --- | --- |
| HTML | 完整静态区块加渐进增强 |
| Print | 静态网格与内容，移除控件 |
| Markdown | 不带主题 class 的标题、正文、列表、表格与代码 |
| 栏目 `LLMSFULL` | 收录各落地页的 Markdown 正文，含已配置的区块 |
| RSS | 配置后输出有效 RSS 文档；省略落地页区块 |

非 HTML 输出不设置 Landing 标志或运行时。根相对链接与资源遵循部署子路径；普通
构建不下载图片。

启用 RSS 时使用共享 feed 渲染器，实际输出与 HTML head 公布的 feed 地址一致。
章节与首页 feed 保留普通子页面摘要；显式启用 RSS 的普通页面可以输出空 channel。
省略落地页区块不等于生成空文件，也不能公布不存在的 feed。

已经移除的 0.4 组件形态属于迁移工具，不是并行的落地页实现。OINK 不增加价格
周期切换、远程事实 API、热点编辑器、可视化构建器或第二套注册表。既有首页数据
与显式自定义区块 partial 继续有效。

## 视觉预设 {#visual-presets}

Paper 去掉首屏网格与光晕，使用暖色阴影、Plex Sans 展示标题和链接色主按钮。
Slate 保留技术网格、光晕、Chakra Petch 标题与原有主按钮颜色。两者共用分区结构，
不改变密度。手机抽屉包含共用外观表单，参见[外壳契约](/zh/docs/design/shell/#appearance-control)。

显式开启的实验预设也去掉网格与光晕，Ink、News 与 Terminal 还去掉阴影。Ink 用
Palatino 与楷体以正文字重书写首屏标题和分区标题，带一层淡淡的墨晕，配直角卡片与
朱红主按钮（深色 Ink 中为金色）；News 的首屏标题使用 Times 标题字体，配直角卡片与
链接蓝主按钮；GitHub 保留 6 px 圆角与浅阴影，使用半粗首屏标题与 GitHub 的绿色主按钮；
Terminal 使用等宽标题、2 px 圆角、琥珀主按钮与静态光标形装饰。它们都不新增动画，
不改变分区列结构。

`capabilities` 中 `visual.type: components` 的条目可以附带 `preset` 字段。当交互式
HTML 通过 `params.ui.preset_menu` 提供该预设时，条目渲染为位于 `role="group"` 内
的 `button[data-td-preset-select]`，通过 `aria-pressed` 与 `appearance.js` 保持
同步，并在点击时锚定当前视口位置。Print 输出与未提供的预设使用静态 `span` 磁贴。
Landing 页和首页的 Markdown 在对应能力条目下列出每张风格磁贴的标题及可选说明。
每次构建对同一未知预设名只警告一次。

## 本地操作控件精修 {#action-refinement}

OINK 1.4.0 中，按钮按压仅移动背景，文字和点击区域保持固定。命令框为默认标签和本地化复制成功文字预留空间，复制结果仍由原有剪贴板 Promise 决定。复制动作、实时状态、数据模型和静态输出边界保持不变。

## v1.5.1 审查修正 {#unreleased-review-corrections}

以下修正已随 v1.5.1 发布。

HTML 与文本输出共用 items、actions、定价 tiers 的记录数组校验，格式错误的
记录警告后跳过。可选的定价 features 缺失、对比 cells 无效，不再中断 Markdown 构建。

Landing 链接在添加语言及部署前缀前使用共享内容 URL 策略。仅含片段或查询的
链接保留当前页面语义。不支持的协议警告后丢弃链接目标，HTML 和 Markdown
遵循相同的链接语义。

Marquee 仅向辅助技术暴露第一行，重复行及副本组使用 inert 并从无障碍树隐藏。
Landing section 保留流式内边距，不再被旧的默认页 section 间距覆盖。
FAQ 焦点指示器位于会裁剪内容的 summary 内侧。
