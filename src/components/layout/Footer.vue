<script setup lang="ts">
import { useAppStore } from "@/stores/app";

const app = useAppStore();

/**
 * 当前年份（模块级求值一次）
 */
const year = new Date().getFullYear();
</script>

<template>
  <footer class="text-muted flex h-12 shrink-0 items-center border-t border-default px-4 text-[11px]">
    <span>© {{ year }} {{ app.appName }}</span>
  </footer>
</template>
