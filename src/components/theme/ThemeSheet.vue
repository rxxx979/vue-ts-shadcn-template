<script setup lang="ts">
import { computed } from "vue";

import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useThemeStore } from "@/stores/theme";

import ThemePanel from "./ThemePanel.vue";

const theme = useThemeStore();

/**
 * 抽屉开关：与主题 store 中的面板状态双向绑定
 */
const panelOpen = computed<boolean>({
  get: () => theme.panelOpen,
  set: (value) => {
    theme.setPanelOpen(value);
  },
});
</script>

<template>
  <Sheet v-model:open="panelOpen">
    <SheetContent side="right" class="w-full sm:max-w-md">
      <SheetHeader>
        <SheetTitle>外观与布局</SheetTitle>
        <SheetDescription>
          品牌、配色、排版、动效与侧边栏实时生效，配置保存在本地。按 ⌥⌘T 可随时打开。
        </SheetDescription>
      </SheetHeader>
      <ThemePanel />
    </SheetContent>
  </Sheet>
</template>
