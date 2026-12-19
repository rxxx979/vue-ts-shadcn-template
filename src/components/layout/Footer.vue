<script setup lang="ts">
import UFooter from "@nuxt/ui/components/Footer.vue";

import { useAppStore } from "@/stores/app";

const app = useAppStore();

/**
 * 当前年份（模块级求值一次）
 */
const year = new Date().getFullYear();
</script>

<template>
  <UFooter
    class="text-muted flex h-12 shrink-0 items-center border-t border-default px-4 text-[11px]"
    :ui="{
      container:
        'mx-0 flex w-full max-w-none items-center gap-0 p-0 sm:px-0 md:px-0 lg:justify-start lg:gap-x-0 lg:px-0 lg:py-0',
      center: 'mt-0 flex flex-1 items-center justify-start text-start lg:mt-0',
      left: 'hidden',
      right: 'hidden',
    }"
  >
    <span>© {{ year }} {{ app.appName }}</span>
  </UFooter>
</template>
