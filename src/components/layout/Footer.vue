<script setup lang="ts">
import { computed } from "vue";

import { useAppStore } from "@/stores/app";

const app = useAppStore();

/**
 * 当前年份（模块级求值一次）
 */
const year = new Date().getFullYear();

/**
 * 页脚高度变量
 */
const footerHeight = computed<string>(() => (app.showFooter ? "calc(var(--spacing) * 8)" : "0px"));
</script>

<template>
  <footer
    class="text-muted-foreground flex h-(--footer-height) shrink-0 items-center justify-center px-6 text-xs"
    :style="{ '--footer-height': footerHeight }"
  >
    © {{ year }} {{ app.appName }}
  </footer>
</template>
