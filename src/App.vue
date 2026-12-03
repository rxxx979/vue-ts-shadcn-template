<script setup lang="ts">
import { RouterView } from "vue-router";

import ErrorBoundary from "@/components/ErrorBoundary.vue";
import RootError from "@/components/layout/RootError.vue";
import { Toaster } from "@/components/ui/sonner";
import { useThemeSync } from "@/composables/use-theme-sync";

useThemeSync();
</script>

<template>
  <ErrorBoundary>
    <RouterView />
    <template #fallback>
      <RootError />
    </template>
  </ErrorBoundary>
  <Toaster position="top-center" />
</template>
