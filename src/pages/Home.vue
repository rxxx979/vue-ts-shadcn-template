<script setup lang="ts">
import { useMouse } from "@vueuse/core";
import { computed } from "vue";

import { useAppStore } from "@/stores/app";

const app = useAppStore();
const { x, y } = useMouse();

/**
 * 漂浮装饰块的动画延迟，用负值错开节奏
 */
const floatDelays = [-2, -4.5, -1] as const;

/**
 * 光标柔光位置，跟随鼠标在内容区内的坐标
 */
const glowStyle = computed(() => ({
  left: `${x.value - 210}px`,
  top: `${y.value - 210}px`,
}));
</script>

<template>
  <section class="relative flex flex-1 items-center justify-center overflow-hidden">
    <div
      v-for="(delay, index) in floatDelays"
      :key="index"
      aria-hidden="true"
      class="border-border/70 absolute animate-[float_7s_ease-in-out_infinite] rounded-2xl border motion-reduce:animate-none"
      :class="[
        index === 0 ? 'top-[20%] left-[14%] size-14' : '',
        index === 1 ? 'top-[26%] right-[18%] size-10 rounded-xl' : '',
        index === 2 ? 'bottom-[22%] left-[24%] size-8 rounded-lg' : '',
      ]"
      :style="{ animationDelay: `${delay}s` }"
    />

    <div
      v-if="x > 0 || y > 0"
      aria-hidden="true"
      class="bg-sidebar-border/55 pointer-events-none absolute size-105 rounded-full opacity-60 blur-3xl"
      :style="glowStyle"
    />

    <div class="relative flex flex-col items-center gap-5 text-center">
      <h1
        class="from-foreground to-foreground/25 bg-linear-to-b bg-clip-text text-6xl font-semibold tracking-tight text-transparent md:text-7xl"
      >
        {{ app.appName }}
      </h1>
      <div class="text-muted-foreground flex items-center gap-3 text-xs tracking-[0.5em]">
        <span class="bg-border h-px w-10" />
        优雅 · 简洁 · 安静
        <span class="bg-border h-px w-10" />
      </div>
    </div>

    <p class="text-muted-foreground absolute bottom-3 flex items-center gap-1.5 text-xs">
      试试
      <kbd class="border-border bg-muted rounded border px-1.5 py-0.5 font-mono text-[10px]">⌘</kbd>
      <kbd class="border-border bg-muted rounded border px-1.5 py-0.5 font-mono text-[10px]">B</kbd>
      折叠侧边栏
    </p>
  </section>
</template>
