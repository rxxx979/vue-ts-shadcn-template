<script setup lang="ts">
import UApp from "@nuxt/ui/components/App.vue";
import { watchEffect } from "vue";
import { RouterView } from "vue-router";

import ErrorBoundary from "@/components/ErrorBoundary.vue";
import RootError from "@/components/layout/RootError.vue";
import { useAppStore } from "@/stores/app";

const app = useAppStore();

watchEffect(() => {
  document.title = app.appName;
});
</script>

<template>
  <UApp>
    <ErrorBoundary>
      <RouterView />
      <template #fallback>
        <RootError />
      </template>
    </ErrorBoundary>
  </UApp>
</template>
