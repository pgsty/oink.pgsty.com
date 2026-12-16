---
title: Case 导览
linkTitle: 案例
description: 按文档、书籍、博客、数据目录与社区站点形态，找到最接近自己需求的 OINK 生产案例。
weight: 20
search_keywords: [Case 导览, 案例, 示例站点, 生产站点, 社区案例, PG.CENTER, PostgreSQL 手册, Apache HugeGraph, Pigsty, 谁在用 OINK]
aliases:
  - /docs/about/examples/
---

想知道自己的站点可以怎么做，先找一个解决了类似问题的例子。[案例库](/zh/case/)收录了 81 个线上站点，其中 47 个来自独立社区项目，34 个来自 PGSTY 与 Vonng 生态。每篇案例都链接到原站，有公开源码的也附上仓库地址。读完就能知道哪些功能由作者开发，哪些来自 OINK，以及去哪里查配置。页数等统计以撰写案例时为准。

## 如何选择起点 {#choosing-a-starting-point}

- 品牌感强的开源项目：参考 [Apache HugeGraph](/zh/case/apache-hugegraph/)、[Cortrix](/zh/case/cortrix/)、[Xue](/zh/case/xue/)、[Stashix](/zh/case/stashix/)、[Tasklane](/zh/case/tasklane/) 或 [Barn](/zh/case/barn/)。
- 常规产品手册：从 [GPUWorks](/zh/case/gpuworks/)、[CheeseSec 文档](/zh/case/cheesesec-docs/)、[AGW](/zh/case/agw/)、[PIG](/zh/case/pig/) 或 [SOW](/zh/case/sow/) 开始。
- 大规模多语言或迁移而来的语料：对比 [PG.CENTER](/zh/case/doc-pg-center/)、[Pigsty 历代文档](/zh/case/doc-pigsty-io/)、[SILO](/zh/case/silo/)、[OPIC 算力平台](/zh/case/opic/) 与 [Red Hat CAI](/zh/case/redhat-cai/)。
- 想保留原有的交互课件，可以看 [AI Infra 可视化课程](/zh/case/ai-infra-course/)。要让新旧两版教材同时可读，可以看[《数据分析手册》](/zh/case/data-analysis/)。
- 想让读者按主题筛选资料，可以看[臧宇航的论文库](/zh/case/yuhangzang/)。想让读者按事项或身份查手册，可以看[《新加坡生活指南》](/zh/case/sg-guide/)。
- 书籍与课程库：对比深色风格的 [SSG Book](/zh/case/ssg-book/)、[《设计虚拟世界》](/zh/case/vgbaike-dvw/)、双列核读的 [并行处理器编程第 5 版](/zh/case/pmpp5-zh/)、十二卷丛书 [PG 新特性手册](/zh/case/feat-pgsql/)、精简的 [TPME](/zh/case/tpme/) 与完整的 [DDIA](/zh/case/ddia/)；单语版本可参考 [《PG 技术内幕》](/zh/case/pg-internal/)。
- 个人博客与数字花园：对比 [老冯云数](/zh/case/vonng-com/)、[张暮川](/zh/case/zhangmuchuan/)、[Yongjie Xue](/zh/case/yongjiexue/)、[Nekonull's Garden](/zh/case/nekonull/) 与 [KK 的博客](/zh/case/spin6lock/)。
- 开放标准、人文档案或可检索的数据集：参考 [Cloud Exit](/zh/case/cloudexit/)、[《冯振彪 · 沙漠之箭》](/zh/case/fzb/) 或 [ext.pgsty.com](/zh/case/pgext-cloud/)。
- 落地页或交互工具站：从 [pgsty.com](/zh/case/pgsty-com/)、[CASSA](/zh/case/cassa/) 或 [Capslock](/zh/case/capslock/) 开始。
- 最全面的参考：[OINK 文档](/zh/case/oink/)。

站点本身请从 [Starter](/zh/docs/start/) 起步，而不是从主题仓库的 `tests/site/` 起步：那个目录是测试夹具，其中的页面专门用来覆盖渲染边界情况，不是可供模仿的设计。

## 第三方与社区站点 {#community-sites}

### [Apache HugeGraph](/zh/case/apache-hugegraph/) {#apache-hugegraph}

Apache 软件基金会顶级图数据库平台，基于 OINK Slate 风格打造自定义品牌首屏，维护近 300 篇中英双语文档。

### [Cortrix](/zh/case/cortrix/) {#cortrix}

面向 AI Agent 的开源语义存储与记忆系统文档站，基于 OINK Slate 风格整合 `{.wide .expand}` 宽参考表、Mermaid 图表与 OpenAPI 规范。

### [GPUWorks](/zh/case/gpuworks/) {#gpuworks}

面向 GPU 算力管理平台的中英双语文档站，基于 OINK 构建并在 Read the Docs 上托管超过 360 页的多版本手册。

### [Red Hat AI Services (CAI)](/zh/case/redhat-cai/) {#redhat-cai}

Red Hat AI Services 业务部团队门户，在 OINK Paper 风格上配置八种语言，并配套多部 OpenShift AI 实战手册。

### [CheeseSec 文档](/zh/case/cheesesec-docs/) {#cheesesec-docs}

96 页中英双语安全产品文档中心，直接以 OINK 三栏文档壳呈现 CheeseWAF 与插件生态手册。

### [Xue](/zh/case/xue/) {#xue}

基于 Zarr v3、WebGL 与 Rust/wasm 的浏览器实时气象与雷达卫星回放项目文档站，借助 Hugo Content Adapter 直接挂载原生仓库 Markdown 并与 `rustdoc` API 同源发布。

### [Engity’s Bifröst](/zh/case/bifroest/) {#bifroest}

首页用字标和城堡图徽突出品牌。初次来访可以按场景选读，动手时有任务指南，查配置时有逐项索引。

### [Stashix](/zh/case/stashix/) {#stashix}

自托管漫画与电子书库产品站，采用高对比度 Ink 风格配合紫色主题、顶部公告条与深色应用预览。

### [Tasklane](/zh/case/tasklane/) {#tasklane}

面向 TypeScript 后台任务运行时的 49 页中文官网与 Diátaxis 架构文档站，采用 OINK Slate 风格与非对称调度图示首屏。

### [GeoLedger](/zh/case/geoledger/) {#geoledger}

首页用一条分支画出地图数据从草稿到发布的过程。即使直接打开架构页，读者也能看到这篇文档对应的产品版本、源码提交和存储格式。

### [AGW](/zh/case/agw/) {#agw}

自托管 AI Agent 工作空间与网关，在主应用仓库的 `site/` 目录内同步维护居中官网与 96 篇双语文档。

### [CASSA](/zh/case/cassa/) {#cassa}

澳大利亚高校计算机与安全学生协会官网，用居中落地页组织会员加入、历史时间线、社团新闻与周边。

### [SSG Book](/zh/case/ssg-book/) {#ssg-book}

《Static Site Generators in the Age of AI》采用深色 Book 书籍外壳，在子路径部署下整合课程讲义、学习路径与练习场。

### [设计虚拟世界](/zh/case/vgbaike-dvw/) {#vgbaike-dvw}

挂载于 VG 百科 `/dvw/` 子路径的 Richard Bartle 原作者授权《设计虚拟世界》中文译本在线书站，配有书封首屏与整书打印。

### [CAI 手册库](/zh/case/cai-field-manual-library/) {#cai-field-manual-library}

Red Hat AI Services 的多仓聚合书架站点，在基于 OINK 封装的共享 Hugo 模块之上统一挂载多部 OpenShift AI 实战手册。

### [CAI MaaS 手册](/zh/case/cai-field-manual-maas/) {#cai-field-manual-maas}

36 页 Red Hat OpenShift AI Models-as-a-Service 实战部署手册，采用 OINK Paper 风格组织 Kustomize 清单、状态门控与每条命令配套的验证步骤。

### [CAI 迁移手册 2→3](/zh/case/cai-field-manual-migration/) {#cai-field-manual-migration}

15 页 Red Hat OpenShift AI 2.25 至 3.5 原地迁移运维手册，按执行时序编排步骤并内置故障恢复入口。

### [pgcli](/zh/case/pgcli/) {#pgcli}

部署于 Cloudflare Pages 的 218 页中英双语 PostgreSQL 实例管理与 Patroni 运维手册，采用 OINK Paper 风格。

### [OPIC 算力平台](/zh/case/opic/) {#opic}

从 Docusaurus 3 完整迁移至单二进制 Hugo + OINK 的开放智能算力平台双语官网与文档站。

### [YourBuddy](/zh/case/yourbuddy/) {#yourbuddy}

可定制 macOS AI 桌面工作台的产品官网，在同一站点中整合居中首屏、插件文档与版本下载。

### [CC4PM 课程文档](/zh/case/cc4pm/) {#cc4pm}

89 节面向产品经理的 AI 编程课程文档站，基于 OINK 构建并在课程中专门收录了 OINK 建站实战章节。

### [AI Infra 可视化课程](/zh/case/ai-infra-course/) {#ai-infra-course}

第一课可以亲手跑一场 CPU 和 GPU 赛跑。作者用自写的短代码把原有 HTML 交互课件接入 OINK 的导航和搜索。

### [数据分析手册](/zh/case/data-analysis/) {#data-analysis}

旧版书签仍然有效，读者可以通过归档提示回到新版。除了顺读 44 章，还可以跟着四次作业做完一个研究项目。

### [kbdiag](/zh/case/kbdiag-docs/) {#kbdiag-docs}

直接基于 OINK Starter 起步构建的 62 页 KingbaseES 命令行诊断工具中英双语手册。

### [OGSQL Parser](/zh/case/ogsql-parser/) {#ogsql-parser}

命令行用户与 Rust 开发者各有自己的入门指南，查规则时共用一份参考手册。切换中英文后，仍然可以按相同的规则编号查找。

### [ansible-vms](/zh/case/ansible-vms/) {#ansible-vms}

与 `pgcli.pages.dev` 共用同一家族视觉的 KVM 与 libvirt 虚拟机自动化双语手册，基于 OINK Paper 构建。

### [现代前端工程教材](/zh/case/frontend-book/) {#frontend-book}

63 页开源前端工程高校教材，在 OINK 书籍外壳中整合章节正文、课程讲义、学习路径与练习场。

### [面向对象与敏捷实践教材](/zh/case/ood-agile-book/) {#ood-agile-book}

65 页研究生软件工程开源教材，在同一 OINK 书籍壳中整合书稿、配套代码、课程大纲与幻灯片。

### [图灵奖演讲集](/zh/case/turing-lectures/) {#turing-lectures}

收录 1966–2024 年 42 篇图灵奖演讲与百余篇图灵论文的中文文献站，采用 OINK 构建期 KaTeX 公式与 `hypothes.is` 批注。

### [并行处理器编程第 5 版](/zh/case/pmpp5-zh/) {#pmpp5-zh}

覆盖 27 章的《大规模并行处理器编程》中英对照阅读站，借助 OINK 双列视图实现 230 个锚点同步核读。

### [系统设计笔记](/zh/case/system-design-notes/) {#system-design-notes}

28 章中文系统设计学习指南，通过 Hugo 挂载接入 OINK 书籍外壳并提供本地中文检索。

### [强化学习笔记](/zh/case/rl-notes/) {#rl-notes}

这本 17 章的英文教材把推导过程留在正文里，用术语表解释数学记号，并把各章汇成一张整书打印页。

### [增长黑客课程笔记](/zh/case/growth-hacker-notes/) {#growth-hacker-notes}

将 41 集视频课程经 FunASR 转写润色后整理为 7 章可检索文字版的 OINK 课程笔记站。

### [毛泽东选集阅读站](/zh/case/maoxuan/) {#maoxuan}

五卷 229 篇文献阅读站，展示宣纸档案风 Paper 排版、纸本式点线目录、互链注释与本地子集化字体。

### [臧宇航](/zh/case/yuhangzang/) {#yuhangzang}

论文库默认展示代表作，切到完整列表可以按会议筛选，再打开单篇论文。中英文页面和引用文件共用一份论文数据。

### [张暮川](/zh/case/zhangmuchuan/) {#zhangmuchuan}

在 OINK 之上打造「纸·墨·朱」东方编辑视觉外壳与朱印标识的个人随笔和译文博客，同时完整保留四套视觉预设。

### [Niwde 的技术笔记](/zh/case/niwde/) {#niwde}

文章索引可以在插画卡片和紧凑列表之间切换。从任意一篇 CS336 笔记点进标签页，就能找齐十二篇学习记录。

### [追风笔记](/zh/case/88ok/) {#88ok}

聚焦银行系统架构与支付清算的 95 页 Paper 风格个人技术站，配有定制 SVG 首屏与浏览器本地 PlantUML 渲染。

### [Yongjie Xue](/zh/case/yongjiexue/) {#yongjiexue}

中英双语分布式系统、数据库与 AI 工程博客，采用 OINK Slate 风格、多专栏导航与定制插画首屏。

### [Sanbei 的博客](/zh/case/sanbei-blog/) {#sanbei-blog}

广受欢迎的 Go 工程与 AI 编程随笔站，在 OINK Paper 风格下结合时间线博客与结构化 AI 指南。

### [Nekonull's Garden](/zh/case/nekonull/) {#nekonull}

中英双语个人技术博客与数字花园，在极简居中首页下组织 144 篇长文、短分享与 TIL 笔记。

### [karmine 的安全笔记](/zh/case/dirtyfrag-blog/) {#dirtyfrag-blog}

从 Blowfish 零断链迁移至 OINK Slate 的英文安全运营与检测工程个人博客。

### [Homelab IaC](/zh/case/homelab-iac/) {#homelab-iac}

Proxmox 集群 Terraform 与 Ansible 运维手册，与基础设施代码同源维护并同步输出 HTML、Markdown 与 `llms.txt`。

### [Vianlex's Wiki](/zh/case/vianlex-wiki/) {#vianlex-wiki}

150 页个人软件工程维基，用首页主题卡片将读者直接引入深层后端文档树。

### [KK 的博客](/zh/case/spin6lock/) {#spin6lock}

从 Jekyll 迁移至 OINK Paper 的 217 篇中文工程博客，采用直入正文的时间线列表首页。

### [YHY 学习站](/zh/case/yhy-website/) {#yhy-website}

双语机器人与 AI 学习站，配有深色像素终端定制首屏、跨托管共享 Giscus 评论与 Obsidian 到 OINK 建站笔记。

### [Zhangyi 技术笔记](/zh/case/zhangyi-page/) {#zhangyi-page}

部署于 Cloudflare Pages 的双语个人工程笔记站，展示固定 Hugo 构建脚本与人机同源 Markdown 发布。

## 发行版文档 {#pigsty-sites}

### [pigsty.io](/zh/case/pigsty-io/) {#pigsty-io}

大型英文站，把发行版手册、博客、扩展目录、分类、版本导航与价格落地页放在同一个站点中。

### [pigsty.cc](/zh/case/pigsty-cc/) {#pigsty-cc}

独立部署的中文对等站；当两种语言的语料都已成为完整产品时，拆成两个单语站是一种清晰的取舍。

### [doc.pigsty.io](/zh/case/doc-pigsty-io/) {#doc-pigsty-io}

用 OINK 1.9 原生多版本在单仓内归档 Pigsty `v1.0` 至 `v4.7` 共 30 册中英双语手册，支持跨版本与双语并排对照。

### [pgsty.pro](/zh/case/pgsty-pro/) {#pgsty-pro}

双语版本档案站，从可复用的结构化发布数据渲染大量版本页面。

### [PG.CENTER](/zh/case/doc-pg-center/) {#doc-pg-center}

打开[项目目录](/zh/case/doc-pg-center/#directory)，可以按项目名或用途筛选 33 个 PostgreSQL 项目，再打开手册或指定版本。PG.CENTER 托管其中 25 个项目的 306 个手册版本，其余 8 个项目链接到各自的站点。门户支持八种语言，包括从右向左排版的阿拉伯语。

## 产品文档 {#product-sites}

### [PIG](/zh/case/pig/) {#pig-pgsty-com}

紧凑的双语命令行工具手册，配有数据驱动首页与体量更大的博客。

### [SOW](/zh/case/sow/) {#sow-pgsty-com}

双语运维手册，使用独立下载内容类型展示发布元数据与产物。

### [SILO](/zh/case/silo/) {#silo-pgsty-com}

大型上游迁移案例，通过受检查的清单生成双语文档导航。

### [PG Exporter](/zh/case/pg-exporter/) {#exp-pgsty-com}

把生成导航、结构化指标目录与系统字体组合起来的指标手册。

### [Piglet](/zh/case/piglet/) {#piglet-run}

Agentic Postgres 运行时产品官网，以非对称深色终端卡片首屏衔接精炼双语上手文档。

### [Barn](/zh/case/barn/) {#barn-pgsty-com}

本地多节点 Linux 实验环境与原生 macOS 虚拟机双语手册，结合暖色插画首屏、终端输出演示与博客。

### [Vchord](/zh/case/vchord/) {#vchord-pgsty-com}

366 页 PostgreSQL 向量与 BM25 检索扩展双语文档站，结合引擎架构图、基准测试与版本下载。

### [Mooncake](/zh/case/mooncake/) {#mooncake-pgsty-com}

PostgreSQL 实时列存与 Apache Iceberg 湖仓扩展双语手册，与同系列 PGSTY 扩展站保持统一家族视觉。

### [Crib](/zh/case/crib/) {#crib-pgsty-com}

原生 macOS 离线 PostgreSQL 手册应用官网，用居中 Paper 首屏呈现宽幅深色应用截图与中文文档。

### [Capslock 应用](/zh/case/caps-pgsty/) {#caps-pgsty-com}

原生 macOS 键位工具完整双语官网，在两页配置器基础上扩展出居中首屏、键位图示、文档、博客与下载。

## 书籍与培训 {#book-sites}

### [《设计数据密集型应用》](/zh/case/ddia/) {#ddia-vonng-com}

多语言、多版本书籍，也是编号图表、交叉引用、章节导航与索引最完整的案例。

### [新加坡生活指南](/zh/case/sg-guide/) {#sg-guide}

从「准备租房与搬家」和「学生」两个入口出发，都能找到书里的同一篇租房说明。全书可以按章顺读，也能按事项和身份查阅。

### [《The Product-Minded Engineer》](/zh/case/tpme/) {#tpme-vonng-com}

只需要 OINK Book 外壳的聚焦型双语出版物。

### [《PG 技术内幕》](/zh/case/pg-internal/) {#pgint-vonng-com}

已完稿的中文译本，刻意做成单语 Book：没有文档树，也没有可切换的第二语言。

### [《PG 三十六计》](/zh/case/pg36g/) {#pg36g-vonng-com}

36 章中英双语 PostgreSQL 与 Pigsty 生产实战书籍，配有定制 3D 封面、实验脚本与多维交叉索引。

### [《人工智能帝国》](/zh/case/aiempire/) {#aiempire-vonng-com}

精简双语非虚构在线书籍，结合 Paper 风格、书封首屏、作者译者名片与整书打印输出。

### [《PostgreSQL 18 内参》](/zh/case/int18-pgsql/) {#int18-pgsql-cc}

中、英、俄三语内核技术书籍，展示书籍外壳与双列视图在三种文字体系下的协同体验。

### [Dalibo 培训](/zh/case/dalibo-pgsql/) {#dalibo-pgsql-cc}

中、法、英三语 PostgreSQL 培训门户，在同一外壳下汇聚十二套开源课程手册。

### [PGPRO 培训](/zh/case/pgpro-pgsql/) {#pgpro-pgsql-cc}

441 页中、英、俄三语课程库，在首页直接嵌入可视化官方学习路线矩阵。

### [《PostgreSQL 实例教程》](/zh/case/pgexp-pgsql/) {#pgexp-pgsql-cc}

57 节中英双语 SQL 实战短课书籍，每课配套可运行示例脚本与整书打印支持。

### [《PostgreSQL 新特性手册》](/zh/case/feat-pgsql/) {#feat-pgsql-cc}

覆盖 PostgreSQL 9.5 至 19 正式版的十二卷中英双语特性丛书，共 125 章与 1,214 个实操示例，将每个大版本挂载为独立的顶层 `type: book` 分卷。

## 博客、标准、目录与自定义站点 {#other-sites}

### [老冯云数](/zh/case/vonng-com/) {#vonng-com}

1,344 篇中英双语个人技术博客与归档站，按六个专栏独立提供 RSS 订阅，并整合作品与书籍目录。

### [Cloud Exit](/zh/case/cloudexit/) {#cloudexit-org}

690 页中英双语下云开放标准、公共成本账本与实操手册，用居中 Paper 首屏统领六大内容分区。

### [《冯振彪 · 沙漠之箭》](/zh/case/fzb/) {#fzb-vonng-com}

601 页个人传记、回忆录、诗文集与 Expo 摄影相册档案馆，展示 OINK 在人文出版与长期归档中的表现力。

### [PostgreSQL 组件文库](/zh/case/pgsql-cc/) {#pgsql-cc}

聚合型运维文库，让多个上游手册与完成度不一的翻译树共享搜索和视觉体系。

### [pgsty.com](/zh/case/pgsty-com/) {#pgsty-com}

小型双语公司站，展示 OINK 也可以主要作为数据驱动的落地页系统。

### [Capslock](/zh/case/capslock/) {#caps-vonng-com}

每种语言只有两页，其中自定义外壳承载数据驱动交互配置生成器。

### [oink.pgsty.com](/zh/case/oink/) {#oink-pgsty-com}

完整参考站：公开文档、实时组件示例、设计契约、多种内容外壳与回归覆盖都在同一个仓库中。

### [pgext.cloud](/zh/case/pgext-cloud/) {#pgext-cloud}

PostgreSQL 扩展目录：把可检索的数据集作为站点主体呈现，收录 2,241 个扩展、576 个已打包版本，覆盖 16 个 Linux 平台。

→ [浏览全部案例](/zh/case/) · [快速上手](/zh/docs/start/) · [从零开始](/zh/docs/start/from-scratch/)
