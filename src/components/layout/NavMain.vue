<script setup lang="ts">
import UNavigationMenu from "@nuxt/ui/components/NavigationMenu.vue";
import { computed } from "vue";
import { useRoute } from "vue-router";

import { navigationSections } from "@/router/navigation";

const { collapsed = false } = defineProps<{
  /**
   * 侧边栏是否处于图标折叠状态
   */
  collapsed?: boolean;
}>();

const route = useRoute();

const sections = computed(() =>
  navigationSections.map((section) => ({
    label: section.label,
    items: section.items.map((entry) => ({
      label: entry.title,
      icon: entry.icon,
      to: entry.path,
      active: route.path === entry.path,
    })),
  })),
);
</script>

<template>
  <div class="flex flex-col gap-4">
    <section v-for="(section, index) in sections" :key="section.label ?? index">
      <p v-if="section.label && !collapsed" class="text-muted px-2 pb-1 text-xs font-medium">
        {{ section.label }}
      </p>
      <UNavigationMenu
        :items="section.items"
        orientation="vertical"
        :collapsed="collapsed"
        tooltip
        highlight
        :ui="{ link: 'p-1.5 overflow-hidden' }"
      />
    </section>
  </div>
</template>
