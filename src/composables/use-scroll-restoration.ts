import type { Ref } from "vue";

import { nextTick, onBeforeUnmount, watch } from "vue";
import { useRoute, useRouter } from "vue-router";

/**
 * 各路径的滚动位置
 */
const positions = new Map<string, number>();

/**
 * 内容区滚动位置恢复
 *
 * 普通跳转回到顶部；浏览器前进/后退时恢复离开时的位置。
 *
 * @param container - 内容区滚动容器
 */
export const useScrollRestoration = (container: Readonly<Ref<HTMLElement | null>>): void => {
  const route = useRoute();
  const router = useRouter();

  let restoredByPopstate = false;

  /**
   * 标记本次路由变化来自浏览器前进/后退
   */
  const markPopstate = (): void => {
    restoredByPopstate = true;
  };

  globalThis.addEventListener("popstate", markPopstate);

  // 离开页面前记录当前位置
  const removeGuard = router.beforeEach((_to, from) => {
    positions.set(from.fullPath, container.value?.scrollTop ?? 0);
    return true;
  });

  watch(
    () => route.fullPath,
    async () => {
      const shouldRestore = restoredByPopstate;
      restoredByPopstate = false;
      const top = shouldRestore ? (positions.get(route.fullPath) ?? 0) : 0;
      await nextTick();
      container.value?.scrollTo({ top });
    },
  );

  onBeforeUnmount(() => {
    globalThis.removeEventListener("popstate", markPopstate);
    removeGuard();
  });
};
