<script setup lang="ts">
import { computed, ref } from "vue";
import { RouterView, useRoute } from "vue-router";

import ErrorBoundary from "@/components/ErrorBoundary.vue";
import PageError from "@/components/layout/PageError.vue";
import PageFallback from "@/components/layout/PageFallback.vue";
import { useRouteLoading } from "@/composables/use-route-loading";
import { useScrollRestoration } from "@/composables/use-scroll-restoration";
import { routes } from "@/router/routes";
import { useLayoutStore } from "@/stores/layout";
import { useThemeStore } from "@/stores/theme";

const route = useRoute();
const layout = useLayoutStore();
const theme = useThemeStore();
const scrollRef = ref<HTMLElement | null>(null);
const routeLoading = useRouteLoading();

useScrollRestoration(scrollRef);

/**
 * 页面入场动画名，由主题配置决定
 */
const transitionName = computed<string>(() => `page-${theme.pageTransition}`);

/**
 * 需要缓存的页面组件名（取自路由 meta.keepAlive）
 */
const keepAliveNames = computed<string[]>(() => {
  const names: string[] = [];
  for (const item of routes) {
    for (const child of item.children ?? []) {
      if (child.meta?.keepAlive !== true) continue;
      if (typeof child.name === "string") names.push(child.name);
    }
  }
  return names;
});

/**
 * 内容区宽度限制
 */
const widthClass = computed<string>(() =>
  layout.contentWidth === "boxed" && route.path !== "/" ? "mx-auto w-full max-w-360" : "",
);

/**
 * 背景纹理
 */
const pattern = computed<string>(() => layout.pattern);
</script>

<template>
  <div class="relative flex min-h-0 flex-1 flex-col">
    <div
      v-if="routeLoading"
      class="bg-background/60 absolute inset-0 z-20 flex items-center justify-center backdrop-blur-sm"
    >
      <PageFallback />
    </div>
    <div
      ref="scrollRef"
      :data-pattern="pattern"
      class="no-scrollbar relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain"
    >
      <div class="flex min-h-0 flex-1 flex-col gap-6 px-4 pt-3 sm:px-5 xl:px-6">
        <div :class="['flex min-h-0 flex-1 flex-col gap-6', widthClass]">
          <ErrorBoundary :reset-key="route.path">
            <RouterView v-slot="{ Component }">
              <Transition :name="transitionName" mode="out-in">
                <KeepAlive :include="keepAliveNames">
                  <component :is="Component" :key="route.path" />
                </KeepAlive>
              </Transition>
            </RouterView>
            <template #fallback>
              <PageError />
            </template>
          </ErrorBoundary>
        </div>
      </div>
    </div>
  </div>
</template>
