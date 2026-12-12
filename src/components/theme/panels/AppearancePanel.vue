<script setup lang="ts">
import { computed } from "vue";

import TintControls from "@/components/theme/TintControls.vue";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { hexToOklch, oklchToHex } from "@/lib/color";
import {
  ACCENT_MAX_CHROMA,
  FONT_OPTIONS,
  MOTION_EASING_OPTIONS,
  PRESETS,
  PRIMARY_MAX_CHROMA,
  STYLE_PRESETS,
  SURFACE_MAX_CHROMA,
  getPreset,
  isThemeDensity,
  isThemeFont,
  isThemeMode,
  isThemeMotion,
} from "@/lib/theme";
import { useThemeStore } from "@/stores/theme";

import type {
  MotionEasing,
  PageTransition,
  ThemeDensity,
  ThemeMode,
  ThemeMotion,
  ThemePresetId,
  ThemeTint,
} from "@/lib/theme";

const theme = useThemeStore();

/**
 * 模式选项
 */
const MODES: ReadonlyArray<{ readonly value: ThemeMode; readonly label: string }> = [
  { value: "light", label: "浅色" },
  { value: "dark", label: "深色" },
  { value: "system", label: "系统" },
];

/**
 * 界面密度选项
 */
const DENSITIES: ReadonlyArray<{ readonly value: ThemeDensity; readonly label: string }> = [
  { value: "comfortable", label: "舒适" },
  { value: "compact", label: "紧凑" },
];

/**
 * 动效偏好选项
 */
