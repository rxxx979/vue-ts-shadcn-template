import { useColorMode as useVueUseColorMode } from "@vueuse/core";
import { computed } from "vue";

/**
 * 颜色模式偏好
 */
export type ColorModePreference = "light" | "dark" | "system";

/**
 * 读取 @vueuse/core 的颜色模式存储
 *
 * Nuxt UI 的颜色模式插件使用同一个存储键驱动 `<html class="dark">`。
 *
 * @returns 偏好与解析后的实际模式
 */
export const useColorMode = (): {
  readonly preference: Readonly<{ value: ColorModePreference }>;
  readonly mode: Readonly<{ value: "light" | "dark" }>;
  setPreference: (value: ColorModePreference) => void;
} => {
  const { store, system } = useVueUseColorMode();

  const preference = computed<ColorModePreference>(() => {
    if (store.value === "dark") return "dark";
    if (store.value === "light") return "light";
    return "system";
  });

  const mode = computed<"light" | "dark">(() => {
    if (preference.value === "system") return system.value === "dark" ? "dark" : "light";
    return preference.value;
  });

  const setPreference = (value: ColorModePreference): void => {
    store.value = value === "system" ? "auto" : value;
  };

  return { preference, mode, setPreference };
};
