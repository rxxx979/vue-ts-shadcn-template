<script setup lang="ts">
import UMain from "@nuxt/ui/components/Main.vue";
import { computed, h, nextTick, ref, watch } from "vue";
import { RouterView, useRoute } from "vue-router";

import ErrorBoundary from "@/components/ErrorBoundary.vue";
import PageError from "@/components/layout/PageError.vue";
import PageFallback from "@/components/layout/PageFallback.vue";
import { useRouteLoading } from "@/composables/use-route-loading";
import { useScrollRestoration } from "@/composables/use-scroll-restoration";
import { getTabView, tabCacheName } from "@/lib/tab-cache";
import { useAppearanceStore } from "@/stores/appearance";
import { useLayoutStore } from "@/stores/layout";
import { useTabsStore } from "@/stores/tabs";

const route = useRoute();
const tabs = useTabsStore();
const layout = useLayoutStore();
const appearance = useAppearanceStore();
const scrollRef = ref<HTMLElement | null>(null);
const routeLoading = useRouteLoading();

/**
 * UMain 的组件实例在回调里以代理形式出现，这里取它的真实根元素
 *
 * @param element - 组件实例或根元素
 */
const setScrollElement = (element: unknown): void => {
  const root = element instanceof HTMLElement ? element : (element as { $el?: unknown } | null)?.$el;
  scrollRef.value = root instanceof HTMLElement ? root : null;
};

useScrollRestoration(scrollRef);

/**
 * 页面入场动画名，由外观配置决定
 */
const transitionName = computed<string>(() => `page-${appearance.pageTransition}`);

/**
 * 内容区宽度限制
 */
const widthClass = computed<string>(() => (layout.contentWidth === "boxed" ? "mx-auto w-full max-w-6xl" : ""));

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
const viewKey = computed<string>(() => `${route.fullPath}#${String(tabs.versionOf(route.path))}`);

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
</script>

<template>
  <div class="relative flex min-h-0 flex-1 flex-col">
    <div
      v-if="routeLoading"
      class="bg-default/60 absolute inset-0 z-20 flex items-center justify-center backdrop-blur-sm"
    >
      <PageFallback />
    </div>
    <UMain
      :ref="setScrollElement"
      id="main-content"
      tabindex="-1"
      class="no-scrollbar relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain"
    >
      <slot name="header" />
      <div class="content-frame flex flex-1 flex-col p-2 sm:p-3">
        <div
          class="content-plane bg-default flex flex-1 flex-col gap-6"
          :style="{ padding: `${layout.contentPadding}px` }"
        >
          <div :class="['flex flex-1 flex-col gap-6', widthClass]">
            <ErrorBoundary :reset-key="route.path">
              <RouterView v-slot="{ Component }">
                <Transition :name="transitionName" mode="out-in">
                  <KeepAlive :include="includeNames" :max="12">
                    <component
                      :is="getTabView(route.path, () => (Component === undefined ? h('div') : h(Component)))"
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
    </UMain>
  </div>
</template>
