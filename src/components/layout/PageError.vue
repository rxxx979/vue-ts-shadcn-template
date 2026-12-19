<script setup lang="ts">
import UButton from "@nuxt/ui/components/Button.vue";
import UEmpty from "@nuxt/ui/components/Empty.vue";

/**
 * 重新加载页面
 */
const reload = (): void => {
  globalThis.location.reload();
};
</script>

<template>
  <UEmpty
    icon="i-lucide-triangle-alert"
    title="页面加载失败"
    description="页面渲染或资源加载时出现异常。可以刷新后重试；如果持续出现，请检查控制台错误。"
    class="bg-elevated min-h-[420px] flex-1 rounded-xl border border-default"
  >
    <template #actions>
      <UButton icon="i-lucide-refresh-cw" label="刷新页面" @click="reload" />
    </template>
  </UEmpty>
</template>
