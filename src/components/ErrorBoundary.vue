<script setup lang="ts">
import { onErrorCaptured, ref, watch } from "vue";

const { resetKey } = defineProps<{
  /**
   * 变化时清空错误状态，用于路由切换后复用同一个边界
   */
  resetKey?: string;
}>();

const hasError = ref<boolean>(false);

watch(
  () => resetKey,
  () => {
    hasError.value = false;
  },
);

/**
 * 捕获子树渲染错误并切换到兜底内容
 *
 * @param error - 捕获到的错误
 *
 * @returns False，表示错误不再继续向上冒泡
 */
const handleError = (error: unknown): boolean => {
  console.error("ErrorBoundary caught an error", error);
  hasError.value = true;
  return false;
};

onErrorCaptured(handleError);
</script>

<template>
  <slot v-if="!hasError" />
  <slot v-else name="fallback" />
</template>
