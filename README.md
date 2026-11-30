# ConstructFlow 前端

建筑企业合同与开票管理系统前端，Vue 3 + Vite + Element Plus + Vue Router + Pinia + Axios，全部用 JavaScript。

对应仓库：`xujunyong/ConstructFlow-`（仓库名以连字符结尾）
后端仓库：`xujunyong/ConstructFlow-backend`

## 技术栈

- Vue 3 + Vite
- Element Plus（UI）
- Vue Router（路由，三级钻取：公司 → 项目 → 合同）
- Pinia（只存登录用户与当前公司 / 项目上下文，不存业务列表数据）
- Axios（统一请求封装，见 `src/utils/request.js`）

## 安装与运行

```bash
npm install
npm run dev      # 开发，默认 http://localhost:5173
npm run build    # 构建，产物在 dist/
npm run preview  # 预览构建产物
```

需要 Node.js LTS 版。

## 后端联调

- 后端默认跑在 `http://localhost:8080`，前端开发时 Vite 把 `/api` 代理到后端（见 `vite.config.js`，目标可用 `VITE_PROXY_TARGET` 覆盖）。
- 生产环境前端与后端同域部署时接口用相对路径 `/api`；后端单独部署时改 `.env.production` 里的 `VITE_API_BASE`。
- 登录后请求自动带 `Authorization: Bearer <token>`；令牌失效返回 401 时自动跳登录页。
- 后端尚未就绪时，页面正常展示空状态或错误提示；本项目不含假数据和 mock 桩接口。

## 目录结构

```text
src/
  api/          按模块封装的接口函数（auth、companies、projects、contracts、
                invoices、valuations、payments、arrears、attachments、summary、users）
                只通过 src/utils/request.js 的 Axios 实例发请求
  router/       路由表、懒加载、登录守卫
  stores/       Pinia：auth（登录用户）、app（当前公司 / 项目上下文）
  types/        JSDoc @typedef 实体类型声明
  constants/    合同类别、项目状态、用户角色等枚举
  utils/        request（请求封装）、money（金额，字符串 / 两位小数）、format（日期等）
  components/   共用组件：AttachmentList（附件）、MoneyInput（金额输入）
  views/        页面：login、companies、projects、contracts、users
```

## 金额规则

金额在前后端之间一律传两位小数字符串（如 `"123456.00"`），禁止用 JS 浮点数直接加减金额；汇总只展示后端汇总接口返回的数据，前端不自己拿列表再加总。
