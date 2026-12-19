<script setup lang="ts">
import USlideover from "@nuxt/ui/components/Slideover.vue";
import UTabs from "@nuxt/ui/components/Tabs.vue";
import { computed, ref } from "vue";

import AppearanceTab from "@/components/appearance/AppearanceTab.vue";
import GeneralTab from "@/components/appearance/GeneralTab.vue";
import LayoutTab from "@/components/appearance/LayoutTab.vue";
import { useAppearanceStore } from "@/stores/appearance";

const appearance = useAppearanceStore();

const open = computed<boolean>({
  get: () => appearance.panelOpen,
  set: (value) => {
    appearance.setPanelOpen(value);
  },
});

const activeTab = ref<string | number>("appearance");

const TABS: Array<{ label: string; value: string }> = [
  { label: "外观", value: "appearance" },
  { label: "布局", value: "layout" },
  { label: "通用", value: "general" },
];
</script>

<template>
  <USlideover v-model:open="open" title="外观与布局" :ui="{ content: 'sm:max-w-md', body: 'flex-1 overflow-y-auto' }">
    <template #body>
      <UTabs v-model="activeTab" :items="TABS" :content="false" color="neutral" class="mb-6 w-full" />
      <AppearanceTab v-if="activeTab === 'appearance'" />
      <LayoutTab v-else-if="activeTab === 'layout'" />
      <GeneralTab v-else />
    </template>
  </USlideover>
</template>
