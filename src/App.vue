<script setup lang="ts">
import UApp from "@nuxt/ui/components/App.vue";
import { watchEffect } from "vue";
import { RouterView } from "vue-router";

import ErrorBoundary from "@/components/ErrorBoundary.vue";
import RootError from "@/components/layout/RootError.vue";
import { useColorMode } from "@/composables/use-color-mode";
import { applyAppearance } from "@/lib/appearance";
import { useAppStore } from "@/stores/app";
import { useAppearanceStore } from "@/stores/appearance";

const app = useAppStore();
const appearance = useAppearanceStore();
const colorMode = useColorMode();

watchEffect(() => {
  document.title = app.appName;
});

watchEffect(() => {
  applyAppearance(document.documentElement, appearance.snapshot());
});

watchEffect(() => {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta !== null) meta.content = colorMode.mode.value === "dark" ? "#111113" : "#ffffff";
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
