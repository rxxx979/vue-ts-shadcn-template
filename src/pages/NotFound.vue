<script setup lang="ts">
import UButton from "@nuxt/ui/components/Button.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UKbd from "@nuxt/ui/components/Kbd.vue";
</script>

<template>
  <div
    class="bg-elevated relative flex min-h-full flex-1 flex-col items-center justify-center overflow-hidden rounded-xl border border-default px-6 py-24 text-center"
  >
    <div
      class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,var(--ui-border)_1px,transparent_1px)] bg-[size:18px_18px] opacity-40"
    />
    <div
      class="bg-primary/10 pointer-events-none absolute top-1/3 left-1/2 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
    />

    <div class="relative flex flex-col items-center">
      <p class="text-muted font-mono text-[11px] tracking-[0.28em] uppercase">404 / Not Found</p>
      <h1 class="text-highlighted mt-3 text-[7rem] leading-none font-semibold tracking-[-0.08em] sm:text-[9rem]">
        404
      </h1>
      <p class="text-muted mt-5 max-w-md text-sm leading-relaxed">这个页面不存在，可能已经被移动，或者链接写错了。</p>

      <div class="mt-7 flex flex-wrap items-center justify-center gap-2">
        <UButton to="/" icon="i-lucide-house" label="回到首页" />
      </div>

      <div class="text-muted mt-8 flex items-center gap-2 text-[11px]">
        <UIcon name="i-lucide-search" class="size-3.5" />
        按
        <UKbd>⌘</UKbd>
        <UKbd>K</UKbd>
        搜索页面或操作
      </div>
    </div>
  </div>
</template>
