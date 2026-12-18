<script setup lang="ts">
import { computed, h, nextTick, ref, watch } from "vue";
import { RouterView, useRoute } from "vue-router";

import ErrorBoundary from "@/components/ErrorBoundary.vue";
import PageError from "@/components/layout/PageError.vue";
import PageFallback from "@/components/layout/PageFallback.vue";
import { useRouteLoading } from "@/composables/use-route-loading";
import { useScrollRestoration } from "@/composables/use-scroll-restoration";
import { getTabView, tabCacheName } from "@/lib/tab-cache";
import { useTabsStore } from "@/stores/tabs";

const route = useRoute();
const tabs = useTabsStore();
const scrollRef = ref<HTMLElement | null>(null);
const routeLoading = useRouteLoading();

useScrollRestoration(scrollRef);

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
    <div
      ref="scrollRef"
      class="no-scrollbar relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain"
    >
      <div class="flex min-h-0 flex-1 flex-col gap-6 px-4 pt-3 sm:px-5 xl:px-6">
        <ErrorBoundary :reset-key="route.path">
          <RouterView v-slot="{ Component }">
            <Transition name="page-fade" mode="out-in">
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
</template>
