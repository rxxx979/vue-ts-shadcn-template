<script setup lang="ts">
import UButton from "@nuxt/ui/components/Button.vue";
import UDashboardResizeHandle from "@nuxt/ui/components/DashboardResizeHandle.vue";
import USidebar from "@nuxt/ui/components/Sidebar.vue";
import UTooltip from "@nuxt/ui/components/Tooltip.vue";
import { computed, onBeforeUnmount, watch } from "vue";
import { RouterLink, useRoute } from "vue-router";

import { useAppStore } from "@/stores/app";
import { useLayoutStore } from "@/stores/layout";

import AccountMenu from "./AccountMenu.vue";
import NavMain from "./NavMain.vue";

const emit = defineEmits<{
  "open-command": [];
}>();

const route = useRoute();
const app = useAppStore();
const layout = useLayoutStore();
const effectiveVariant = computed(() => (layout.shellLayout === "floating" ? "floating" : layout.variant));

const sidebarUi = computed<Record<string, string>>(() => {
  const ui: Record<string, string> = { footer: "p-0" };
  if (effectiveVariant.value === "inset") {
    ui.container = "bg-elevated/40 py-0";
    ui.rail = "inset-y-0";
  }
  if (effectiveVariant.value === "floating") {
    ui.inner = layout.headerStyle === "glass" ? "bg-default/70 backdrop-blur-xl" : "bg-default";
  }
  if (effectiveVariant.value === "sidebar" && layout.headerStyle === "glass") {
    ui.container = "bg-default/60";
  }
  return ui;
});

const sidebarStyle = computed<Record<string, string>>(() => {
  return { "--sidebar-width": `${layout.width}rem` };
});

const WIDTH_STEP = 0.25;
let dragPointerId: number | null = null;
let dragStartX = 0;
let dragStartWidth = 0;
let dragMoved = false;
let suppressRailClick = false;
let clickResetTimer: ReturnType<typeof setTimeout> | undefined;
let previousUserSelect = "";

const setWidth = (value: number): void => {
  layout.setWidth(Math.round(value / WIDTH_STEP) * WIDTH_STEP);
};

const rootFontSize = (): number => {
  const value = getComputedStyle(document.documentElement).fontSize.replace(/px$/, "");
  return Number(value) || 16;
};

const onResizePointerMove = (event: PointerEvent): void => {
  if (event.pointerId !== dragPointerId) return;
  const deltaX = event.clientX - dragStartX;
  if (!dragMoved && Math.abs(deltaX) < 3) return;
  dragMoved = true;
  event.preventDefault();
  const direction = layout.side === "right" ? -1 : 1;
  setWidth(dragStartWidth + (direction * deltaX) / rootFontSize());
};

const stopResizeTracking = (): void => {
  globalThis.removeEventListener("pointermove", onResizePointerMove);
  globalThis.removeEventListener("pointerup", onResizePointerUp);
  globalThis.removeEventListener("pointercancel", onResizePointerUp);
  dragPointerId = null;
  document.body.style.userSelect = previousUserSelect;
};

const onResizePointerUp = (event: PointerEvent): void => {
  if (event.pointerId !== dragPointerId) return;
  if (dragMoved) {
    suppressRailClick = true;
    if (clickResetTimer !== undefined) clearTimeout(clickResetTimer);
    clickResetTimer = globalThis.setTimeout(() => {
      suppressRailClick = false;
      clickResetTimer = undefined;
    }, 0);
  }
  stopResizeTracking();
};

const onResizePointerDown = (event: PointerEvent): void => {
  if (event.button !== 0 || !layout.open || dragPointerId !== null) return;
  dragPointerId = event.pointerId;
  dragStartX = event.clientX;
  dragStartWidth = layout.width;
  dragMoved = false;
  previousUserSelect = document.body.style.userSelect;
  document.body.style.userSelect = "none";
  globalThis.addEventListener("pointermove", onResizePointerMove);
  globalThis.addEventListener("pointerup", onResizePointerUp);
  globalThis.addEventListener("pointercancel", onResizePointerUp);
};

const onRailClick = (): void => {
  if (suppressRailClick) {
    suppressRailClick = false;
    return;
  }
  layout.setOpen(!layout.open);
};

const onRailKeydown = (event: KeyboardEvent): void => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  const direction = event.key === "ArrowRight" ? 1 : -1;
  setWidth(layout.width + (layout.side === "right" ? -direction : direction) * 0.5);
};

