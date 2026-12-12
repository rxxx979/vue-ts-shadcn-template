import { usePreferredContrast, usePreferredDark, usePreferredReducedMotion } from "@vueuse/core";
import { computed, onScopeDispose, watch, watchEffect } from "vue";

import { applyTheme } from "@/lib/theme";
import { useAppStore } from "@/stores/app";
import { useThemeStore } from "@/stores/theme";

import type { ThemeConfig, ThemeMotion } from "@/lib/theme";

/**
 * 主题同步：把配置写到 `<html>`，并处理系统偏好、文档标题与快捷键
 *
 * 在应用根组件调用一次即可；首帧由 `index.html` 的内联脚本预先处理。
 */
export const useThemeSync = (): void => {
  const theme = useThemeStore();
  const app = useAppStore();

  const systemDark = usePreferredDark();
  const systemReducedMotion = usePreferredReducedMotion();
  const preferredContrast = usePreferredContrast();

  /**
   * 显式模式优先；仅 system 模式才采用系统偏好
   */
  const dark = computed(() => theme.mode === "dark" || (theme.mode === "system" && systemDark.value));

  /**
   * 当前主题配置；直接复用 store 的 snapshot，避免重复维护字段列表
   */
  const config = computed<ThemeConfig>(() => theme.snapshot());

  /**
   * Auto 档解析为具体动效偏好
   */
  const resolvedMotion = computed<ThemeMotion>(() => {
    if (theme.motion !== "auto") return theme.motion;
    return systemReducedMotion.value === "reduce" ? "reduced" : "full";
  });

  watch(
    [config, dark, resolvedMotion],
    () => {
      applyTheme(config.value, dark.value, resolvedMotion.value);
    },
    { immediate: true },
  );

  // 系统高对比度偏好：只响应不持久化，CSS 按 data-contrast 增强对比
  watchEffect(() => {
    document.documentElement.dataset.contrast = preferredContrast.value;
  });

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
