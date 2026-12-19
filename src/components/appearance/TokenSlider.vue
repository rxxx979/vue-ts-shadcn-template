<script setup lang="ts">
import USlider from "@nuxt/ui/components/Slider.vue";

const { label, display, modelValue, min, max, step, ariaLabel } = defineProps<{
  /**
   * 标签
   */
  label: string;
  /**
   * 当前值的展示文本
   */
  display: string;
  /**
   * 当前数值
   */
  modelValue: number;
  /**
   * 最小值
   */
  min: number;
  /**
   * 最大值
   */
  max: number;
  /**
   * 步长
   */
  step: number;
  /**
   * 无障碍名称；不传时使用标签
   */
  ariaLabel?: string;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: number];
}>();

/**
 * 取滑块回调的单个数值
 *
 * @param value - 滑块回调值
 */
const onUpdate = (value: number | number[] | undefined): void => {
  const next = Array.isArray(value) ? value[0] : value;
  if (next !== undefined) emit("update:modelValue", next);
};
</script>

<template>
  <div class="space-y-2">
    <div class="flex items-center justify-between gap-2">
      <span class="text-muted text-xs">{{ label }}</span>
      <span class="text-muted font-mono text-xs tabular-nums">{{ display }}</span>
    </div>
    <USlider
      :model-value="modelValue"
      :min="min"
      :max="max"
      :step="step"
      :aria-label="ariaLabel ?? label"
      @update:model-value="onUpdate"
    />
  </div>
</template>
