<script setup lang="ts">
import SegmentedControl from "@/components/appearance/SegmentedControl.vue";
import TokenSlider from "@/components/appearance/TokenSlider.vue";
import {
  COLLAPSIBLE_OPTIONS,
  CONTENT_PADDING_OPTIONS,
  CONTENT_WIDTH_OPTIONS,
  HEADER_HEIGHT_OPTIONS,
  HEADER_STYLE_OPTIONS,
  PATTERN_OPTIONS,
  SIDE_OPTIONS,
  MENU_DISPLAY_OPTIONS,
  VARIANT_OPTIONS,
} from "@/lib/layout-options";
import { useLayoutStore } from "@/stores/layout";

const layout = useLayoutStore();
</script>

<template>
  <div class="flex flex-col gap-7">
    <section class="space-y-5">
      <h3 class="text-muted text-xs font-semibold">侧边栏</h3>
      <div class="space-y-2">
        <p class="text-muted text-xs">位置</p>
        <SegmentedControl :model-value="layout.side" :options="SIDE_OPTIONS" @update:model-value="layout.setSide" />
      </div>
      <div class="space-y-2">
        <p class="text-muted text-xs">变体</p>
        <SegmentedControl
          :model-value="layout.variant"
          :options="VARIANT_OPTIONS"
          @update:model-value="layout.setVariant"
        />
      </div>
      <div class="space-y-2">
        <p class="text-muted text-xs">折叠方式</p>
        <SegmentedControl
          :model-value="layout.collapsible"
          :options="COLLAPSIBLE_OPTIONS"
          @update:model-value="layout.setCollapsible"
        />
      </div>
      <div class="space-y-2">
        <p class="text-muted text-xs">菜单项</p>
        <SegmentedControl
          :model-value="layout.menuDisplay"
          :options="MENU_DISPLAY_OPTIONS"
          @update:model-value="layout.setMenuDisplay"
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
      <TokenSlider
        v-if="layout.variant === 'floating'"
        label="浮动间距"
        :display="`${layout.floatingGap} rem`"
        :model-value="layout.floatingGap"
        :min="0.5"
        :max="2"
        :step="0.25"
        @update:model-value="layout.setFloatingGap"
      />
    </section>

    <section class="space-y-5">
      <h3 class="text-muted text-xs font-semibold">内容区</h3>
      <div class="space-y-2">
        <p class="text-muted text-xs">宽度</p>
        <SegmentedControl
          :model-value="layout.contentWidth"
          :options="CONTENT_WIDTH_OPTIONS"
          @update:model-value="layout.setContentWidth"
        />
      </div>
      <div class="space-y-2">
        <p class="text-muted text-xs">内边距</p>
        <SegmentedControl
          :model-value="layout.contentPadding"
          :options="CONTENT_PADDING_OPTIONS"
          @update:model-value="layout.setContentPadding"
        />
      </div>
      <div class="space-y-2">
        <p class="text-muted text-xs">背景纹理</p>
        <SegmentedControl
          :model-value="layout.pattern"
          :options="PATTERN_OPTIONS"
          @update:model-value="layout.setPattern"
        />
      </div>
    </section>

    <section class="space-y-5">
      <h3 class="text-muted text-xs font-semibold">顶栏</h3>
      <div class="space-y-2">
        <p class="text-muted text-xs">材质</p>
        <SegmentedControl
          :model-value="layout.headerStyle"
          :options="HEADER_STYLE_OPTIONS"
          @update:model-value="layout.setHeaderStyle"
        />
      </div>
      <div class="space-y-2">
        <p class="text-muted text-xs">高度</p>
        <SegmentedControl
          :model-value="layout.headerHeight"
          :options="HEADER_HEIGHT_OPTIONS"
          @update:model-value="layout.setHeaderHeight"
        />
      </div>
    </section>
  </div>
</template>
