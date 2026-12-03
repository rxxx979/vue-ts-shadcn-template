<script setup lang="ts">
import { VisTooltip } from "@unovis/vue";

const { triggers } = defineProps<{
  /**
   * 选择器到内容生成函数的映射
   */
  triggers: Record<string, (data: unknown) => string>;
}>();

/**
 * 统一的数据属性，用于主题化样式
 */
const attributes: Record<string, string> = { "data-chart-tooltip": "true" };
</script>

<template>
  <VisTooltip :triggers="triggers" :attributes="attributes" />
</template>
