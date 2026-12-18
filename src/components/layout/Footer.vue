<script setup lang="ts">
import { useAppStore } from "@/stores/app";

const app = useAppStore();

/**
 * 当前年份（模块级求值一次）
 */
const year = new Date().getFullYear();
</script>

<template>
  <footer class="text-muted flex h-10 shrink-0 items-center justify-center border-t border-default px-6 text-xs">
    © {{ year }} {{ app.appName }}
  </footer>
</template>
