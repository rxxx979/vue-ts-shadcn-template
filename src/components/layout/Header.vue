<script setup lang="ts">
import UBreadcrumb from "@nuxt/ui/components/Breadcrumb.vue";
import UButton from "@nuxt/ui/components/Button.vue";
import { computed } from "vue";
import { useRoute } from "vue-router";

import { useAppStore } from "@/stores/app";
import { useLayoutStore } from "@/stores/layout";

import ColorModeMenu from "./ColorModeMenu.vue";

defineEmits<{
  "open-command": [];
}>();

const route = useRoute();
const app = useAppStore();
const layout = useLayoutStore();

/**
 * 由已匹配路由的 meta.breadcrumb 组装面包屑
 */
const crumbs = computed(() =>
  route.matched
    .filter((record) => typeof record.meta.breadcrumb === "string")
    .map((record, index, list) => ({
      label: String(record.meta.breadcrumb),
      to: index === list.length - 1 ? undefined : record.path,
    })),
);
</script>

<template>
  <header
    class="bg-default/75 sticky top-0 z-10 flex h-(--ui-header-height) shrink-0 items-center gap-2 border-b border-default px-3 backdrop-blur"
  >
    <UButton
      :icon="layout.side === 'right' ? 'i-lucide-panel-right' : 'i-lucide-panel-left'"
      color="neutral"
      variant="ghost"
      square
      aria-label="切换侧边栏"
      @click="layout.setOpen(!layout.open)"
    />
    <UBreadcrumb v-if="app.showBreadcrumb && crumbs.length > 0" :items="crumbs" class="hidden sm:block" />
    <div class="ms-auto flex items-center gap-1">
      <UButton
        icon="i-lucide-search"
        color="neutral"
        variant="ghost"
        square
        aria-label="打开命令面板"
        @click="$emit('open-command')"
      />
      <ColorModeMenu />
    </div>
  </header>
</template>
