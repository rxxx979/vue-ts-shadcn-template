<script setup lang="ts">
import { useEventListener } from "@vueuse/core";
import { computed, ref } from "vue";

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
 * 打开命令面板
 */
const openCommand = (): void => {
  commandOpen.value = true;
};

/**
 * 内容区：内嵌变体时由 USidebar 的 peer 状态驱动圆角与边距
 */
const contentClass = computed<string[]>(() => {
  const classes: string[] = ["bg-default flex min-w-0 flex-1 flex-col overflow-hidden"];
  if (layout.variant !== "inset") return classes;
  classes.push(
    "peer-data-[variant=inset]:m-4 peer-data-[variant=inset]:rounded-xl peer-data-[variant=inset]:shadow-sm peer-data-[variant=inset]:ring peer-data-[variant=inset]:ring-default",
    layout.side === "left"
      ? "lg:peer-data-[variant=inset]:not-peer-data-[collapsible=offcanvas]:ms-0"
      : "lg:peer-data-[variant=inset]:not-peer-data-[collapsible=offcanvas]:me-0",
  );
  return classes;
});

useEventListener(globalThis, "keydown", (event: KeyboardEvent) => {
  if (!(event.metaKey || event.ctrlKey)) return;
  const key = event.key.toLowerCase();
  if (key === "k") {
    event.preventDefault();
    commandOpen.value = !commandOpen.value;
  }
  if (key === "b") {
    event.preventDefault();
    layout.setOpen(!layout.open);
  }
});
</script>

<template>
  <div class="flex h-svh min-h-0 overflow-hidden" :class="layout.side === 'right' ? 'flex-row-reverse' : ''">
    <Aside @open-command="openCommand" />
    <div :class="contentClass">
      <Header @open-command="openCommand" />
      <TabsBar v-if="app.showTabs" />
      <Main />
      <Footer v-if="app.showFooter" />
    </div>
  </div>
  <CommandPalette v-model:open="commandOpen" />
</template>
