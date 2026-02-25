# Vue2 -> Vue3 迁移对照小抄（结合 web-antd）

> 面向已有 Vue2 经验的开发者，强调“怎么改、改到哪”。

## 1. 应用入口

Vue2:

```ts
import Vue from 'vue';
import App from './App.vue';
import router from './router';
import store from './store';

new Vue({
  router,
  store,
  render: (h) => h(App),
}).$mount('#app');
```

Vue3:

```ts
import { createApp } from 'vue';
import App from './app.vue';

const app = createApp(App);
app.use(router);
app.use(pinia);
app.mount('#app');
```

本项目位置：
- `apps/web-antd/src/main.ts`
- `apps/web-antd/src/bootstrap.ts`

## 2. Options API -> Composition API

Vue2:

```ts
export default {
  data() {
    return { count: 0 };
  },
  computed: {
    double() {
      return this.count * 2;
    },
  },
  methods: {
    inc() {
      this.count += 1;
    },
  },
};
```

Vue3 (`<script setup>`):

```ts
import { computed, ref } from 'vue';

const count = ref(0);
const double = computed(() => count.value * 2);
const inc = () => {
  count.value += 1;
};
```

你在项目里会高频看到这种写法，例如：
- `apps/web-antd/src/layouts/basic.vue`
- `apps/web-antd/src/views/_core/authentication/login.vue`

## 3. 生命周期迁移

Vue2:
- `beforeCreate/created`
- `mounted`
- `beforeDestroy/destroyed`

Vue3:
- `setup`（覆盖大部分创建期逻辑）
- `onMounted`
- `onBeforeUnmount/onUnmounted`

示例：

```ts
import { onMounted, onUnmounted } from 'vue';

onMounted(() => {
  // init
});

onUnmounted(() => {
  // cleanup
});
```

## 4. `props`/`emit` 写法变化

Vue2:

```ts
export default {
  props: { title: String },
  methods: {
    submit() {
      this.$emit('submit');
    },
  },
};
```

Vue3 (`script setup`):

```ts
interface Props {
  title?: string;
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
});

const emit = defineEmits<{
  submit: [];
}>();

const submit = () => emit('submit');
```

本项目参考：
- `packages/effects/layouts/src/authentication/authentication.vue`

## 5. `v-model` 规则变化

Vue2:
- 默认 `value` + `input`
- `.sync` 常见

Vue3:
- 默认 `modelValue` + `update:modelValue`
- 支持多个 `v-model:xxx`

组件内：

```ts
const props = defineProps<{ modelValue: string }>();
const emit = defineEmits<{ 'update:modelValue': [string] }>();
```

调用侧：

```vue
<MyInput v-model="keyword" />
<MyDialog v-model:open="open" />
```

本项目真实用法：
- `apps/web-antd/src/layouts/basic.vue` 中 `v-model:open`

## 6. `this` 基本不再使用

Vue2 中大量 `this.xxx`。  
Vue3 `script setup` 里不需要组件实例 `this`，直接用变量/函数即可，类型推导更稳定。

## 7. 过滤器（filters）移除

Vue2:

```html
{{ amount | currency }}
```

Vue3 推荐：
- `computed`
- 普通函数
- 全局格式化工具

```ts
const amountText = computed(() => formatCurrency(amount.value));
```

## 8. mixins -> composables

Vue2 常见逻辑复用：`mixins`。  
Vue3 推荐：`useXxx` 组合函数。

本项目例子：
- `useWatermark`：`apps/web-antd/src/layouts/basic.vue`
- `usePreferences`：多个布局与页面

## 9. Vue Router 3 -> 4

Vue2 (Router 3) 常见：
- `new Router(...)`
- `mode: 'history'`

Vue3 (Router 4)：

```ts
import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(),
  routes,
});
```

本项目还用了：
- `import.meta.glob` 自动聚合模块路由
- 动态权限路由生成与注入

参考：
- `apps/web-antd/src/router/index.ts`
- `apps/web-antd/src/router/routes/index.ts`
- `apps/web-antd/src/router/guard.ts`

## 10. Vuex -> Pinia

Vue2 (Vuex)：
- `state/getters/mutations/actions` 分离

Vue3 (Pinia setup store)：

```ts
import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useDemoStore = defineStore('demo', () => {
  const loading = ref(false);
  const setLoading = (v: boolean) => (loading.value = v);
  return { loading, setLoading };
});
```

本项目实战：
- `apps/web-antd/src/store/auth.ts`

建议迁移策略：
1. 先把 Vuex `module` 按业务拆成多个 Pinia store。
2. 先迁移 `state + actions`，最后再优化 computed/getters。
3. 把通用异步逻辑提取为 composable，减少 store 膨胀。

## 11. 迁移到本项目时，你可以先做的 3 件事

1. 把一个 Vue2 页面改成 `script setup + ref/computed`。
2. 把一个 Vuex 模块改成 Pinia setup store。
3. 把一个路由模块改成 `routes/modules/*.ts` 并接入权限元信息。

## 12. 速查清单（最常踩坑）

- `ref` 在 JS 里要 `.value`，在模板里不需要。
- `watch` 默认不深度监听对象，按需加 `{ deep: true }`。
- 不要在 `script setup` 里写 `this`。
- 子组件事件要显式 `defineEmits`。
- `v-model` 事件名已改为 `update:xxx` 体系。
- Router 4 的导航守卫返回值写法与 Router 3 不同。

---

如果你愿意，我下一步可以继续给你做一个“在这个仓库里从零新增一个业务页面”的逐步练习（路由、菜单、页面、API、store 全流程）。

## 已落地练习（本仓库）

我已经在 `web-antd` 里加了一个完整练习页，你可以直接运行查看：

- 路由地址：`/demos/vue3-practice`
- 页面文件：`apps/web-antd/src/views/demos/vue3-practice/index.vue`
- Pinia store：`apps/web-antd/src/store/vue3-practice.ts`
- 前端 API：`apps/web-antd/src/api/core/study.ts`
- mock 接口（讲解数据）：`apps/backend-mock/api/study/vue3.ts`
- mock 接口（CRUD）：
  - `GET /study/vue3-crud` -> `apps/backend-mock/api/study/vue3-crud.ts`
  - `POST /study/vue3-crud` -> `apps/backend-mock/api/study/vue3-crud.post.ts`
  - `PUT /study/vue3-crud/:id` -> `apps/backend-mock/api/study/vue3-crud/[id].put.ts`
  - `DELETE /study/vue3-crud/:id` -> `apps/backend-mock/api/study/vue3-crud/[id].delete.ts`
- mock 内存数据模块：`apps/backend-mock/utils/study-crud-data.ts`

建议你按这个顺序阅读：页面 -> store -> API -> mock -> 路由。
