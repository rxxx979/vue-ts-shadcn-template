<script setup lang="ts">
import { computed, ref } from "vue";

import ThemeSheet from "@/components/theme/ThemeSheet.vue";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAppStore } from "@/stores/app";
import { useLayoutStore } from "@/stores/layout";

import Aside from "./Aside.vue";
import CommandPalette from "./CommandPalette.vue";
import Footer from "./Footer.vue";
import Header from "./Header.vue";
import Main from "./Main.vue";
import TabsBar from "./TabsBar.vue";

const layout = useLayoutStore();
const app = useAppStore();
const commandOpen = ref<boolean>(false);

/**
 * 侧边栏展开状态：与布局 store 双向绑定
 */
const sidebarOpen = computed<boolean>({
  get: () => layout.open,
  set: (value) => {
    layout.setOpen(value);
  },
});

/**
 * 壳层尺寸变量
 */
const shellStyle = computed<Record<string, string>>(() => ({
  "--sidebar-width": `${layout.width}rem`,
  "--header-height": layout.headerHeight === "compact" ? "calc(var(--spacing) * 10)" : "calc(var(--spacing) * 12)",
  "--footer-height": app.showFooter ? "calc(var(--spacing) * 8)" : "0px",
}));

/**
 * 右侧停靠且内嵌变体时，显式补齐 inset 间距
 */
const insetClass = computed<string>(() =>
  layout.side === "right" && layout.variant === "inset" ? "md:m-2 md:mr-0" : "",
);

/**
 * 打开命令面板
 */
const openCommand = (): void => {
  commandOpen.value = true;
};
</script>

<template>
  <TooltipProvider>
    <SidebarProvider v-model:open="sidebarOpen" class="h-svh min-h-0 overflow-hidden" :style="shellStyle">
      <Aside v-if="layout.side === 'left'" @open-command="openCommand" />
      <SidebarInset :class="['min-h-0 overflow-hidden', insetClass]">
        <Header @open-command="openCommand" />
        <TabsBar v-if="app.showTabs" />
        <Main />
        <Footer v-if="app.showFooter" />
      </SidebarInset>
      <Aside v-if="layout.side === 'right'" @open-command="openCommand" />
    </SidebarProvider>
    <CommandPalette v-model:open="commandOpen" />
    <ThemeSheet />
  </TooltipProvider>
</template>
