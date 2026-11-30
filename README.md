# ConstructFlow 前端

建筑企业合同与开票管理系统前端，Vue 3 + Vite + Element Plus + Vue Router + Pinia + Axios，全部用 JavaScript。

对应仓库：`xujunyong/ConstructFlow-`（仓库名以连字符结尾）
后端仓库：`xujunyong/ConstructFlow-backend`

## 技术栈

- Vue 3 + Vite
- Element Plus（UI）
- Vue Router（路由：看板 → 公司字典 / 项目列表 / 结算列表 → 项目详情 → 合同详情）
- Pinia（只存登录用户与当前公司 / 项目上下文，不存业务列表数据）
- Axios（统一请求封装，见 `src/utils/request.js`）

## 安装与运行

```bash
npm install
npm run dev       # 开发，默认 http://localhost:5173，走真实后端
npm run dev:mock  # 开发，走 Mock 模式（见下）
npm run build     # 构建，产物在 dist/
npm run build:mock # 以 Mock 模式构建
npm run preview   # 预览构建产物
```

需要 Node.js LTS 版。

## 页面与路由

- `/dashboard` 看板（首页，`/` 重定向到这里；登录成功后跳看板）：项目概况（总数、进行中、已完工、未开始）、合同概况（总数、对上/对下、未上传合同文件数、发票未附影像数）、结算概况（累计合同金额、累计计价、累计付款、参考欠款总额、欠款项目数、待计价/待付款/待登记欠款书）、待办清单（未上传合同文件、尚未开票、待计价、待付款、待登记欠款书，按紧急程度排，点一行进合同详情）、欠款最多的项目。看板数据走 `src/api/dashboard.js` 的 `/dashboard` 接口，由后端按明细实时汇总，前端不自行加总。
- `/companies` 公司字典：预先维护和本公司有合作关系的所有公司清单（编号、名称、联系人、电话、合作状态），与项目无关；新增、修改、停用都在这里做。点公司行进 `/companies/:companyId/projects`（只看这家公司的项目）。
- `/projects` 项目列表：全部项目，不挂在某个公司下面；显示牵头公司、参与公司、状态、合同数、合同金额与参考欠款，按状态、参与公司、关键词筛选。新增项目时合作公司从字典里多选，选不到的可以在弹窗里直接新增一家公司再选（新增的公司同时进字典）。`/companies/:companyId/projects` 与本页共用 `src/components/ProjectList.vue`，不复制两份。
- `/settlements` 结算列表：跨项目查全部合同的计价、付款、欠款，一行一个合同，按项目、签约公司、结算状态、合同类型、关键词筛选，欠款标红，点一行进合同详情。数据走 `src/api/settlements.js` 的 `/settlements` 接口。项目详情里保留结算汇总卡片（项目总额、累计计价、累计付款、参考欠款、按公司拆分），上面有“查看全部结算 >”，点开就是按本项目筛选好的结算列表。
- `/projects/:projectId` 项目详情、`/contracts/up/:contractId` 对上合同详情、`/contracts/down/:contractId` 对下合同详情、`/users` 用户管理（仅管理员）。

## 后端联调

- 后端默认跑在 `http://localhost:8080`，前端开发时 Vite 把 `/api` 代理到后端（见 `vite.config.js`，目标可用 `VITE_PROXY_TARGET` 覆盖）。
- 生产环境前端与后端同域部署时接口用相对路径 `/api`；后端单独部署时改 `.env.production` 里的 `VITE_API_BASE`。
- 登录后请求自动带 `Authorization: Bearer <token>`；令牌失效返回 401 时自动跳登录页。
- 后端尚未就绪时，页面正常展示空状态或错误提示；想先看完整流程时用 Mock 模式（见下）。

## UI 设计

整体布局与样式参考了评价较高的开源中后台模板的通用设计模式（只借鉴模式，未复制源码、未换框架）：
- **Ant Design Pro**：深色侧边栏（#001529）+ 浅灰内容区（#f0f2f5）、PageContainer 式页面标题区（标题 + 副标题 + 操作按钮）、统计卡片、表格工具栏
- **vue-pure-admin / Vben Admin**：CSS 变量做主题、左侧菜单 + 顶部栏 + 面包屑布局、卡片圆角与阴影、表格斑马纹与行悬停高亮
- **Arco Design Pro**：信息层级（标题 / 副标题 / 正文 / 次要文字）与 8px 间距节奏

公共样式单独放在 `src/assets/styles/index.css`（主题变量、布局、标题区、统计卡片、表格、表单/弹窗），布局组件在 `src/layout/AppLayout.vue`（左侧导航 + 顶部栏 + 面包屑 + 内容区，登录页除外），共用组件 `src/components/PageHeader.vue`（标题区）、`StatCard.vue`（统计卡片）、`AppEmpty.vue`（带引导操作的空状态）。业务页面只用 class / 组件，不到处写内联样式。

交互提示（所有可点击入口都有明确提示）：
- 可点击的表格行：悬停高亮 + 鼠标指针 + 名称带品牌色与 `>` 箭头，操作列有明确的「查看项目 / 进入项目 / 查看详情」按钮
- 图标按钮（修改、删除、下载等）都有 Tooltip 说明；主次操作分层，主要操作用主按钮，次要操作用带图标的文字按钮
- 面包屑与返回按钮在顶部栏和各详情页标题区；空数据时给引导文案和操作按钮（如“新增公司”“新增发票”），不只显示一张空表
- 删除等危险操作保留确认弹窗；金额列右对齐、千分位、等宽数字

## Mock 模式

后端还没开发时，用 Mock 模式可以在没有后端的情况下走完登录、公司、项目、合同、发票、计价、付款、欠款书全流程。

