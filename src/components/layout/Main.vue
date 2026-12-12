<script setup lang="ts">
import { computed, h, nextTick, ref, watch } from "vue";
import { RouterView, useRoute } from "vue-router";

import ErrorBoundary from "@/components/ErrorBoundary.vue";
import PageError from "@/components/layout/PageError.vue";
import PageFallback from "@/components/layout/PageFallback.vue";
import { useRouteLoading } from "@/composables/use-route-loading";
import { useScrollRestoration } from "@/composables/use-scroll-restoration";
import { getTabView, tabCacheName } from "@/lib/tab-cache";
import { useLayoutStore } from "@/stores/layout";
import { useTabsStore } from "@/stores/tabs";
import { useThemeStore } from "@/stores/theme";

const route = useRoute();
const layout = useLayoutStore();
const theme = useThemeStore();
const tabs = useTabsStore();
const scrollRef = ref<HTMLElement | null>(null);
const routeLoading = useRouteLoading();

useScrollRestoration(scrollRef);

/**
 * 页面入场动画名，由主题配置决定
 */
const transitionName = computed<string>(() => `page-${theme.pageTransition}`);

/**
 * 当前打开标签对应的缓存组件名
 */
const keepAliveNames = computed<string[]>(() => tabs.tabs.map((tab) => tabCacheName(tab.path)));

/**
 * 刷新时临时排除目标标签，确保旧缓存被清理
 */
const includeNames = computed<string[]>(() =>
  tabs.refreshingPath === null
    ? keepAliveNames.value
    : keepAliveNames.value.filter((name) => name !== tabCacheName(tabs.refreshingPath ?? "")),
);

/**
 * 页面缓存 key：路径 + 刷新版本
 */
const viewKey = computed<string>(() => `${route.fullPath}#${String(tabs.versionOf(route.fullPath))}`);

watch(
  () => route.fullPath,
  () => {
    tabs.addTab({
      path: route.path,
      meta: { title: route.meta.title, tab: route.meta.tab },
      name: route.name,
    });
  },
  { immediate: true },
);

watch(
  () => tabs.refreshingPath,
  async (path) => {
    if (path === null) return;
    await nextTick();
    tabs.finishRefresh();
  },
);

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

/**
 * 内容区内边距档位
 */
const paddingClass = computed<string>(() => {
  if (layout.contentPadding === "none") return "px-0 pt-0";
  if (layout.contentPadding === "wide") return "px-6 pt-5 sm:px-10 xl:px-16";
  return "px-4 pt-3 sm:px-5 xl:px-6";
});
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
      <div :class="['flex min-h-0 flex-1 flex-col gap-6', paddingClass]">
        <div :class="['flex min-h-0 flex-1 flex-col gap-6', widthClass]">
          <ErrorBoundary :reset-key="route.path">
            <RouterView v-slot="{ Component }">
              <Transition :name="transitionName" mode="out-in">
                <KeepAlive :include="includeNames" :max="12">
                  <component
                    :is="getTabView(route.fullPath, () => (Component === undefined ? h('div') : h(Component)))"
                    :key="viewKey"
                  />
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
