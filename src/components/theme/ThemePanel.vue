<script setup lang="ts">
import { Check, Copy, RotateCcw } from "@lucide/vue";
import { computed, ref } from "vue";

import TintControls from "@/components/theme/TintControls.vue";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  FONT_OPTIONS,
  MOTION_EASING_OPTIONS,
  PRESETS,
  PRIMARY_MAX_CHROMA,
  STYLE_PRESETS,
  getPreset,
} from "@/lib/theme";
import { useAppStore } from "@/stores/app";
import { useLayoutStore } from "@/stores/layout";
import { useThemeStore } from "@/stores/theme";

import type {
  MotionEasing,
  PageTransition,
  ThemeFont,
  ThemeMode,
  ThemePresetId,
  ThemeStyleId,
  ThemeTint,
} from "@/lib/theme";
import type {
  BackgroundPattern,
  ContentWidth,
  HeaderStyle,
  SidebarCollapsible,
  SidebarSide,
  SidebarVariant,
} from "@/stores/layout";

const theme = useThemeStore();
const layout = useLayoutStore();
const app = useAppStore();

/**
 * 模式选项
 */
const MODES: ReadonlyArray<{ readonly value: ThemeMode; readonly label: string }> = [
  { value: "light", label: "浅色" },
  { value: "dark", label: "深色" },
  { value: "system", label: "系统" },
];

/**
 * 页面入场选项
 */
const TRANSITIONS: ReadonlyArray<{ readonly value: PageTransition; readonly label: string }> = [
  { value: "fade", label: "淡入" },
  { value: "slide", label: "上浮" },
  { value: "scale", label: "缩放" },
  { value: "none", label: "无" },
];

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
 * 顶栏材质
 */
