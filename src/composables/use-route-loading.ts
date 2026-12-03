import type { Ref } from "vue";

import { readonly, ref } from "vue";
import { useRouter } from "vue-router";

/**
 * 超过该时长才显示加载提示，避免瞬间切换时闪烁
 */
const LOADING_DEBOUNCE = 150;

/**
 * 全局路由加载状态
 */
const loading = ref<boolean>(false);

let timer: ReturnType<typeof setTimeout> | undefined;
let installed = false;

/**
 * 清掉延迟计时器并结束加载状态
 */
const stop = (): void => {
  if (timer !== undefined) {
    clearTimeout(timer);
    timer = undefined;
  }
  loading.value = false;
};

/**
 * 路由切换加载提示
 *
 * 只需要在应用根组件调用一次；异步路由组件加载较慢时给出可见反馈。
 *
 * @returns 只读的加载状态
 */
export const useRouteLoading = (): Readonly<Ref<boolean>> => {
  if (!installed) {
    installed = true;
    const router = useRouter();

    router.beforeEach(() => {
      stop();
      timer = setTimeout(() => {
        loading.value = true;
      }, LOADING_DEBOUNCE);
      return true;
    });

    router.afterEach(() => {
      stop();
    });

    router.onError(() => {
      stop();
    });
  }

  return readonly(loading);
};
