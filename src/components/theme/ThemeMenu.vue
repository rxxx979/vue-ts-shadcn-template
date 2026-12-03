<script setup lang="ts">
import { Monitor, Moon, Palette, SlidersHorizontal, Sun } from "@lucide/vue";
import { computed } from "vue";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
import { PRESETS } from "@/lib/theme";
import { useThemeStore } from "@/stores/theme";

import type { ThemeMode, ThemePresetId } from "@/lib/theme";

const theme = useThemeStore();

/**
 * 明暗模式选项
 */
const modeOptions: ReadonlyArray<{ readonly value: ThemeMode; readonly label: string }> = [
  { value: "light", label: "浅色" },
  { value: "dark", label: "深色" },
  { value: "system", label: "跟随系统" },
];

/**
 * 当前色板：有自定义品牌色时不选中任何色板
 */
const activePreset = computed<string>(() => (theme.primary === null ? theme.preset : ""));

/**
 * 设置明暗模式
 *
 * @param value - 模式标识
 */
const onModeChange = (value: unknown): void => {
  if (value === "light" || value === "dark" || value === "system") theme.setMode(value);
};

/**
 * 设置品牌色板
 *
 * @param value - 色板标识
 */
const onPresetChange = (value: unknown): void => {
  const target = PRESETS.find((preset) => preset.id === value);
  if (target !== undefined) theme.setPreset(target.id as ThemePresetId);
};
</script>

<template>
  <SidebarMenuItem>
    <DropdownMenu>
      <DropdownMenuTrigger as-child>
        <SidebarMenuButton
          size="lg"
          tooltip="主题"
          class="group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:justify-center data-open:bg-sidebar-accent"
        >
          <div
            class="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg"
          >
            <Palette class="size-4" />
          </div>
          <div class="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
            <span class="truncate font-semibold">主题</span>
            <span class="text-sidebar-foreground/70 truncate text-xs">外观与布局</span>
          </div>
          <SlidersHorizontal class="ml-auto size-4 group-data-[collapsible=icon]:hidden" />
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="end" :side-offset="8" class="min-w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel>主题</DropdownMenuLabel>
          <DropdownMenuRadioGroup :model-value="theme.mode" @update:model-value="onModeChange">
            <DropdownMenuRadioItem
              v-for="option in modeOptions"
              :key="option.value"
              :value="option.value"
              :close-on-click="false"
            >
              <Sun v-if="option.value === 'light'" />
              <Moon v-else-if="option.value === 'dark'" />
              <Monitor v-else />
              {{ option.label }}
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuLabel class="flex items-center gap-1.5">
            <Palette class="size-3" />
            色板
          </DropdownMenuLabel>
          <DropdownMenuRadioGroup :model-value="activePreset" @update:model-value="onPresetChange">
            <DropdownMenuRadioItem
              v-for="preset in PRESETS"
              :key="preset.id"
              :value="preset.id"
              :close-on-click="false"
            >
              <span
                aria-hidden="true"
                class="ring-foreground/15 size-3 rounded-full ring-1"
                :style="{ backgroundColor: `var(${preset.swatch})` }"
              />
              {{ preset.label }}
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem @select="theme.setPanelOpen(true)">
          <SlidersHorizontal />
          外观与布局…
          <DropdownMenuShortcut>⌥⌘T</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </SidebarMenuItem>
</template>
