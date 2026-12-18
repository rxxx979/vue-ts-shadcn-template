<script setup lang="ts">
import UButton from "@nuxt/ui/components/Button.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";

/**
 * 重新加载页面
 */
const reload = (): void => {
  globalThis.location.reload();
};
</script>

<template>
  <div
    class="bg-elevated flex min-h-[420px] flex-1 flex-col items-center justify-center rounded-xl border border-default px-6 py-16 text-center"
  >
    <div class="bg-error/10 text-error flex size-11 items-center justify-center rounded-full">
      <UIcon name="i-lucide-triangle-alert" class="size-5" />
    </div>
    <h2 class="text-highlighted mt-4 text-lg font-semibold tracking-tight">页面加载失败</h2>
    <p class="text-muted mt-2 max-w-sm text-sm leading-relaxed">
      页面渲染或资源加载时出现异常。可以刷新后重试；如果持续出现，请检查控制台错误。
    </p>
    <UButton class="mt-5" icon="i-lucide-refresh-cw" label="刷新页面" @click="reload" />
  </div>
</template>
