<script setup lang="ts">
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import AppearancePanel from "./panels/AppearancePanel.vue";
import GeneralPanel from "./panels/GeneralPanel.vue";
import LayoutPanel from "./panels/LayoutPanel.vue";

/**
 * 面板标签页
 */
const TABS: ReadonlyArray<{ readonly value: string; readonly label: string }> = [
  { value: "appearance", label: "外观" },
  { value: "layout", label: "布局" },
  { value: "general", label: "通用" },
];
</script>

<template>
  <Tabs defaultValue="appearance" class="flex min-h-0 flex-1 flex-col">
    <TabsList class="w-full shrink-0">
      <TabsTrigger v-for="tab in TABS" :key="tab.value" :value="tab.value">
        {{ tab.label }}
      </TabsTrigger>
    </TabsList>
    <TabsContent value="appearance" class="min-h-0 overflow-y-auto px-4 py-4">
      <AppearancePanel />
    </TabsContent>
    <TabsContent value="layout" class="min-h-0 overflow-y-auto px-4 py-4">
      <LayoutPanel />
    </TabsContent>
    <TabsContent value="general" class="min-h-0 overflow-y-auto px-4 py-4">
      <GeneralPanel />
    </TabsContent>
  </Tabs>
</template>
