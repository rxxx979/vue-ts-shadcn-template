<script setup lang="ts">
import { Slider } from "@/components/ui/slider";

const { name, hue, strength } = defineProps<{
  /**
   * 控件名称，用于无障碍标签
   */
  name: string;
  /**
   * 当前色相（0–360）
   */
  hue: number;
  /**
   * 当前强度（0–1）
   */
  strength: number;
}>();

const emit = defineEmits<{
  "update:hue": [value: number];
  "update:strength": [value: number];
}>();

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
  <div class="space-y-3">
    <div class="space-y-1.5">
      <div class="text-muted-foreground flex items-center justify-between text-xs">
        <span>{{ name }}色相</span>
        <span class="tabular-nums">{{ Math.round(hue) }}°</span>
      </div>
      <Slider
        :model-value="[hue]"
        :min="0"
        :max="360"
        :step="1"
        class="[&_[data-slot=slider-range]]:bg-transparent [&_[data-slot=slider-track]]:bg-[linear-gradient(to_right,oklch(0.65_0.18_0),oklch(0.65_0.18_60),oklch(0.65_0.18_120),oklch(0.65_0.18_180),oklch(0.65_0.18_240),oklch(0.65_0.18_300),oklch(0.65_0.18_360))]"
        :aria-label="`${name}色相`"
        @update:model-value="(value) => emit('update:hue', first(value))"
      />
    </div>
    <div class="space-y-1.5">
      <div class="text-muted-foreground flex items-center justify-between text-xs">
        <span>{{ name }}强度</span>
        <span class="tabular-nums">{{ Math.round(strength * 100) }}%</span>
      </div>
      <Slider
        :model-value="[strength]"
        :min="0"
        :max="1"
        :step="0.01"
        :aria-label="`${name}强度`"
        @update:model-value="(value) => emit('update:strength', first(value))"
      />
    </div>
  </div>
</template>
