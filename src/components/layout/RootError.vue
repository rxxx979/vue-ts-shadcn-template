<script setup lang="ts">
import { AlertTriangle, RefreshCw } from "@lucide/vue";

import { Button } from "@/components/ui/button";

/**
 * 重新加载整个应用
 */
const reload = (): void => {
  globalThis.location.reload();
};
</script>

<template>
  <div class="bg-background flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center">
    <div class="bg-destructive/10 text-destructive flex size-12 items-center justify-center rounded-full">
      <AlertTriangle class="size-6" />
    </div>
    <p class="text-muted-foreground mt-6 font-mono text-[10px] tracking-[0.24em] uppercase">Application error</p>
    <h1 class="mt-2 text-2xl font-semibold tracking-tight">界面暂时无法加载</h1>
    <p class="text-muted-foreground mt-2 max-w-md text-sm leading-relaxed">
      应用初始化或路由渲染时出现异常。刷新页面后重试。
    </p>
    <Button class="mt-5" @click="reload">
      <RefreshCw />
      刷新应用
    </Button>
  </div>
</template>