- 启动：`npm run dev:mock`（加载 `.env.mock`，`VITE_USE_MOCK=true`）
- 开关：环境变量 `VITE_USE_MOCK`，默认关闭。也可以在 `.env.development` 里把它改成 `true`，再用 `npm run dev` 启动。
- 原理：拦截只放在 `src/utils/request.js` 的请求层——开关开启时把本次请求的 adapter 换成 `src/mock/index.js` 的 mockAdapter，不发真实 HTTP，改走 `src/mock/` 的处理器，返回与真实接口相同的 `{ code, message, data }` 结构和分页结构；开关关闭时行为与原来完全一致。`src/api/` 下的模块不改调用方式、不直接判断 mock 开关。
- 标识：Mock 开启时页面右下角有黄色“Mock 模式”角标。
- 登录账号：`admin / admin123`（管理员）、`zhangsan / 123456`（普通经办人）。

### Mock 数据覆盖范围

数据在 `src/mock/data/`，处理逻辑在 `src/mock/handlers.js`、`src/mock/db.js`，两者分开：

- 4 家公司、6 个项目（其中 3 个多公司合作项目，含牵头公司与分工）、6 份对上甲方合同、17 份对下合同（人工、机械、材料三类都有）、38 张发票、40 期计价、18 笔付款、15 份欠款书、3 个用户、6 条附件记录。
- 金额前后一致：累计开票、累计计价、累计付款、参考欠款（累计计价 - 累计付款）全部按明细实时汇总；项目汇总、公司汇总同样实时算出。
- 增删改查完整：列表支持分页、按公司/类别/状态筛选、按名称搜索；新增、修改、删除后列表能看到变化。删除参与公司、移出参与公司、删合同、删计价等按设计模拟后端规则：移出已有签约合同的公司时返回 409 并带上该公司的合同清单；同一公司下发票号重复时拦截；登记欠款与参考欠款不一致且无差异说明时拦截。

### 注意事项

- **Mock 数据只存在内存里，刷新页面会重置**，新增、修改、删除都不会保存下来。
- Mock 数据是演示用的假数据，不要把它当真实数据用；后端就绪后请用 `npm run dev` 走真实后端联调。
- Mock 下载附件返回的是占位文本文件，不是真实文件内容。

## 目录结构

```text
src/
  api/          按模块封装的接口函数（auth、companies、projects、contracts、
                invoices、valuations、payments、arrears、attachments、summary、users、
                dashboard（看板汇总）、settlements（结算列表））
                只通过 src/utils/request.js 的 Axios 实例发请求
  router/       路由表、懒加载、登录守卫
  layout/       全局布局：AppLayout（左侧导航 + 顶部栏 + 面包屑 + 内容区）
  assets/       公共样式：styles/index.css（主题变量、布局、标题区、统计卡片、表格、表单/弹窗）
  stores/       Pinia：auth（登录用户）、app（当前公司 / 项目上下文）
  types/        JSDoc @typedef 实体类型声明
  constants/    合同类别、项目状态、用户角色等枚举
  utils/        request（请求封装，含 Mock 拦截）、money（金额，字符串 / 两位小数）、format（日期等）、
                attachment（附件校验、批量上传、下载的公共逻辑）
  components/   共用组件：AttachmentList（附件）、MoneyInput（金额输入）、
                PendingFilePicker（新增表单里先选文件、提交时再上传）、
                ProjectList（项目列表，独立列表页与公司项目页共用）、
                PageHeader（页面标题区）、StatCard（统计卡片）、AppEmpty（带引导操作的空状态）
  views/        页面：login、dashboard（看板）、companies（公司字典）、projects（项目列表与详情）、
                settlements（结算列表）、contracts、users
  mock/         Mock 层：index.js（开关与适配器）、handlers.js（接口处理器）、
                db.js（内存库与汇总）、errors.js、utils.js、
                data/（按模块分的种子数据：companies、projects、contractsUp、
                contractsDown、invoices、valuations、payments、arrears、users、
                attachments、summary）
```

## 合同文件上传与下载

- **新增合同时上传**：项目详情页“新增对上合同”“新增对下合同”弹窗里有“合同文件”一项，可多选文件，先选好、提交时随合同一起上传。提交流程是先建合同、拿到合同 id 后再逐个上传文件；合同没建成就不会上传，某个文件上传失败时合同仍已创建，页面会提示失败的文件名，请到合同详情页补传。
- **编辑时补传 / 删除**：合同详情页“合同信息”页签的“合同附件”区可继续上传、删除附件（复用共用附件组件）。
- **下载**：项目详情页对上区、对下三组区的合同列表里，每行都有“合同文件”一列，有文件时点文件名下载，没文件时下载按钮置灰并提示“未上传合同文件”；合同详情页顶部信息条也有同样的合同文件下载入口。下载走已有的附件下载接口，用上传时的原文件名。
- **限制**：文件类型与大小上限按设计文档第 9.1 节——pdf、jpg、jpeg、png、doc、docx、xls、xlsx，单个文件不超过 20MB；不在范围的文件在选择时就会提示并拒绝。校验、批量上传、下载的公共逻辑在 `src/utils/attachment.js`，业务页面只调用，不自己拼 FormData 或下载 URL。
- Mock 模式下上传只登记一条附件记录（文件名、大小取自上传的文件），下载返回占位文本，但文件名、大小、类型与上传时一致；Mock 种子数据里对上合同 1、2 与对下合同 1、6 已带合同文件，打开项目详情页就能点到下载。

## 金额规则

金额在前后端之间一律传两位小数字符串（如 `"123456.00"`），禁止用 JS 浮点数直接加减金额；汇总只展示后端汇总接口返回的数据，前端不自己拿列表再加总。