const MOTIONS: ReadonlyArray<{ readonly value: ThemeMotion; readonly label: string }> = [
  { value: "full", label: "完整" },
  { value: "auto", label: "跟随系统" },
  { value: "reduced", label: "减少" },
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

/**
 * 色块 hex：按固定亮度换算，用于颜色选择器显示当前色调
 *
 * @param hue - 色相
 * @param strength - 强度（0–1）
 * @param maxChroma - 该 token 的最大彩度
 *
 * @returns #rrggbb
 */
const tintHex = (hue: number, strength: number, maxChroma: number): string =>
  oklchToHex(0.62, strength * maxChroma, hue);

/**
 * 颜色选择器选色：hex 换算为色相 + 强度（强度按最大彩度截断）
 *
 * @param setter - 目标 setter
 * @param hex - 颜色选择器产出的 hex
 * @param maxChroma - 该 token 的最大彩度
 */
const onTintPick = (setter: (next: ThemeTint) => void, hex: string, maxChroma: number): void => {
  const oklch = hexToOklch(hex);
  if (oklch === null) return;
  setter({ hue: oklch.hue, strength: Math.min(oklch.chroma / maxChroma, 1) });
};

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
 * @param value - 分段控件回调值
 */
const onStyleChange = (value: unknown): void => {
  const target = STYLE_PRESETS.find((item) => item.id === value);
  if (target !== undefined) theme.applyStyle(target.id);
};

/**
 * 切换明暗模式
 *
 * @param value - 分段控件回调值
 */
const onModeChange = (value: unknown): void => {
  if (isThemeMode(value)) theme.setMode(value);
};

/**
 * 设置界面字体
 *
 * @param value - 分段控件回调值
 */
const onFontChange = (value: unknown): void => {
  if (isThemeFont(value)) theme.setFont(value);
};

/**
 * 设置界面密度
 *
 * @param value - 分段控件回调值
 */
const onDensityChange = (value: unknown): void => {
  if (isThemeDensity(value)) theme.setDensity(value);
};

/**
 * 设置动效偏好
 *
 * @param value - 分段控件回调值
 */
const onMotionChange = (value: unknown): void => {
  if (isThemeMotion(value)) theme.setMotion(value);
};

/**
 * 设置动效缓动
 *
 * @param value - 分段控件回调值
 */
const onEasingChange = (value: unknown): void => {
  if (value === "ease-out" || value === "ease-in-out" || value === "linear" || value === "spring") {
    theme.setMotionEasing(value as MotionEasing);
  }
};

/**
 * 设置页面入场方式
 *
 * @param value - 分段控件回调值
 */
const onTransitionChange = (value: unknown): void => {
  if (value === "fade" || value === "slide" || value === "scale" || value === "none") {
    theme.setPageTransition(value as PageTransition);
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
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex min-w-0 flex-col gap-6">
      <section class="space-y-3">
        <h3 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">模式</h3>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          :spacing="1"
          :model-value="theme.mode"
          class="w-full"
          @update:model-value="onModeChange"
        >
          <ToggleGroupItem v-for="item in MODES" :key="item.value" :value="item.value" class="flex-1">
            {{ item.label }}
          </ToggleGroupItem>
        </ToggleGroup>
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
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          :spacing="1"
          class="w-full"
          @update:model-value="onStyleChange"
        >
          <ToggleGroupItem v-for="style in STYLE_PRESETS" :key="style.id" :value="style.id" class="flex-1">
            {{ style.label }}
          </ToggleGroupItem>
        </ToggleGroup>
      </section>

      <section class="space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">颜色</h3>
          <Button v-if="theme.primary !== null" size="sm" variant="ghost" @click="theme.setPrimary(null)">
            跟随色板
          </Button>
        </div>
        <TintControls
          name="品牌"
          :color="tintHex(primaryHue, primaryStrength, PRIMARY_MAX_CHROMA)"
          :strength="primaryStrength"
          @update:color="(color) => onTintPick(setPrimaryTint, color, PRIMARY_MAX_CHROMA)"
          @update:strength="(strength) => setPrimaryTint({ hue: primaryHue, strength })"
        />
        <TintControls
          name="界面"
          :color="tintHex(theme.surface.hue, theme.surface.strength, SURFACE_MAX_CHROMA)"
          :strength="theme.surface.strength"
          @update:color="(color) => onTintPick(setSurfaceTint, color, SURFACE_MAX_CHROMA)"
          @update:strength="(strength) => setSurfaceTint({ hue: theme.surface.hue, strength })"
        />
        <TintControls
          name="强调"
          :color="tintHex(theme.accent.hue, theme.accent.strength, ACCENT_MAX_CHROMA)"
          :strength="theme.accent.strength"
          @update:color="(color) => onTintPick(setAccentTint, color, ACCENT_MAX_CHROMA)"
          @update:strength="(strength) => setAccentTint({ hue: theme.accent.hue, strength })"
        />
      </section>
    </div>

    <div class="flex min-w-0 flex-col gap-6">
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
        <div class="space-y-1.5">
          <div class="text-muted-foreground text-xs">字体</div>
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            :spacing="1"
            :model-value="theme.font"
            class="w-full"
            @update:model-value="onFontChange"
          >
            <ToggleGroupItem v-for="font in FONT_OPTIONS" :key="font.id" :value="font.id" class="flex-1">
              {{ font.label }}
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
        <div class="space-y-1.5">
          <div class="text-muted-foreground text-xs">密度</div>
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            :spacing="1"
            :model-value="theme.density"
            class="w-full"
            @update:model-value="onDensityChange"
          >
            <ToggleGroupItem v-for="item in DENSITIES" :key="item.value" :value="item.value" class="flex-1">
              {{ item.label }}
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </section>

      <section class="space-y-4">
        <h3 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">动效</h3>
        <div class="space-y-1.5">
          <div class="text-muted-foreground text-xs">动效偏好</div>
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            :spacing="1"
            :model-value="theme.motion"
            class="w-full"
            @update:model-value="onMotionChange"
          >
            <ToggleGroupItem v-for="item in MOTIONS" :key="item.value" :value="item.value" class="flex-1">
              {{ item.label }}
            </ToggleGroupItem>
          </ToggleGroup>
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
        <div class="space-y-1.5">
          <div class="text-muted-foreground text-xs">缓动</div>
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            :spacing="1"
            :model-value="theme.motionEasing"
            class="w-full"
            @update:model-value="onEasingChange"
          >
            <ToggleGroupItem v-for="item in MOTION_EASING_OPTIONS" :key="item.id" :value="item.id" class="flex-1">
              {{ item.label }}
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
        <div class="space-y-1.5">
          <div class="text-muted-foreground text-xs">页面入场</div>
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            :spacing="1"
            :model-value="theme.pageTransition"
            class="w-full"
            @update:model-value="onTransitionChange"
          >
            <ToggleGroupItem v-for="item in TRANSITIONS" :key="item.value" :value="item.value" class="flex-1">
              {{ item.label }}
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </section>
    </div>
  </div>
</template>
