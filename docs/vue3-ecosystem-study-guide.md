# Vue Vben Admin（web-antd）Vue3 生态学习指南

> 目标读者：有 Vue2 开发经验，正在迁移到 Vue3 的同学。
> 分析对象：`vue-vben-admin` 仓库中的 `apps/web-antd` 应用。

## 1. 先理解这个项目是什么

这是一个 **Monorepo**（多包仓库），不是单一 Vue 项目。

- `apps/*`：可运行应用（如 `web-antd`、`web-naive`、`backend-mock`）
- `packages/*`：业务无关的可复用能力（布局、请求、样式、图标、store 等）
- `internal/*`：工程化基础设施（Vite 配置封装、lint 配置等）
- 根目录用 `pnpm workspace + turbo` 管理多应用协作构建

对你最关键的是：`apps/web-antd` 是“壳应用”，大量能力来自 `packages`。

## 2. 编译与运行（你要先跑起来）

## 2.1 环境要求

根目录 `package.json` 指定：

- Node.js `>=20.19.0`
- pnpm `>=10.0.0`

## 2.2 常用命令

在仓库根目录执行：

```bash
pnpm install
pnpm dev:antd
```

可选命令：

```bash
pnpm -F @vben/web-antd run build
pnpm -F @vben/web-antd run preview
pnpm -F @vben/web-antd run typecheck
```

## 2.3 本地开发接口机制

`apps/web-antd/.env.development` 中默认：

- `VITE_GLOB_API_URL=/api`
- `VITE_NITRO_MOCK=true`

`apps/web-antd/vite.config.mts` 配置了 `/api -> http://localhost:5320/api` 代理。  
所以开发态通常会走本地 mock 服务链路。

## 3. 从启动流程看 Vue3 应用组织方式

启动链路（建议按顺序阅读）：

1. `src/main.ts`：初始化偏好设置、计算 namespace、动态导入 `bootstrap`
2. `src/bootstrap.ts`：创建 app，注册 i18n/pinia/路由/指令/插件
3. `src/app.vue`：挂载 `ConfigProvider + RouterView`
4. `src/router/*`：路由创建 + 守卫 + 权限动态生成

这和 Vue2 的核心差异：

- Vue2 常见 `new Vue({ router, store, render })`
- Vue3 是 `createApp(App)`，再链式 `app.use(...)`
- 初始化逻辑更容易拆分成异步步骤（这里就是 `bootstrap`）

## 4. 页面组织：路由 + Layout + 业务页

## 4.1 路由分层

`src/router/routes` 下分为：

- `core.ts`：基础路由（Root、登录相关、404）
- `modules/*.ts`：业务模块路由（dashboard、demos、vben）
- `index.ts`：`import.meta.glob('./modules/**/*.ts', { eager: true })` 自动收集模块路由

你可以把它理解成：  
“核心框架路由固定，业务路由可模块化扩展”。

## 4.2 权限与动态路由

`src/router/guard.ts` 与 `src/router/access.ts` 负责：

- 登录态判断（无 token 跳登录）
- 已登录用户动态生成可访问菜单/路由
- 未授权可跳 403

这套模式比 Vue2 常见的“全局 beforeEach + 手写过滤”更工程化。

## 4.3 布局系统（这是这个项目的重点）

- `src/layouts/basic.vue`：后台主框架（顶部、通知、用户菜单、锁屏、过期登录弹窗）
- `src/layouts/auth.vue`：登录页布局包装
- `@vben/layouts`（`packages/effects/layouts`）：抽象布局组件库

你会看到大量 `slot` 用法，把“框架能力”和“业务内容”解耦，这是 Vue3 组件设计里很常见的工程化写法。

## 5. Vue3 语法与模式（结合本项目）

## 5.1 `script setup` 成为默认写法

几乎所有 `.vue` 都是：

```vue
<script setup lang="ts">
// 组合式 API 逻辑
</script>
```

优点：更少模板样板代码、类型推导更自然、逻辑按功能聚合。

## 5.2 响应式 API 是基础设施

你会反复看到：

- `ref`：基础值响应式
- `computed`：派生状态
- `watch / watchEffect`：副作用

示例场景：

- `basic.vue` 中计算用户菜单、消息红点、头像
- `bootstrap.ts` 中 `watchEffect` 动态更新页面标题

## 5.3 组件宏（Vue2 没有）

常见宏：

- `defineOptions({ name: 'xxx' })`
- `defineProps` / `withDefaults`

在 `packages/effects/layouts/src/authentication/authentication.vue` 里，`withDefaults(defineProps<Props>(), ...)` 非常典型。

## 5.4 Pinia（替代 Vuex）

`src/store/auth.ts` 用的是 **setup store**：

- `defineStore('auth', () => { ... })`
- 内部直接用 `ref/computed/function`

迁移思路：

- Vuex `state/getters/mutations/actions` -> Pinia 中统一在一个组合函数里组织
- 不再强制 mutation，异步逻辑更直观

## 5.5 Vite 特性：`import.meta`

在这个项目里很常见：

- `import.meta.env`：读取环境变量
- `import.meta.glob`：批量导入模块（路由自动收集）

这是 Vue3 + Vite 生态里非常高频的能力，Vue2（webpack）时代不常见。

## 6. 给 Vue2 开发者的对照表

| Vue2 常见方式 | Vue3 在本项目的方式 |
| --- | --- |
| Options API（data/methods） | Composition API（`ref/computed` + 函数组织） |
| Vuex | Pinia setup store |
| 手工 require 路由模块 | `import.meta.glob` 自动收集 |
| new Vue() | `createApp()` + 插件分步注册 |
| 大量 mixin | 更推荐 composables（hooks）与可组合函数 |

## 7. 推荐阅读顺序（高效入门）

1. `apps/web-antd/src/main.ts`
2. `apps/web-antd/src/bootstrap.ts`
3. `apps/web-antd/src/app.vue`
4. `apps/web-antd/src/router/index.ts`
5. `apps/web-antd/src/router/guard.ts`
6. `apps/web-antd/src/router/access.ts`
7. `apps/web-antd/src/layouts/basic.vue`
8. `apps/web-antd/src/views/_core/authentication/login.vue`
9. `apps/web-antd/src/store/auth.ts`
10. `packages/effects/layouts/src/authentication/authentication.vue`

## 8. 你接下来可以怎么练

1. 新增一个 `modules/xxx.ts` 路由模块，挂一个页面，体验 `import.meta.glob` 自动生效。
2. 仿照 `store/auth.ts` 写一个业务 store（如消息中心 store）。
3. 在 `basic.vue` 增加一个顶部操作按钮，练习 `computed + slot + 事件` 的组合方式。
4. 修改 `.env.development` 的 API 地址并观察请求链路变化。

---

如果你愿意，我可以下一步再给你做一份“Vue2 写法 -> 本项目等价 Vue3 写法”的小抄（带代码前后对比）。
