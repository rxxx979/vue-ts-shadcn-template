<script setup lang="ts">
import UButton from "@nuxt/ui/components/Button.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";

/**
 * 重新加载整个应用
 */
const reload = (): void => {
  globalThis.location.reload();
};
</script>

<template>
  <div class="bg-default flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center">
    <div class="bg-error/10 text-error flex size-12 items-center justify-center rounded-full">
      <UIcon name="i-lucide-triangle-alert" class="size-6" />
    </div>
    <p class="text-muted mt-6 font-mono text-[10px] tracking-[0.24em] uppercase">Application error</p>
    <h1 class="text-highlighted mt-2 text-2xl font-semibold tracking-tight">界面暂时无法加载</h1>
    <p class="text-muted mt-2 max-w-md text-sm leading-relaxed">应用初始化或路由渲染时出现异常。刷新页面后重试。</p>
    <UButton class="mt-5" icon="i-lucide-refresh-cw" label="刷新应用" @click="reload" />
  </div>
</template>
