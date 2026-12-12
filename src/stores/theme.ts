import { defineStore } from "pinia";
import { ref } from "vue";

import { createSerializer } from "@/lib/serializer";
import { onStorageChange, readStorage, writeStorage } from "@/lib/storage";
import {
  DEFAULT_ACCENT,
  DEFAULT_CONFIG,
  DEFAULT_SURFACE,
  STORAGE_KEY,
  STYLE_PRESETS,
  normalizeConfig,
} from "@/lib/theme";

import type {
  MotionEasing,
  PageTransition,
  ThemeConfig,
  ThemeDensity,
  ThemeFont,
  ThemeMode,
  ThemeMotion,
  ThemePresetId,
  ThemeStyleId,
  ThemeTint,
} from "@/lib/theme";

/**
 * 持久化数据结构版本，与 React 版保持一致
 */
const STORAGE_VERSION = 4;

/**
 * 取出持久化包装里的 state 字段
 *
 * @param value - LocalStorage 中的原始数据
 *
 * @returns 主题配置候选值
 */
const unwrapPersisted = (value: unknown): unknown => {
  if (typeof value !== "object" || value === null) return value;
  if (!("state" in value)) return value;
  return value.state;
};

/**
 * 把旧版裸配置迁移为当前存储结构
 *
 * 必须在创建 store 之前执行，否则首次读取会拿到旧格式。
 */
const migrateLegacyStorage = (): void => {
  const raw = readStorage(STORAGE_KEY);
  if (raw === null || typeof raw !== "object") return;
  if ("state" in raw) return;
  writeStorage(STORAGE_KEY, { state: normalizeConfig(raw), version: STORAGE_VERSION });
};

migrateLegacyStorage();

/**
 * 主题 store：持久化配置 + 非持久化的面板开关
 *
 * 所有主题组件共享同一份状态；持久化字段写入 localStorage，面板开关只留在内存。
 */
