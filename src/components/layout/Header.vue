<script setup lang="ts">
import UBreadcrumb from "@nuxt/ui/components/Breadcrumb.vue";
import UButton from "@nuxt/ui/components/Button.vue";
import { computed } from "vue";
import { useRoute } from "vue-router";

import { useAppStore } from "@/stores/app";
import { useAppearanceStore } from "@/stores/appearance";
import { useLayoutStore } from "@/stores/layout";

defineEmits<{
  "open-command": [];
}>();

const route = useRoute();
const app = useAppStore();
const appearance = useAppearanceStore();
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
const headerClass = computed<string>(() => (layout.headerStyle === "glass" ? "glass-header" : "bg-default"));
</script>

<template>
  <header
    :class="[
      'sticky top-0 z-10 flex h-(--ui-header-height) shrink-0 items-center gap-2 border-b border-default px-3',
      headerClass,
    ]"
  >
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
      <UButton
        icon="i-lucide-sliders-horizontal"
        color="neutral"
        variant="ghost"
        square
        aria-label="外观与布局"
        title="外观与布局"
        @click="appearance.setPanelOpen(true)"
      />
    </div>
  </header>
</template>
