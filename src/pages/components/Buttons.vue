<script setup lang="ts">
import UButton from "@nuxt/ui/components/Button.vue";
import UCard from "@nuxt/ui/components/Card.vue";

const VARIANTS = [
  { value: "solid", label: "实心" },
  { value: "outline", label: "描边" },
  { value: "soft", label: "浅底" },
  { value: "subtle", label: "柔和" },
  { value: "ghost", label: "幽灵" },
  { value: "link", label: "链接" },
] as const;

const SIZES = ["xs", "sm", "md", "lg"] as const;
</script>

<template>
  <div class="flex flex-col gap-4">
    <h1 class="text-highlighted text-xl font-semibold">按钮</h1>

    <UCard>
      <template #header>
        <h2 class="text-highlighted text-sm font-semibold">变体</h2>
      </template>
      <div class="flex flex-wrap gap-2">
        <UButton v-for="variant in VARIANTS" :key="variant.value" :label="variant.label" :variant="variant.value" />
      </div>
    </UCard>

    <UCard>
      <template #header>
        <h2 class="text-highlighted text-sm font-semibold">尺寸</h2>
      </template>
      <div class="flex flex-wrap items-center gap-2">
        <UButton v-for="size in SIZES" :key="size" :label="size.toUpperCase()" :size="size" />
      </div>
    </UCard>

    <UCard>
      <template #header>
        <h2 class="text-highlighted text-sm font-semibold">图标与状态</h2>
      </template>
      <div class="flex flex-wrap items-center gap-2">
        <UButton icon="i-lucide-plus" label="新建" />
        <UButton icon="i-lucide-download" label="下载" color="neutral" variant="outline" />
        <UButton label="禁用" disabled />
        <UButton label="加载中" loading />
        <UButton icon="i-lucide-search" color="neutral" variant="outline" square aria-label="搜索" />
      </div>
    </UCard>
  </div>
</template>
