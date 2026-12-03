<script setup lang="ts">
import { AlertTriangle, RefreshCw } from "@lucide/vue";

import { Button } from "@/components/ui/button";

/**
 * 重新加载页面
 */
const reload = (): void => {
  globalThis.location.reload();
};
</script>

<template>
  <div
    class="bg-card flex min-h-[420px] flex-1 flex-col items-center justify-center rounded-xl border px-6 py-16 text-center"
  >
    <div class="bg-destructive/10 text-destructive flex size-11 items-center justify-center rounded-full">
      <AlertTriangle class="size-5" />
    </div>
    <h2 class="mt-4 text-lg font-semibold tracking-tight">页面加载失败</h2>
    <p class="text-muted-foreground mt-2 max-w-sm text-sm leading-relaxed">
      页面渲染或资源加载时出现异常。可以刷新后重试；如果持续出现，请检查控制台错误。
    </p>
    <Button class="mt-5" @click="reload">
      <RefreshCw />
      刷新页面
    </Button>
  </div>
</template>
