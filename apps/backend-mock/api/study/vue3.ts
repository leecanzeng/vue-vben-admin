import { eventHandler } from 'h3';
import { verifyAccessToken } from '~/utils/jwt-utils';
import {
  sleep,
  unAuthorizedResponse,
  useResponseSuccess,
} from '~/utils/response';

const tips = [
  {
    keyPoint: '入口与插件注册',
    title: '应用入口迁移',
    vue2: 'new Vue({ router, store, render: h => h(App) }).$mount("#app")',
    vue3:
      'const app = createApp(App); app.use(router); app.use(pinia); app.mount("#app")',
  },
  {
    keyPoint: '状态管理模型更简洁',
    title: 'Vuex 到 Pinia',
    vue2: 'state/getters/mutations/actions 分层',
    vue3: 'defineStore + ref/computed/function，减少样板代码',
  },
  {
    keyPoint: '组合式 API',
    title: 'Options API 到 script setup',
    vue2: 'data/computed/methods 通过 this 访问',
    vue3: 'ref/computed + 普通函数，避免 this，类型推导更自然',
  },
  {
    keyPoint: '工程能力',
    title: 'Webpack 思维到 Vite 思维',
    vue2: '手工维护模块导入',
    vue3: 'import.meta.env / import.meta.glob 更适合模块化路由组织',
  },
];

export default eventHandler(async (event) => {
  const userInfo = verifyAccessToken(event);
  if (!userInfo) {
    return unAuthorizedResponse(event);
  }

  await sleep(250);
  return useResponseSuccess(tips);
});
