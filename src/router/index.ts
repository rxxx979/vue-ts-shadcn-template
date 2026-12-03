import { createRouter, createWebHistory } from "vue-router";

import { routes } from "./routes";

export type { Handler, RouteItem } from "./routes";
export { routes } from "./routes";

/**
 * 应用路由实例
 */
export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [...routes],
  scrollBehavior: (_to, _from, savedPosition) => savedPosition ?? { top: 0 },
});
