<script setup lang="ts">
import { computed } from "vue";

import SegmentedControl from "@/components/appearance/SegmentedControl.vue";
import TokenSlider from "@/components/appearance/TokenSlider.vue";
import {
  COLLAPSIBLE_OPTIONS,
  CONTENT_PADDING_OPTIONS,
  CONTENT_WIDTH_OPTIONS,
  HEADER_HEIGHT_OPTIONS,
  HEADER_STYLE_OPTIONS,
  LAYOUT_SCALE_OPTIONS,
  LAYOUT_SCALE_PRESETS,
  SHELL_LAYOUT_OPTIONS,
  SIDE_OPTIONS,
  MENU_DISPLAY_OPTIONS,
  STICKY_HEADER_OPTIONS,
  VARIANT_OPTIONS,
} from "@/lib/layout-options";
import { useAppearanceStore } from "@/stores/appearance";
import { useLayoutStore } from "@/stores/layout";

import type { LayoutScale } from "@/lib/layout-options";

const appearance = useAppearanceStore();
const layout = useLayoutStore();

type ScaleSelection = LayoutScale | "custom";

const currentScale = computed<ScaleSelection>(() => {
  const preset = LAYOUT_SCALE_PRESETS.find(
    (item) =>
      item.width === layout.width
      && item.headerHeight === layout.headerHeight
      && item.contentPadding === layout.contentPadding
      && item.density === appearance.density,
  );
  return preset?.value ?? "custom";
});

const applyScale = (value: ScaleSelection): void => {
  if (value === "custom") return;
  const preset = LAYOUT_SCALE_PRESETS.find((item) => item.value === value);
  if (preset === undefined) return;
  layout.setWidth(preset.width);
  layout.setHeaderHeight(preset.headerHeight);
  layout.setContentPadding(preset.contentPadding);
  appearance.setDensity(preset.density);
};

const stickyHeaderValue = computed<"fixed" | "scroll">(() => (layout.stickyHeader ? "fixed" : "scroll"));

const setStickyHeader = (value: "fixed" | "scroll"): void => {
  layout.setStickyHeader(value === "fixed");
};
</script>

<template>
  <div class="flex flex-col gap-5">
    <section class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <div class="flex items-center gap-2">
        <h3 class="text-muted text-xs font-semibold">界面尺度</h3>
        <span v-if="currentScale === 'custom'" class="text-muted text-[11px]">自定义</span>
      </div>
      <SegmentedControl :model-value="currentScale" :options="LAYOUT_SCALE_OPTIONS" @update:model-value="applyScale" />
    </section>

    <section class="space-y-3">
      <h3 class="text-muted text-xs font-semibold">外壳</h3>
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <p class="text-muted shrink-0 text-xs">布局</p>
        <SegmentedControl
          :model-value="layout.shellLayout"
          :options="SHELL_LAYOUT_OPTIONS"
          @update:model-value="layout.setShellLayout"
        />
      </div>
      <TokenSlider
        v-if="layout.shellLayout === 'floating'"
        label="间隙"
        :display="`${layout.floatingGap} rem`"
        :model-value="layout.floatingGap"
        :min="0.5"
        :max="2"
        :step="0.25"
        @update:model-value="layout.setFloatingGap"
      />
    </section>

    <section class="space-y-3">
      <h3 class="text-muted text-xs font-semibold">顶栏</h3>
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <p class="text-muted shrink-0 text-xs">材质</p>
        <SegmentedControl
          :model-value="layout.headerStyle"
          :options="HEADER_STYLE_OPTIONS"
          @update:model-value="layout.setHeaderStyle"
        />
      </div>
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <p class="text-muted shrink-0 text-xs">高度</p>
        <SegmentedControl
          :model-value="layout.headerHeight"
          :options="HEADER_HEIGHT_OPTIONS"
          @update:model-value="layout.setHeaderHeight"
        />
      </div>
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <p class="text-muted shrink-0 text-xs">滚动行为</p>
        <SegmentedControl
          :model-value="stickyHeaderValue"
          :options="STICKY_HEADER_OPTIONS"
          @update:model-value="setStickyHeader"
        />
      </div>
    </section>

    <section class="space-y-3">
      <h3 class="text-muted text-xs font-semibold">侧边栏</h3>
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <p class="text-muted shrink-0 text-xs">位置</p>
        <SegmentedControl :model-value="layout.side" :options="SIDE_OPTIONS" @update:model-value="layout.setSide" />
      </div>
      <div
        v-if="layout.shellLayout !== 'floating'"
        class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5"
      >
        <p class="text-muted shrink-0 text-xs">变体</p>
        <SegmentedControl
          :model-value="layout.variant"
          :options="VARIANT_OPTIONS"
          @update:model-value="layout.setVariant"
        />
      </div>
      <TokenSlider
        label="展开宽度"
        :display="`${layout.width} rem`"
        :model-value="layout.width"
        :min="14"
        :max="22"
        :step="0.25"
        @update:model-value="layout.setWidth"
      />
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <p class="text-muted shrink-0 text-xs">折叠方式</p>
        <SegmentedControl
          :model-value="layout.collapsible"
          :options="COLLAPSIBLE_OPTIONS"
          @update:model-value="layout.setCollapsible"
        />
      </div>
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <p class="text-muted shrink-0 text-xs">菜单项</p>
        <SegmentedControl
          :model-value="layout.menuDisplay"
          :options="MENU_DISPLAY_OPTIONS"
          @update:model-value="layout.setMenuDisplay"
        />
      </div>
    </section>

    <section class="space-y-3">
      <h3 class="text-muted text-xs font-semibold">内容区</h3>
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <p class="text-muted shrink-0 text-xs">宽度</p>
        <SegmentedControl
          :model-value="layout.contentWidth"
          :options="CONTENT_WIDTH_OPTIONS"
          @update:model-value="layout.setContentWidth"
        />
      </div>
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <p class="text-muted shrink-0 text-xs">内边距</p>
        <SegmentedControl
          :model-value="layout.contentPadding"
          :options="CONTENT_PADDING_OPTIONS"
          @update:model-value="layout.setContentPadding"
        />
      </div>
    </section>
  </div>
</template>
