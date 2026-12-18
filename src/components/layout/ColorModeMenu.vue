<script setup lang="ts">
import UButton from "@nuxt/ui/components/Button.vue";
import UDropdownMenu from "@nuxt/ui/components/DropdownMenu.vue";
import { computed } from "vue";

import { useColorMode } from "@/composables/use-color-mode";

import type { ColorModePreference } from "@/composables/use-color-mode";

const { collapsed = false } = defineProps<{
  /**
   * 是否仅显示图标（侧边栏折叠时）
   */
  collapsed?: boolean;
}>();

const colorMode = useColorMode();

const options: ReadonlyArray<{
  readonly value: ColorModePreference;
  readonly label: string;
  readonly icon: string;
}> = [
  { value: "light", label: "浅色", icon: "i-lucide-sun" },
  { value: "dark", label: "深色", icon: "i-lucide-moon" },
  { value: "system", label: "跟随系统", icon: "i-lucide-monitor" },
];

const items = computed(() => [
  options.map((option) => ({
    label: option.label,
    icon: option.icon,
    onSelect: (): void => {
      colorMode.setPreference(option.value);
    },
  })),
]);

const currentIcon = computed<string>(
  () => options.find((option) => option.value === colorMode.preference.value)?.icon ?? "i-lucide-monitor",
);
</script>

<template>
  <UDropdownMenu :items="items" :content="{ align: 'end' }">
    <UButton
      color="neutral"
      variant="ghost"
      :icon="currentIcon"
      :label="collapsed ? undefined : '颜色模式'"
      :square="collapsed"
      :block="!collapsed"
      trailing-icon="i-lucide-chevrons-up-down"
      :ui="collapsed ? undefined : { trailingIcon: 'ms-auto' }"
    />
  </UDropdownMenu>
</template>
