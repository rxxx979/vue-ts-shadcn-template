<script setup lang="ts">
import UBreadcrumb from "@nuxt/ui/components/Breadcrumb.vue";
import UButton from "@nuxt/ui/components/Button.vue";
import UHeader from "@nuxt/ui/components/Header.vue";
import { computed } from "vue";
import { useRoute } from "vue-router";

import { useAppStore } from "@/stores/app";
import { useLayoutStore } from "@/stores/layout";

import NotificationMenu from "./NotificationMenu.vue";

defineEmits<{
  "open-command": [];
}>();

const route = useRoute();
const app = useAppStore();
const layout = useLayoutStore();

/**
 * 由已匹配路由的 meta.breadcrumb 组装面包屑
 */
const crumbs = computed(() => {
  const matched = route.matched
    .filter((record) => typeof record.meta.breadcrumb === "string")
    .map((record) => ({ label: String(record.meta.breadcrumb), path: record.path }));
  const chain = route.path === "/" ? matched : [{ label: "首页", path: "/" }, ...matched];

  return chain.map((item, index, list) => ({
    label: item.label,
    to: index === list.length - 1 ? undefined : item.path,
  }));
});

/**
 * 顶栏材质
 */
const headerClass = computed<string>(() =>
  layout.headerStyle === "glass" ? "" : "bg-default border-b border-default",
);
</script>

<template>
  <UHeader
    as="header"
    :toggle="false"
    :class="headerClass"
    :ui="{
      root: 'static top-auto z-auto flex h-(--ui-header-height) shrink-0 items-center border-0 bg-transparent backdrop-blur-none',
      container: 'mx-0 flex w-full max-w-none items-center gap-2 px-3 sm:px-3 lg:px-3',
      left: 'flex min-w-0 items-center gap-2',
      center: 'flex min-w-0 flex-1 items-center gap-2',
      right: 'ms-auto flex shrink-0 items-center gap-1',
    }"
  >
    <template #left>
      <UButton
        :icon="layout.side === 'right' ? 'i-lucide-panel-right' : 'i-lucide-panel-left'"
        color="neutral"
        variant="ghost"
        square
        aria-label="切换侧边栏"
        :aria-expanded="layout.open"
        @click="layout.setOpen(!layout.open)"
      />
      <UBreadcrumb v-if="app.showBreadcrumb && crumbs.length > 0" :items="crumbs" class="hidden sm:block" />
    </template>
    <template #right>
      <UButton
        icon="i-lucide-search"
        color="neutral"
        variant="ghost"
        square
        class="lg:hidden"
        aria-label="打开命令面板"
        @click="$emit('open-command')"
      />
      <NotificationMenu />
    </template>
  </UHeader>
</template>
