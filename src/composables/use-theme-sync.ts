import { usePreferredDark } from "@vueuse/core";
import { computed, onScopeDispose, watch, watchEffect } from "vue";

import { applyTheme } from "@/lib/theme";
import { useAppStore } from "@/stores/app";
import { useThemeStore } from "@/stores/theme";

import type { ThemeConfig } from "@/lib/theme";

/**
 * 主题同步：把配置写到 `<html>`，并处理系统偏好、文档标题与快捷键
 *
 * 在应用根组件调用一次即可；首帧由 `index.html` 的内联脚本预先处理。
 */
export const useThemeSync = (): void => {
  const theme = useThemeStore();
  const app = useAppStore();

  const systemDark = usePreferredDark();

  /**
   * 显式模式优先；仅 system 模式才采用系统偏好
   */
  const dark = computed(() => theme.mode === "dark" || (theme.mode === "system" && systemDark.value));

  /**
   * 当前主题配置
   */
  const config = computed<ThemeConfig>(() => ({
    mode: theme.mode,
    preset: theme.preset,
    primary: theme.primary,
    surface: theme.surface,
    accent: theme.accent,
    radius: theme.radius,
    border: theme.border,
    font: theme.font,
    fontSize: theme.fontSize,
    motion: theme.motion,
    pageTransition: theme.pageTransition,
    motionDuration: theme.motionDuration,
    motionEasing: theme.motionEasing,
  }));

  watch(
    [config, dark],
    () => {
      applyTheme(config.value, dark.value);
    },
    { immediate: true, deep: true },
  );

  watchEffect(() => {
    document.title = app.appName;
  });

  /**
   * ⌥⌘T / Ctrl+Alt+T 打开外观面板
   *
   * @param event - 键盘事件
   */
  const handleKeydown = (event: KeyboardEvent): void => {
    if (event.key.toLowerCase() !== "t" || !event.altKey || !(event.metaKey || event.ctrlKey)) return;
    event.preventDefault();
    theme.setPanelOpen(true);
  };

  globalThis.addEventListener("keydown", handleKeydown);
  onScopeDispose(() => {
    globalThis.removeEventListener("keydown", handleKeydown);
  });
};
