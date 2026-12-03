<script setup lang="ts">
import { Monitor, Moon, Palette, PanelLeft, Sun } from "@lucide/vue";
import { useRouter } from "vue-router";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { Kbd } from "@/components/ui/kbd";
import { navigation } from "@/router/navigation";
import { useLayoutStore } from "@/stores/layout";
import { useThemeStore } from "@/stores/theme";

import type { ThemeMode } from "@/lib/theme";

const { open = false } = defineProps<{
  /**
   * 面板是否打开
   */
  open?: boolean;
}>();

const emit = defineEmits<{
  "update:open": [value: boolean];
}>();

const router = useRouter();
const theme = useThemeStore();
const layout = useLayoutStore();

/**
 * 关闭面板
 */
const close = (): void => {
  emit("update:open", false);
};

/**
 * 跳转到指定路由并关闭面板
 *
 * @param path - 目标路径
 */
const go = (path: string): void => {
  void router.push(path);
  close();
};

/**
 * 切换明暗模式并关闭面板
 *
 * @param mode - 目标模式
 */
const chooseMode = (mode: ThemeMode): void => {
  theme.setMode(mode);
  close();
};

/**
 * 打开外观面板
 */
const openAppearance = (): void => {
  theme.setPanelOpen(true);
  close();
};

/**
 * 切换侧边栏展开状态
 */
const toggleSidebar = (): void => {
  layout.setOpen(!layout.open);
  close();
};
</script>

<template>
  <CommandDialog
    :open="open"
    title="命令面板"
    description="搜索页面、切换主题或执行操作"
    @update:open="emit('update:open', $event)"
  >
    <CommandInput placeholder="搜索页面、主题或操作…" />
    <CommandList class="max-h-96">
      <CommandEmpty>没有找到匹配项。</CommandEmpty>

      <CommandGroup heading="页面">
        <CommandItem
          v-for="entry in navigation"
          :key="entry.path"
          :value="`${entry.title} ${entry.path}`"
          @select="go(entry.path)"
        >
          <component :is="entry.icon" v-if="entry.icon" />
          {{ entry.title }}
        </CommandItem>
      </CommandGroup>

      <CommandSeparator />

      <CommandGroup heading="外观">
        <CommandItem value="浅色 light mode" @select="chooseMode('light')">
          <Sun />
          浅色
        </CommandItem>
        <CommandItem value="深色 dark mode" @select="chooseMode('dark')">
          <Moon />
          深色
        </CommandItem>
        <CommandItem value="跟随系统 system mode" @select="chooseMode('system')">
          <Monitor />
          跟随系统
        </CommandItem>
        <CommandItem value="外观与布局 appearance theme layout" @select="openAppearance">
          <Palette />
          外观与布局
          <CommandShortcut>⌥⌘T</CommandShortcut>
        </CommandItem>
      </CommandGroup>

      <CommandSeparator />

      <CommandGroup heading="布局">
        <CommandItem value="侧边栏 sidebar toggle" @select="toggleSidebar">
          <PanelLeft />
          {{ layout.open ? "收起侧边栏" : "展开侧边栏" }}
          <CommandShortcut>⌘B</CommandShortcut>
        </CommandItem>
      </CommandGroup>
    </CommandList>

    <div class="text-muted-foreground flex items-center justify-between border-t px-3 py-2 text-[11px]">
      <span>↑↓ 选择 · ↵ 打开 · esc 关闭</span>
      <Kbd>⌘K</Kbd>
    </div>
  </CommandDialog>
</template>
