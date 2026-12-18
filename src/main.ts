import ui from "@nuxt/ui/vue-plugin";
import { createPinia } from "pinia";
import piniaPluginPersistedstate from "pinia-plugin-persistedstate";
import { createApp } from "vue";

import "./styles/index.css";
import App from "./App.vue";
import { router } from "./router";

const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

const app = createApp(App);

// 组件树之外的异常（如 watcher、事件回调）统一记录，避免白屏无痕迹
app.config.errorHandler = (error, instance, info): void => {
  console.error("Unhandled application error", error, info, instance);
};

/**
 * 记录路由导航失败（例如异步 chunk 加载失败）
 *
 * @param error - 导航错误
 */
const handleRouteError = (error: unknown): void => {
  console.error("Route navigation failed", error);
};

router.onError(handleRouteError);

app.use(pinia);
app.use(router);
app.use(ui);
app.mount("#app");
