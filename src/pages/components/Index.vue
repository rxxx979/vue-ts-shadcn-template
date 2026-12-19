<script setup lang="ts">
import UIcon from "@nuxt/ui/components/Icon.vue";
import { RouterLink } from "vue-router";

const entries = [
  { to: "/components/buttons", icon: "i-lucide-mouse-pointer-click", label: "按钮" },
  { to: "/components/forms", icon: "i-lucide-form-input", label: "表单" },
];
</script>

<template>
  <div class="flex flex-col gap-4">
    <h1 class="text-highlighted text-xl font-semibold">组件</h1>

    <div class="divide-default border-default divide-y overflow-hidden rounded-lg border">
      <RouterLink
        v-for="entry in entries"
        :key="entry.to"
        :to="entry.to"
        class="text-highlighted hover:bg-elevated flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors"
      >
        <UIcon :name="entry.icon" class="text-muted size-4 shrink-0" />
        <span>{{ entry.label }}</span>
        <UIcon name="i-lucide-arrow-right" class="text-muted ms-auto size-4 shrink-0" />
      </RouterLink>
    </div>
  </div>
</template>