export const useThemeStore = defineStore(
  "theme",
  () => {
    const stored = normalizeConfig(unwrapPersisted(readStorage(STORAGE_KEY)));

    const mode = ref<ThemeMode>(stored.mode);
    const preset = ref<ThemePresetId>(stored.preset);
    const primary = ref<ThemeTint | null>(stored.primary);
    const surface = ref<ThemeTint>(stored.surface);
    const accent = ref<ThemeTint>(stored.accent);
    const radius = ref<number>(stored.radius);
    const border = ref<number>(stored.border);
    const font = ref<ThemeFont>(stored.font);
    const fontSize = ref<number>(stored.fontSize);
    const motion = ref<ThemeMotion>(stored.motion);
    const density = ref<ThemeDensity>(stored.density);
    const pageTransition = ref<PageTransition>(stored.pageTransition);
    const motionDuration = ref<number>(stored.motionDuration);
    const motionEasing = ref<MotionEasing>(stored.motionEasing);
    const panelOpen = ref(false);

    /**
     * 汇总当前配置
     *
     * @returns 完整的主题配置
     */
    const snapshot = (): ThemeConfig => ({
      mode: mode.value,
      preset: preset.value,
      primary: primary.value,
      surface: surface.value,
      accent: accent.value,
      radius: radius.value,
      border: border.value,
      font: font.value,
      fontSize: fontSize.value,
      motion: motion.value,
      density: density.value,
      pageTransition: pageTransition.value,
      motionDuration: motionDuration.value,
      motionEasing: motionEasing.value,
    });

    /**
     * 用外部配置覆盖当前状态
     *
     * @param config - 待应用的配置
     */
    const applyConfig = (config: ThemeConfig): void => {
      mode.value = config.mode;
      preset.value = config.preset;
      primary.value = config.primary;
      surface.value = config.surface;
      accent.value = config.accent;
      radius.value = config.radius;
      border.value = config.border;
      font.value = config.font;
      fontSize.value = config.fontSize;
      motion.value = config.motion;
      density.value = config.density;
      pageTransition.value = config.pageTransition;
      motionDuration.value = config.motionDuration;
      motionEasing.value = config.motionEasing;
    };

    // 跨标签页同步：内容一致时跳过，避免两个标签页互相回写
    onStorageChange(STORAGE_KEY, (raw) => {
      const next = normalizeConfig(unwrapPersisted(raw));
      if (JSON.stringify(next) === JSON.stringify(snapshot())) return;
      applyConfig(next);
    });

    /**
     * 切换明暗模式
     *
     * @param next - 目标模式
     */
    const setMode = (next: ThemeMode): void => {
      mode.value = next;
    };

    /**
     * 切换品牌色板，同时清除自定义品牌色
     *
     * @param next - 目标色板
     */
    const setPreset = (next: ThemePresetId): void => {
      preset.value = next;
      primary.value = null;
    };

    /**
     * 设置自定义品牌色
     *
     * @param next - 自定义色；null 表示回到色板配色
     */
    const setPrimary = (next: ThemeTint | null): void => {
      primary.value = next;
    };

    /**
     * 设置界面色调
     *
     * @param next - 色调配置
     */
    const setSurface = (next: ThemeTint): void => {
      surface.value = next;
    };

    /**
     * 设置强调色
     *
     * @param next - 色调配置
     */
    const setAccent = (next: ThemeTint): void => {
      accent.value = next;
    };

    /**
     * 设置圆角基准值
     *
     * @param next - 圆角（rem）
     */
    const setRadius = (next: number): void => {
      radius.value = next;
    };

    /**
     * 设置边框强度
     *
     * @param next - 强度（0–1）
     */
    const setBorder = (next: number): void => {
      border.value = next;
    };

    /**
     * 设置界面字体
     *
     * @param next - 字体标识
     */
    const setFont = (next: ThemeFont): void => {
      font.value = next;
    };

    /**
     * 设置根字号
     *
     * @param next - 字号（px）
     */
    const setFontSize = (next: number): void => {
      fontSize.value = next;
    };

    /**
     * 设置动效偏好
     *
     * @param next - 动效偏好
     */
    const setMotion = (next: ThemeMotion): void => {
      motion.value = next;
    };

    /**
     * 设置界面密度
     *
     * @param next - 密度
     */
    const setDensity = (next: ThemeDensity): void => {
      density.value = next;
    };

    /**
     * 设置页面入场方式
     *
     * @param next - 入场方式
     */
    const setPageTransition = (next: PageTransition): void => {
      pageTransition.value = next;
    };

    /**
     * 设置动效时长
     *
     * @param next - 时长（ms）
     */
    const setMotionDuration = (next: number): void => {
      motionDuration.value = next;
    };

    /**
     * 设置动效缓动
     *
     * @param next - 缓动标识
     */
    const setMotionEasing = (next: MotionEasing): void => {
      motionEasing.value = next;
    };

    /**
     * 应用一键风格（不改品牌色与明暗模式）
     *
     * @param style - 风格标识
     */
    const applyStyle = (style: ThemeStyleId): void => {
      const target = STYLE_PRESETS.find((item) => item.id === style);
      if (target === undefined) return;
      surface.value = { ...target.config.surface };
      accent.value = { ...target.config.accent };
      radius.value = target.config.radius;
      border.value = target.config.border;
      font.value = target.config.font;
      fontSize.value = target.config.fontSize;
      motion.value = target.config.motion;
    };

    /**
     * 导入配置：非法字段会被补全为默认值
     *
     * @param config - 任意来源的配置
     */
    const importConfig = (config: unknown): void => {
      applyConfig(normalizeConfig(config));
    };

    /**
     * 恢复默认主题
     */
    const reset = (): void => {
      applyConfig({ ...DEFAULT_CONFIG, surface: { ...DEFAULT_SURFACE }, accent: { ...DEFAULT_ACCENT } });
    };

    /**
     * 打开或关闭外观设置面板
     *
     * @param next - 是否打开
     */
    const setPanelOpen = (next: boolean): void => {
      panelOpen.value = next;
    };

    return {
      mode,
      preset,
      primary,
      surface,
      accent,
      radius,
      border,
      font,
      fontSize,
      motion,
      density,
      pageTransition,
      motionDuration,
      motionEasing,
      panelOpen,
      snapshot,
      setMode,
      setPreset,
      setPrimary,
      setSurface,
      setAccent,
      setRadius,
      setBorder,
      setFont,
      setFontSize,
      setMotion,
      setDensity,
      setPageTransition,
      setMotionDuration,
      setMotionEasing,
      applyStyle,
      importConfig,
      reset,
      setPanelOpen,
    };
  },
  {
    persist: {
      key: STORAGE_KEY,
      storage: localStorage,
      pick: [
        "mode",
        "preset",
        "primary",
        "surface",
        "accent",
        "radius",
        "border",
        "font",
        "fontSize",
        "motion",
        "density",
        "pageTransition",
        "motionDuration",
        "motionEasing",
      ],
      serializer: createSerializer(STORAGE_VERSION, (value) => ({ ...normalizeConfig(value) })),
    },
  },
);
