<script setup lang="ts">
import UButton from "@nuxt/ui/components/Button.vue";
import UDropdownMenu from "@nuxt/ui/components/DropdownMenu.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import UTooltip from "@nuxt/ui/components/Tooltip.vue";
import { computed } from "vue";

import { useColorMode } from "@/composables/use-color-mode";
import { useAppearanceStore } from "@/stores/appearance";

import type { ColorModePreference } from "@/composables/use-color-mode";

const { collapsed = false } = defineProps<{
  /**
   * 是否仅显示头像图标（侧边栏折叠时）
   */
  collapsed?: boolean;
}>();

const colorMode = useColorMode();
const appearance = useAppearanceStore();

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
  [{ label: "登录后同步账号设置", icon: "i-lucide-log-in", disabled: true }],
  [
    {
      label: "外观与布局…",
      icon: "i-lucide-sliders-horizontal",
      onSelect: (): void => {
        appearance.setPanelOpen(true);
      },
    },
  ],
  options.map((option) => ({
    label: option.label,
    icon: option.icon,
    onSelect: (): void => {
      colorMode.setPreference(option.value);
    },
  })),
]);
</script>

<template>
  <div class="w-full">
    <UDropdownMenu :items="items" :content="{ align: 'start', side: 'top', sideOffset: 8 }">
      <UTooltip :text="'账户'" :disabled="!collapsed" :content="{ side: 'right' }">
        <UButton
          color="neutral"
          variant="ghost"
          :square="collapsed"
          block
          class="h-12 rounded-none"
          :class="collapsed ? 'justify-center' : 'justify-start px-4'"
          aria-label="账户"
        >
          <template #leading>
            <span
              class="bg-elevated text-muted ring-default flex size-5 shrink-0 items-center justify-center rounded-full ring-1"
            >
              <UIcon name="i-lucide-user" class="size-3" />
            </span>
          </template>
          <span v-if="!collapsed">未登录</span>
          <template v-if="!collapsed" #trailing>
            <UIcon name="i-lucide-chevrons-up-down" class="text-muted ms-auto size-4" />
          </template>
        </UButton>
      </UTooltip>
    </UDropdownMenu>
  </div>
</template>
