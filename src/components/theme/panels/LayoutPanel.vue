<script setup lang="ts">
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useAppStore } from "@/stores/app";
import { useLayoutStore } from "@/stores/layout";

import type {
  BackgroundPattern,
  ContentPadding,
  ContentWidth,
  HeaderHeight,
  HeaderStyle,
  SidebarCollapsible,
  SidebarSide,
  SidebarVariant,
} from "@/stores/layout";

const layout = useLayoutStore();
const app = useAppStore();

/**
 * 侧边栏位置
 */
const SIDES: ReadonlyArray<{ readonly value: SidebarSide; readonly label: string }> = [
  { value: "left", label: "左侧" },
  { value: "right", label: "右侧" },
];

/**
 * 侧边栏变体
 */
const VARIANTS: ReadonlyArray<{ readonly value: SidebarVariant; readonly label: string }> = [
  { value: "inset", label: "内嵌" },
  { value: "floating", label: "浮动" },
  { value: "sidebar", label: "标准" },
];

/**
 * 折叠方式
 */
const COLLAPSIBLES: ReadonlyArray<{ readonly value: SidebarCollapsible; readonly label: string }> = [
  { value: "icon", label: "图标" },
  { value: "offcanvas", label: "抽屉" },
];

/**
 * 内容宽度
 */
const WIDTHS: ReadonlyArray<{ readonly value: ContentWidth; readonly label: string }> = [
  { value: "fluid", label: "流式" },
  { value: "boxed", label: "盒式" },
];

/**
 * 内容区内边距选项
 */
const CONTENT_PADDINGS: ReadonlyArray<{ readonly value: ContentPadding; readonly label: string }> = [
  { value: "none", label: "无内边距" },
  { value: "normal", label: "常规内边距" },
  { value: "wide", label: "宽内边距" },
];

/**
 * 背景纹理
 */
const PATTERNS: ReadonlyArray<{ readonly value: BackgroundPattern; readonly label: string }> = [
  { value: "none", label: "无" },
  { value: "dots", label: "点阵" },
  { value: "grid", label: "网格" },
];

/**
 * 顶栏材质
 */
const HEADERS: ReadonlyArray<{ readonly value: HeaderStyle; readonly label: string }> = [
  { value: "glass", label: "毛玻璃" },
  { value: "solid", label: "纯色" },
];

/**
 * 顶栏高度选项
 */
const HEADER_HEIGHTS: ReadonlyArray<{ readonly value: HeaderHeight; readonly label: string }> = [
  { value: "standard", label: "标准" },
  { value: "compact", label: "紧凑" },
];

/**
 * 设置侧边栏位置
 *
 * @param value - 分段控件回调值
 */
const onSideChange = (value: unknown): void => {
  if (value === "left" || value === "right") layout.setSide(value);
};

/**
 * 设置侧边栏变体
 *
 * @param value - 分段控件回调值
 */
const onVariantChange = (value: unknown): void => {
  if (value === "inset" || value === "floating" || value === "sidebar") layout.setVariant(value as SidebarVariant);
};

/**
 * 设置折叠方式
 *
 * @param value - 分段控件回调值
 */
const onCollapsibleChange = (value: unknown): void => {
  if (value === "icon" || value === "offcanvas") layout.setCollapsible(value);
};

/**
 * 设置内容区宽度
 *
 * @param value - 分段控件回调值
 */
const onContentWidthChange = (value: unknown): void => {
  if (value === "fluid" || value === "boxed") layout.setContentWidth(value);
};

/**
 * 设置内容区内边距
 *
 * @param value - 分段控件回调值
 */
const onContentPaddingChange = (value: unknown): void => {
  if (value === "none" || value === "normal" || value === "wide") layout.setContentPadding(value);
};

/**
 * 设置背景纹理
 *
 * @param value - 分段控件回调值
 */
const onPatternChange = (value: unknown): void => {
  if (value === "none" || value === "dots" || value === "grid") layout.setPattern(value as BackgroundPattern);
};

/**
 * 设置顶栏材质
 *
 * @param value - 分段控件回调值
 */
const onHeaderStyleChange = (value: unknown): void => {
  if (value === "glass" || value === "solid") layout.setHeaderStyle(value);
};

/**
 * 设置顶栏高度
 *
 * @param value - 分段控件回调值
 */
const onHeaderHeightChange = (value: unknown): void => {
  if (value === "standard" || value === "compact") layout.setHeaderHeight(value as HeaderHeight);
};

/**
 * 取滑块的首个数值
 *
 * @param value - 滑块回调值
 *
 * @returns 数值
 */
const first = (value: number[] | undefined): number => value?.[0] ?? 0;
</script>

