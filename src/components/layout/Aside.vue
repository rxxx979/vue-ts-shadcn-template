<script setup lang="ts">
import UButton from "@nuxt/ui/components/Button.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import USidebar from "@nuxt/ui/components/Sidebar.vue";
import { computed, watch } from "vue";
import { RouterLink, useRoute } from "vue-router";

import { useAppStore } from "@/stores/app";
import { useLayoutStore } from "@/stores/layout";

import ColorModeMenu from "./ColorModeMenu.vue";
import NavMain from "./NavMain.vue";

defineEmits<{
  "open-command": [];
}>();

const route = useRoute();
const app = useAppStore();
const layout = useLayoutStore();

const sidebarOpen = computed<boolean>({
  get: () => layout.open,
  set: (value) => {
    layout.setOpen(value);
  },
});

watch(
  () => route.path,
  () => {
    if (globalThis.innerWidth < 1024) layout.setOpen(false);
  },
);
</script>

<template>
  <USidebar
    v-model:open="sidebarOpen"
    :side="layout.side"
    :variant="layout.variant"
    :collapsible="layout.collapsible"
    :style="{ '--sidebar-width': `${layout.width}rem` }"
    rail
  >
    <template #header="{ state }">
      <RouterLink to="/" class="flex min-w-0 items-center gap-2.5">
        <span class="bg-primary text-inverted flex size-8 shrink-0 items-center justify-center rounded-lg">
          <UIcon name="i-lucide-gallery-vertical-end" class="size-4" />
        </span>
        <span v-if="state !== 'collapsed'" class="min-w-0">
          <span class="text-highlighted block truncate text-sm font-semibold">{{ app.appName }}</span>
          <span v-if="app.appTagline" class="text-muted block truncate text-xs">{{ app.appTagline }}</span>
        </span>
      </RouterLink>
    </template>

    <template #default="{ state }">
      <UButton
        v-if="state !== 'collapsed'"
        color="neutral"
        variant="outline"
        icon="i-lucide-search"
        label="搜索"
        block
        @click="$emit('open-command')"
      />
      <UButton
        v-else
        color="neutral"
        variant="ghost"
        icon="i-lucide-search"
        square
        aria-label="搜索"
        @click="$emit('open-command')"
      />
      <NavMain :collapsed="state === 'collapsed'" />
    </template>

    <template #footer="{ state }">
      <ColorModeMenu class="w-full" :collapsed="state === 'collapsed'" />
    </template>
  </USidebar>
</template>