const HEADERS: ReadonlyArray<{ readonly value: HeaderStyle; readonly label: string }> = [
  { value: "glass", label: "毛玻璃" },
  { value: "solid", label: "纯色" },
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
 * 当前色板（自定义品牌色时不选中）
 */
const activePreset = computed<string>(() => (theme.primary === null ? theme.preset : ""));

/**
 * 自定义品牌色的当前色相与强度（未自定义时回落到色板值）
 */
const primaryHue = computed<number>(() => theme.primary?.hue ?? getPreset(theme.preset).hue);
const primaryStrength = computed<number>(
  () => theme.primary?.strength ?? getPreset(theme.preset).chroma / PRIMARY_MAX_CHROMA,
);

const copyState = ref<"idle" | "done">("idle");
const importOpen = ref<boolean>(false);
const importText = ref<string>("");

/**
 * 设置自定义品牌色
 *
 * @param next - 新的品牌色
 */
const setPrimaryTint = (next: ThemeTint): void => {
  theme.setPrimary(next);
};

/**
 * 应用界面色调
 *
 * @param next - 新的色调
 */
const setSurfaceTint = (next: ThemeTint): void => {
  theme.setSurface(next);
};

/**
 * 应用强调色
 *
 * @param next - 新的色调
 */
const setAccentTint = (next: ThemeTint): void => {
  theme.setAccent(next);
};

/**
 * 导出当前完整配置
 */
const exportConfig = computed<string>(() =>
  JSON.stringify(
    {
      theme: {
        mode: theme.mode,
        preset: theme.preset,
        primary: theme.primary,
        surface: theme.surface,
        accent: theme.accent,
        radius: theme.radius,
        border: theme.border,
        font: theme.font,
        fontSize: theme.fontSize,
        motion: theme.motion,
        pageTransition: theme.pageTransition,
        motionDuration: theme.motionDuration,
        motionEasing: theme.motionEasing,
      },
      layout: {
        side: layout.side,
        variant: layout.variant,
        collapsible: layout.collapsible,
        width: layout.width,
        contentWidth: layout.contentWidth,
        headerStyle: layout.headerStyle,
        pattern: layout.pattern,
      },
      app: {
        appName: app.appName,
        appTagline: app.appTagline,
        showBreadcrumb: app.showBreadcrumb,
        showFooter: app.showFooter,
        showSidebarFooter: app.showSidebarFooter,
      },
    },
    null,
    2,
  ),
);

/**
 * 复制配置到剪贴板
 */
const copyConfig = async (): Promise<void> => {
  try {
    await navigator.clipboard.writeText(exportConfig.value);
    copyState.value = "done";
    globalThis.setTimeout(() => {
      copyState.value = "idle";
    }, 1500);
  } catch {
    copyState.value = "idle";
  }
};

/**
 * 导入配置：分别交给三个 store 校验补全
 */
const importConfig = (): void => {
  try {
    const parsed: unknown = JSON.parse(importText.value);
    if (typeof parsed !== "object" || parsed === null) return;
    const payload = parsed as { theme?: unknown; layout?: unknown; app?: unknown };
    theme.importConfig(payload.theme);
    layout.importConfig(payload.layout);
    app.importConfig(payload.app);
    importOpen.value = false;
  } catch {
    // 非法 JSON 时保留对话框，等待用户修正
  }
};

/**
 * 取滑块的首个数值
 *
 * @param value - 滑块回调值
 *
 * @returns 数值
 */
const first = (value: number[] | undefined): number => value?.[0] ?? 0;

/**
 * 设置色板
 *
 * @param preset - 色板标识
 */
const pickPreset = (preset: ThemePresetId): void => {
  theme.setPreset(preset);
};

/**
 * 应用一键风格
 *
 * @param style - 风格标识
 */
const pickStyle = (style: ThemeStyleId): void => {
  theme.applyStyle(style);
};
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 py-4">
    <section class="space-y-3">
      <h3 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">品牌</h3>
      <div class="space-y-1.5">
        <Label for="app-name">应用名称</Label>
        <Input
          id="app-name"
          :model-value="app.appName"
          :maxlength="40"
          @update:model-value="app.setAppName(String($event))"
        />
      </div>
      <div class="space-y-1.5">
        <Label for="app-tagline">副标题</Label>
        <Input
          id="app-tagline"
          :model-value="app.appTagline"
          :maxlength="60"
          placeholder="留空则隐藏"
          @update:model-value="app.setAppTagline(String($event))"
        />
      </div>
    </section>

    <section class="space-y-3">
      <h3 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">外观</h3>
      <div class="flex flex-wrap gap-1.5">
        <Button
          v-for="mode in MODES"
          :key="mode.value"
          size="sm"
          :variant="theme.mode === mode.value ? 'default' : 'outline'"
          @click="theme.setMode(mode.value)"
        >
          {{ mode.label }}
        </Button>
      </div>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="preset in PRESETS"
          :key="preset.id"
          type="button"
          :title="preset.label"
          :aria-label="preset.label"
          :class="[
            'ring-offset-background size-6 rounded-full ring-1 transition-transform hover:scale-110',
            activePreset === preset.id ? 'ring-foreground ring-2 ring-offset-2' : 'ring-foreground/15',
          ]"
          :style="{ backgroundColor: `var(${preset.swatch})` }"
          @click="pickPreset(preset.id)"
        />
      </div>
      <div class="flex flex-wrap gap-1.5">
        <Button v-for="style in STYLE_PRESETS" :key="style.id" size="sm" variant="outline" @click="pickStyle(style.id)">
          {{ style.label }}
        </Button>
      </div>
    </section>

    <section class="space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">颜色微调</h3>
        <Button v-if="theme.primary !== null" size="sm" variant="ghost" @click="theme.setPrimary(null)">
          跟随色板
        </Button>
      </div>
      <TintControls
        name="品牌"
        :hue="primaryHue"
        :strength="primaryStrength"
        @update:hue="(hue) => setPrimaryTint({ hue, strength: primaryStrength })"
        @update:strength="(strength) => setPrimaryTint({ hue: primaryHue, strength })"
      />
      <TintControls
        name="界面"
        :hue="theme.surface.hue"
        :strength="theme.surface.strength"
        @update:hue="(hue) => setSurfaceTint({ hue, strength: theme.surface.strength })"
        @update:strength="(strength) => setSurfaceTint({ hue: theme.surface.hue, strength })"
      />
      <TintControls
        name="强调"
        :hue="theme.accent.hue"
        :strength="theme.accent.strength"
        @update:hue="(hue) => setAccentTint({ hue, strength: theme.accent.strength })"
        @update:strength="(strength) => setAccentTint({ hue: theme.accent.hue, strength })"
      />
    </section>

    <section class="space-y-4">
      <h3 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">排版与形状</h3>
      <div class="space-y-1.5">
        <div class="text-muted-foreground flex items-center justify-between text-xs">
          <span>圆角</span>
          <span class="tabular-nums">{{ theme.radius.toFixed(3) }}rem</span>
        </div>
        <Slider
          :model-value="[theme.radius]"
          :min="0"
          :max="1.25"
          :step="0.025"
          @update:model-value="(value) => theme.setRadius(first(value))"
        />
      </div>
      <div class="space-y-1.5">
        <div class="text-muted-foreground flex items-center justify-between text-xs">
          <span>边框强度</span>
          <span class="tabular-nums">{{ Math.round(theme.border * 100) }}%</span>
        </div>
        <Slider
          :model-value="[theme.border]"
          :min="0"
          :max="1"
          :step="0.05"
          @update:model-value="(value) => theme.setBorder(first(value))"
        />
      </div>
      <div class="space-y-1.5">
        <div class="text-muted-foreground flex items-center justify-between text-xs">
          <span>根字号</span>
          <span class="tabular-nums">{{ theme.fontSize }}px</span>
        </div>
        <Slider
          :model-value="[theme.fontSize]"
          :min="14"
          :max="17"
          :step="1"
          @update:model-value="(value) => theme.setFontSize(first(value))"
        />
      </div>
      <div class="flex flex-wrap gap-1.5">
        <Button
          v-for="font in FONT_OPTIONS"
          :key="font.id"
          size="sm"
          :variant="theme.font === font.id ? 'default' : 'outline'"
          @click="theme.setFont(font.id as ThemeFont)"
        >
          {{ font.label }}
        </Button>
      </div>
    </section>

    <section class="space-y-3">
      <h3 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">动效</h3>
      <div class="flex items-center justify-between">
        <Label for="motion">减少动效</Label>
        <Switch
          id="motion"
          :model-value="theme.motion === 'reduced'"
          @update:model-value="(value) => theme.setMotion(value ? 'reduced' : 'full')"
        />
      </div>
      <div class="space-y-1.5">
        <div class="text-muted-foreground flex items-center justify-between text-xs">
          <span>动效时长</span>
          <span class="tabular-nums">{{ theme.motionDuration }}ms</span>
        </div>
        <Slider
          :model-value="[theme.motionDuration]"
          :min="80"
          :max="800"
          :step="20"
          @update:model-value="(value) => theme.setMotionDuration(first(value))"
        />
      </div>
      <div class="flex flex-wrap gap-1.5">
        <Button
          v-for="easing in MOTION_EASING_OPTIONS"
          :key="easing.id"
          size="sm"
          :variant="theme.motionEasing === easing.id ? 'default' : 'outline'"
          @click="theme.setMotionEasing(easing.id as MotionEasing)"
        >
          {{ easing.label }}
        </Button>
      </div>
      <div class="flex flex-wrap gap-1.5">
        <Button
          v-for="transition in TRANSITIONS"
          :key="transition.value"
          size="sm"
          :variant="theme.pageTransition === transition.value ? 'default' : 'outline'"
          @click="theme.setPageTransition(transition.value)"
        >
          {{ transition.label }}
        </Button>
      </div>
    </section>

    <section class="space-y-3">
      <h3 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">布局</h3>
      <div class="flex flex-wrap gap-1.5">
        <Button
          v-for="item in SIDES"
          :key="item.value"
          size="sm"
          :variant="layout.side === item.value ? 'default' : 'outline'"
          @click="layout.setSide(item.value)"
        >
          {{ item.label }}
        </Button>
      </div>
      <div class="flex flex-wrap gap-1.5">
        <Button
          v-for="item in VARIANTS"
          :key="item.value"
          size="sm"
          :variant="layout.variant === item.value ? 'default' : 'outline'"
          @click="layout.setVariant(item.value)"
        >
          {{ item.label }}
        </Button>
      </div>
      <div class="flex flex-wrap gap-1.5">
        <Button
          v-for="item in COLLAPSIBLES"
          :key="item.value"
          size="sm"
          :variant="layout.collapsible === item.value ? 'default' : 'outline'"
          @click="layout.setCollapsible(item.value)"
        >
          {{ item.label }}
        </Button>
      </div>
      <div class="space-y-1.5">
        <div class="text-muted-foreground flex items-center justify-between text-xs">
          <span>侧边栏宽度</span>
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
      <div class="flex flex-wrap gap-1.5">
        <Button
          v-for="item in WIDTHS"
          :key="item.value"
          size="sm"
          :variant="layout.contentWidth === item.value ? 'default' : 'outline'"
          @click="layout.setContentWidth(item.value)"
        >
          {{ item.label }}
        </Button>
        <Button
          v-for="item in HEADERS"
          :key="item.value"
          size="sm"
          :variant="layout.headerStyle === item.value ? 'default' : 'outline'"
          @click="layout.setHeaderStyle(item.value)"
        >
          {{ item.label }}
        </Button>
        <Button
          v-for="item in PATTERNS"
          :key="item.value"
          size="sm"
          :variant="layout.pattern === item.value ? 'default' : 'outline'"
          @click="layout.setPattern(item.value)"
        >
          {{ item.label }}
        </Button>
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

    <section class="space-y-3">
      <h3 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">配置</h3>
      <div class="flex items-center gap-2">
        <Button variant="outline" size="sm" @click="copyConfig">
          <Check v-if="copyState === 'done'" />
          <Copy v-else />
          {{ copyState === "done" ? "已复制" : "复制配置" }}
        </Button>
        <Button variant="ghost" size="sm" @click="importOpen = true">导入配置</Button>
      </div>
    </section>

    <div class="flex items-center gap-2 pt-2">
      <Button variant="outline" size="sm" @click="theme.reset()">
        <RotateCcw />
        重置主题
      </Button>
      <Button variant="ghost" size="sm" @click="layout.resetLayout()">重置布局</Button>
    </div>

    <Dialog v-model:open="importOpen">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>导入配置</DialogTitle>
          <DialogDescription>粘贴此前导出的 JSON，主题、布局与应用设置会一并覆盖。</DialogDescription>
        </DialogHeader>
        <Textarea v-model="importText" rows="10" placeholder='{"theme": {...}, "layout": {...}, "app": {...}}' />
        <DialogFooter>
          <Button variant="outline" @click="importOpen = false">取消</Button>
          <Button @click="importConfig">导入</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