<template>
  <div class="flex flex-col gap-6">
    <section class="space-y-4">
      <h3 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">侧边栏</h3>
      <div class="space-y-1.5">
        <div class="text-muted-foreground text-xs">位置</div>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          :spacing="1"
          :model-value="layout.side"
          class="w-full"
          @update:model-value="onSideChange"
        >
          <ToggleGroupItem v-for="item in SIDES" :key="item.value" :value="item.value" class="flex-1">
            {{ item.label }}
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div class="space-y-1.5">
        <div class="text-muted-foreground text-xs">变体</div>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          :spacing="1"
          :model-value="layout.variant"
          class="w-full"
          @update:model-value="onVariantChange"
        >
          <ToggleGroupItem v-for="item in VARIANTS" :key="item.value" :value="item.value" class="flex-1">
            {{ item.label }}
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div class="space-y-1.5">
        <div class="text-muted-foreground text-xs">折叠方式</div>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          :spacing="1"
          :model-value="layout.collapsible"
          class="w-full"
          @update:model-value="onCollapsibleChange"
        >
          <ToggleGroupItem v-for="item in COLLAPSIBLES" :key="item.value" :value="item.value" class="flex-1">
            {{ item.label }}
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div class="space-y-1.5">
        <div class="text-muted-foreground flex items-center justify-between text-xs">
          <span>展开宽度</span>
          <span class="tabular-nums">{{ layout.width }}rem</span>
        </div>
        <Slider
          :model-value="[layout.width]"
          :min="14"
          :max="22"
          :step="1"
          @update:model-value="(value) => layout.setWidth(first(value))"
        />
      </div>
    </section>

    <section class="space-y-4">
      <h3 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">内容区</h3>
      <div class="space-y-1.5">
        <div class="text-muted-foreground text-xs">宽度</div>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          :spacing="1"
          :model-value="layout.contentWidth"
          class="w-full"
          @update:model-value="onContentWidthChange"
        >
          <ToggleGroupItem v-for="item in WIDTHS" :key="item.value" :value="item.value" class="flex-1">
            {{ item.label }}
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div class="space-y-1.5">
        <div class="text-muted-foreground text-xs">内边距</div>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          :spacing="1"
          :model-value="layout.contentPadding"
          class="w-full"
          @update:model-value="onContentPaddingChange"
        >
          <ToggleGroupItem v-for="item in CONTENT_PADDINGS" :key="item.value" :value="item.value" class="flex-1">
            {{ item.label }}
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div class="space-y-1.5">
        <div class="text-muted-foreground text-xs">背景纹理</div>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          :spacing="1"
          :model-value="layout.pattern"
          class="w-full"
          @update:model-value="onPatternChange"
        >
          <ToggleGroupItem v-for="item in PATTERNS" :key="item.value" :value="item.value" class="flex-1">
            {{ item.label }}
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </section>

    <section class="space-y-4">
      <h3 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">顶栏</h3>
      <div class="space-y-1.5">
        <div class="text-muted-foreground text-xs">材质</div>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          :spacing="1"
          :model-value="layout.headerStyle"
          class="w-full"
          @update:model-value="onHeaderStyleChange"
        >
          <ToggleGroupItem v-for="item in HEADERS" :key="item.value" :value="item.value" class="flex-1">
            {{ item.label }}
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div class="space-y-1.5">
        <div class="text-muted-foreground text-xs">高度</div>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          :spacing="1"
          :model-value="layout.headerHeight"
          class="w-full"
          @update:model-value="onHeaderHeightChange"
        >
          <ToggleGroupItem v-for="item in HEADER_HEIGHTS" :key="item.value" :value="item.value" class="flex-1">
            {{ item.label }}
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </section>

    <section class="space-y-3">
      <h3 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">界面区块</h3>
      <div class="flex items-center justify-between">
        <Label for="breadcrumb">顶栏面包屑</Label>
        <Switch
          id="breadcrumb"
          :model-value="app.showBreadcrumb"
          @update:model-value="(value) => app.setShowBreadcrumb(Boolean(value))"
        />
      </div>
      <div class="flex items-center justify-between">
        <Label for="tabs">页面标签栏</Label>
        <Switch
          id="tabs"
          :model-value="app.showTabs"
          @update:model-value="(value) => app.setShowTabs(Boolean(value))"
        />
      </div>
      <div class="flex items-center justify-between">
        <Label for="footer">页面页脚</Label>
        <Switch
          id="footer"
          :model-value="app.showFooter"
          @update:model-value="(value) => app.setShowFooter(Boolean(value))"
        />
      </div>
      <div class="flex items-center justify-between">
        <Label for="sidebar-footer">侧边栏底部块</Label>
        <Switch
          id="sidebar-footer"
          :model-value="app.showSidebarFooter"
          @update:model-value="(value) => app.setShowSidebarFooter(Boolean(value))"
        />
      </div>
    </section>
  </div>
</template>
