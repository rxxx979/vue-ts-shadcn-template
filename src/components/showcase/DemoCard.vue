<script setup lang="ts">
const { title, description } = defineProps<{
  /**
   * 示例标题
   */
  title: string;
  /**
   * 示例说明
   */
  description?: string;
}>();
</script>

<template>
  <div class="bg-card/60 flex flex-col gap-3 rounded-xl border p-4">
    <div class="space-y-0.5">
      <h3 class="text-sm font-medium">{{ title }}</h3>
      <p v-if="description" class="text-muted-foreground text-xs leading-relaxed">{{ description }}</p>
    </div>
    <div class="border-border/60 flex min-h-20 flex-wrap items-center gap-3 rounded-lg border border-dashed p-4">
      <slot />
    </div>
  </div>
</template>
