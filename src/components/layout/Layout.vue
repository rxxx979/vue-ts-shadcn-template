<script setup lang="ts">
import { useEventListener } from "@vueuse/core";
import { computed } from "vue";

import AppearancePanel from "@/components/appearance/AppearancePanel.vue";
import { useShellCommand } from "@/composables/use-shell-command";
import { useAppStore } from "@/stores/app";
import { useAppearanceStore } from "@/stores/appearance";
import { useLayoutStore } from "@/stores/layout";

import Aside from "./Aside.vue";
import CommandPalette from "./CommandPalette.vue";
import Footer from "./Footer.vue";
import Header from "./Header.vue";
import Main from "./Main.vue";
import TabsBar from "./TabsBar.vue";

const layout = useLayoutStore();
const appearance = useAppearanceStore();
const app = useAppStore();
const { commandOpen, openCommand, toggleCommand } = useShellCommand();

/**
 * 壳层尺寸变量
 */
const shellStyle = computed<Record<string, string>>(() => ({
  "--ui-header-height": layout.headerHeight === "compact" ? "3.5rem" : "4rem",
  "--app-floating-gap": `${layout.floatingGap}rem`,
}));

useEventListener(globalThis, "keydown", (event: KeyboardEvent) => {
  if (!(event.metaKey || event.ctrlKey)) return;
  const key = event.key.toLowerCase();
  if (event.altKey && key === "t") {
    event.preventDefault();
    appearance.setPanelOpen(true);
    return;
  }
  if (key === "k") {
    event.preventDefault();
    toggleCommand();
  }
  if (key === "b") {
    event.preventDefault();
    layout.setOpen(!layout.open);
  }
});
</script>

<template>
  <a
    href="#main-content"
    class="sr-only focus:not-sr-only focus:bg-default focus:text-highlighted focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:px-3 focus:py-2 focus:text-sm focus:shadow-md"
  >
    跳到主要内容
  </a>
  <div
    class="flex h-svh min-h-0 overflow-hidden"
    :class="layout.side === 'right' ? 'flex-row-reverse' : ''"
    :style="shellStyle"
    :data-pattern="layout.variant === 'floating' ? layout.pattern : 'none'"
  >
    <Aside @open-command="openCommand" />
    <div
      class="flex min-w-0 flex-1 flex-col overflow-hidden"
      :class="layout.variant === 'floating' ? '' : 'bg-default'"
    >
      <Header @open-command="openCommand" />
      <TabsBar v-if="app.showTabs" />
      <Main />
      <Footer v-if="app.showFooter" />
    </div>
  </div>
  <CommandPalette v-model:open="commandOpen" />
  <AppearancePanel />
</template>