const sidebarOpen = computed<boolean>({
  get: () => layout.open,
  set: (value) => {
    layout.setOpen(value);
  },
});

/**
 * 手机视图下收起抽屉
 */
const closeMobileSidebar = (): void => {
  if (globalThis.innerWidth < 1024) layout.setOpen(false);
};

/**
 * 手机视图下先收起抽屉，再打开命令面板
 */
const onSearchClick = (): void => {
  closeMobileSidebar();
  emit("open-command");
};

watch(
  () => route.path,
  () => {
    if (globalThis.innerWidth < 1024) layout.setOpen(false);
  },
);

onBeforeUnmount(() => {
  if (dragPointerId !== null) stopResizeTracking();
  if (clickResetTimer !== undefined) clearTimeout(clickResetTimer);
});
</script>

<template>
  <USidebar
    v-model:open="sidebarOpen"
    :side="layout.side"
    :variant="effectiveVariant"
    :collapsible="layout.collapsible"
    :style="sidebarStyle"
    :ui="sidebarUi"
    :menu="{ inset: effectiveVariant === 'floating' }"
    rail
  >
    <template #rail="{ state, ui }">
      <UDashboardResizeHandle
        as="button"
        type="button"
        data-slot="rail"
        :data-state="state"
        :class="
          ui.rail({
            class:
              'cursor-ew-resize data-[state=collapsed]:cursor-pointer focus-visible:outline-primary/50 focus-visible:outline-2 focus-visible:outline-offset-2',
          })
        "
        :aria-label="state === 'collapsed' ? '展开侧边栏' : '调整侧边栏宽度'"
        aria-orientation="vertical"
        :aria-valuemin="14"
        :aria-valuemax="22"
        :aria-valuenow="layout.width"
        :aria-valuetext="`${layout.width} rem`"
        :title="state === 'collapsed' ? '展开侧边栏' : '拖动调整宽度，点击折叠'"
        @pointerdown="onResizePointerDown"
        @click="onRailClick"
        @keydown="onRailKeydown"
      />
    </template>

    <template #header="{ state, close }">
      <RouterLink
        to="/"
        class="flex min-w-0 flex-1 items-center gap-3"
        :aria-label="state === 'collapsed' ? app.appName : undefined"
        @click="closeMobileSidebar"
      >
        <span
          class="bg-primary text-inverted flex size-8 shrink-0 items-center justify-center rounded-[10px]"
          aria-hidden="true"
        >
          <span class="grid grid-cols-2 gap-[3px]">
            <span class="size-[5px] rounded-[1px] bg-current" />
            <span class="size-[5px] rounded-[1px] bg-current opacity-45" />
            <span class="size-[5px] rounded-[1px] bg-current opacity-45" />
            <span class="size-[5px] rounded-[1px] bg-current" />
          </span>
        </span>
        <span v-if="state !== 'collapsed'" class="min-w-0">
          <span class="text-highlighted block truncate text-sm leading-5 font-semibold">{{ app.appName }}</span>
          <span v-if="app.appTagline" class="text-muted block truncate text-[11px] leading-4">
            {{ app.appTagline }}
          </span>
        </span>
      </RouterLink>
      <UButton
        icon="i-lucide-x"
        color="neutral"
        variant="ghost"
        square
        class="lg:hidden"
        aria-label="关闭侧边栏"
        @click="close"
      />
    </template>

    <template #default="{ state }">
      <UTooltip :text="'搜索'" :disabled="state !== 'collapsed'" :content="{ side: 'right' }">
        <UButton
          icon="i-lucide-search"
          :label="state === 'collapsed' ? undefined : '搜索'"
          color="neutral"
          :variant="state === 'collapsed' ? 'ghost' : 'soft'"
          :square="state === 'collapsed'"
          :block="state !== 'collapsed'"
          :class="state !== 'collapsed' ? 'justify-start' : ''"
          aria-label="搜索"
          @click="onSearchClick"
        />
      </UTooltip>
      <div @click="closeMobileSidebar">
        <NavMain :collapsed="state === 'collapsed'" />
      </div>
    </template>

    <template #footer="{ state }">
      <AccountMenu class="w-full" :collapsed="state === 'collapsed'" />
    </template>
  </USidebar>
</template>
