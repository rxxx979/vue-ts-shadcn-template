<script setup lang="ts">
import UBreadcrumb from "@nuxt/ui/components/Breadcrumb.vue";
import UButton from "@nuxt/ui/components/Button.vue";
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
  <header :class="['flex h-(--ui-header-height) shrink-0 items-center gap-2 px-3', headerClass]">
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
    <div class="ms-auto flex items-center gap-1">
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
    </div>
  </header>
</template>
