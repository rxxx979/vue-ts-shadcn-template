<script setup lang="ts">
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

const { name, color, strength } = defineProps<{
  /**
   * 控件名称，用于标签与无障碍
   */
  name: string;
  /**
   * 当前色块的 hex 值（颜色选择器输入）
   */
  color: string;
  /**
   * 当前强度（0–1）
   */
  strength: number;
}>();

const emit = defineEmits<{
  "update:color": [value: string];
  "update:strength": [value: number];
}>();

/**
 * 颜色选择器变化：取新的 hex
 *
 * @param event - Input 事件
 */
const onPick = (event: Event): void => {
  emit("update:color", (event.target as HTMLInputElement).value);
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
  <div class="space-y-3">
    <div class="flex items-center justify-between">
      <Label :for="`tint-${name}`" class="text-muted-foreground text-xs">{{ name }}</Label>
      <input
        :id="`tint-${name}`"
        type="color"
        :value="color"
        :aria-label="`${name}颜色`"
        class="border-input size-7 cursor-pointer rounded-md border bg-transparent p-0.5 [&::-webkit-color-swatch]:rounded-[3px] [&::-webkit-color-swatch]:border-none [&::-webkit-color-swatch-wrapper]:p-0"
        @input="onPick"
      />
    </div>
    <div class="space-y-1.5">
      <div class="text-muted-foreground flex items-center justify-between text-xs">
        <span>强度</span>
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
