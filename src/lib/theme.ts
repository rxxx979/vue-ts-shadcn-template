/**
 * 主题模型与 DOM 应用
 *
 * 只负责「配置 → CSS 变量」的纯逻辑，状态由 `stores/theme.ts` 持有：
 *
 * - 品牌色：`preset` 决定，`primary` 自定义后覆盖内联变量
 * - 界面色调：`surface` 写入 `--surface-h/--surface-c`，派生背景 / 侧栏 / 边框
 * - 强调色：`accent` 写入 `--accent-h/--accent-c`，派生悬停 / 选中态
 * - 首帧由 `index.html` 内联脚本按同一份持久化数据预先应用
 */

/**
 * 明暗模式；`system` 跟随操作系统偏好
 */
export type ThemeMode = "light" | "dark" | "system";

/**
 * 内置品牌色板标识
 */
export type ThemePresetId = "neutral" | "blue" | "indigo" | "violet" | "emerald" | "cyan" | "amber" | "orange" | "rose";

/**
 * 字体选项
 */
export type ThemeFont = "geist" | "sans" | "serif" | "mono";

/**
 * 动效偏好；`reduced` 时全局关闭动画与过渡，`auto` 跟随系统偏好
 */
export type ThemeMotion = "full" | "reduced" | "auto";

/**
 * 界面密度；`compact` 收紧全局间距刻度
 */
export type ThemeDensity = "comfortable" | "compact";

/**
 * 页面入场方式
 */
export type PageTransition = "fade" | "slide" | "scale" | "none";

/**
 * 动效缓动
 */
export type MotionEasing = "ease-out" | "ease-in-out" | "linear" | "spring";

/**
 * 一键风格标识
 */
export type ThemeStyleId = "default" | "minimal" | "paper" | "contrast" | "soft";

/**
 * 可调色相与强度：强度 0–1，映射到各 token 允许的最大彩度
 */
export interface ThemeTint {
  /**
   * 色相（0–360）
   */
  readonly hue: number;
  /**
   * 强度（0–1；0 为无彩色）
   */
  readonly strength: number;
}

/**
 * 持久化的主题配置
 */
export interface ThemeConfig {
  /**
   * 明暗模式
   */
  readonly mode: ThemeMode;
  /**
   * 品牌色板
   */
  readonly preset: ThemePresetId;
  /**
   * 自定义品牌色；为 null 时使用色板配色
   */
  readonly primary: ThemeTint | null;
  /**
   * 界面色调：背景 / 侧栏 / 边框的冷暖和浓度
   */
  readonly surface: ThemeTint;
  /**
   * 强调色：悬停 / 选中态的色相与浓度
   */
  readonly accent: ThemeTint;
  /**
   * 圆角基准值（rem）
   */
  readonly radius: number;
  /**
   * 边框强度（0–1）：越大边框越清晰
   */
  readonly border: number;
  /**
   * 界面字体
   */
  readonly font: ThemeFont;
  /**
   * 根字号（px）：整体按 rem 缩放
   */
  readonly fontSize: number;
  /**
   * 动效偏好
   */
  readonly motion: ThemeMotion;
  /**
   * 界面密度：舒适或紧凑（收紧间距刻度）
   */
  readonly density: ThemeDensity;
  /**
   * 页面入场方式
   */
  readonly pageTransition: PageTransition;
  /**
   * 页面入场 / 侧边栏过渡时长（ms）
   */
  readonly motionDuration: number;
  /**
   * 动效缓动
   */
  readonly motionEasing: MotionEasing;
}

/**
 * 品牌色板定义
 */
export interface ThemePreset {
  /**
   * 色板标识（写入 `html[data-theme]`）
   */
  readonly id: ThemePresetId;
  /**
   * 设置面板显示名
   */
  readonly label: string;
  /**
   * 基色 CSS 变量名（定义在 `:root`，供色点预览）
   */
  readonly swatch: string;
  /**
   * 自定义品牌色的色相起点
   */
  readonly hue: number;
  /**
   * 自定义品牌色的彩度起点（0–0.3）
   */
  readonly chroma: number;
}

/**
 * 字体定义：`stack` 直接写入 `--app-font`
 */
export interface ThemeFontOption {
  /**
   * 字体标识
   */
  readonly id: ThemeFont;
  /**
   * 设置面板显示名
   */
  readonly label: string;
  /**
   * 完整 font-family 栈
   */
  readonly stack: string;
}

/**
 * 动效缓动选项
 */
export interface MotionEasingOption {
  /**
   * 标识
   */
  readonly id: MotionEasing;
  /**
   * 显示名
   */
  readonly label: string;
  /**
   * CSS timing-function
   */
  readonly value: string;
}

/**
 * 一键风格：只覆盖排版、圆角、边框与表面
 */
export interface ThemeStylePreset {
  /**
   * 风格标识
   */
  readonly id: ThemeStyleId;
  /**
   * 显示名
   */
  readonly label: string;
  /**
   * 覆盖的样式字段
   */
  readonly config: Pick<ThemeConfig, "surface" | "accent" | "radius" | "border" | "font" | "fontSize" | "motion">;
}

/**
 * 内置品牌色板（顺序即设置面板中的展示顺序）
 */
export const PRESETS: readonly ThemePreset[] = [
  { id: "neutral", label: "中性", swatch: "--preset-neutral", hue: 250, chroma: 0.02 },
  { id: "blue", label: "远山蓝", swatch: "--preset-blue", hue: 260, chroma: 0.2 },
  { id: "indigo", label: "靛蓝", swatch: "--preset-indigo", hue: 275, chroma: 0.21 },
  { id: "violet", label: "紫罗兰", swatch: "--preset-violet", hue: 300, chroma: 0.22 },
  { id: "emerald", label: "青翠", swatch: "--preset-emerald", hue: 160, chroma: 0.15 },
  { id: "cyan", label: "湖青", swatch: "--preset-cyan", hue: 200, chroma: 0.14 },
  { id: "amber", label: "琥珀", swatch: "--preset-amber", hue: 65, chroma: 0.14 },
  { id: "orange", label: "暖橙", swatch: "--preset-orange", hue: 45, chroma: 0.17 },
  { id: "rose", label: "玫瑰", swatch: "--preset-rose", hue: 15, chroma: 0.18 },
];

/**
 * 内置字体（Geist 为默认，其余使用系统字体栈）
 */
export const FONT_OPTIONS: readonly ThemeFontOption[] = [
  { id: "geist", label: "Geist", stack: '"Geist Variable", ui-sans-serif, system-ui, sans-serif' },
  { id: "sans", label: "无衬线", stack: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif' },
  { id: "serif", label: "衬线", stack: 'ui-serif, Georgia, "Times New Roman", serif' },
  { id: "mono", label: "等宽", stack: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" },
];

/**
 * 内置缓动
 */
export const MOTION_EASING_OPTIONS: readonly MotionEasingOption[] = [
  { id: "ease-out", label: "平滑", value: "ease-out" },
  { id: "ease-in-out", label: "柔和", value: "ease-in-out" },
  { id: "linear", label: "线性", value: "linear" },
  { id: "spring", label: "弹性", value: "cubic-bezier(0.34, 1.56, 0.64, 1)" },
];

/**
 * 品牌自定义色的最大彩度（强度 1 对应值）
 */
export const PRIMARY_MAX_CHROMA = 0.3;

/**
 * 界面色调的最大彩度（保持克制，避免背景过饱和）
 */
export const SURFACE_MAX_CHROMA = 0.03;

/**
 * 强调色的最大彩度
 */
export const ACCENT_MAX_CHROMA = 0.08;

/**
 * 默认界面色调（冷灰）
 */
export const DEFAULT_SURFACE: ThemeTint = { hue: 250, strength: 0.15 };

/**
 * 默认强调色（冷灰）
 */
export const DEFAULT_ACCENT: ThemeTint = { hue: 250, strength: 0.05 };

/**
 * 默认配置：跟随系统、中性品牌色、冷灰界面、默认圆角
 */
export const DEFAULT_CONFIG: ThemeConfig = {
  mode: "system",
  preset: "neutral",
  primary: null,
  surface: DEFAULT_SURFACE,
  accent: DEFAULT_ACCENT,
  radius: 0.625,
  border: 0.4,
  font: "geist",
  fontSize: 16,
  motion: "full",
  density: "comfortable",
  pageTransition: "slide",
  motionDuration: 200,
  motionEasing: "ease-out",
};

/**
 * 内置一键风格
 */
export const STYLE_PRESETS: readonly ThemeStylePreset[] = [
  {
    id: "default",
    label: "默认",
    config: {
      surface: { ...DEFAULT_SURFACE },
      accent: { ...DEFAULT_ACCENT },
      radius: 0.625,
      border: 0.4,
      font: "geist",
      fontSize: 16,
      motion: "full",
    },
  },
  {
    id: "minimal",
    label: "极简",
    config: {
      surface: { hue: 250, strength: 0.06 },
      accent: { hue: 250, strength: 0.02 },
      radius: 0.5,
      border: 0.25,
      font: "sans",
      fontSize: 16,
      motion: "full",
    },
  },
  {
    id: "paper",
    label: "纸感",
    config: {
      surface: { hue: 70, strength: 0.35 },
      accent: { hue: 70, strength: 0.08 },
      radius: 0.45,
      border: 0.55,
      font: "serif",
      fontSize: 16,
      motion: "full",
    },
  },
  {
    id: "contrast",
    label: "高对比",
    config: {
      surface: { hue: 250, strength: 0 },
      accent: { hue: 250, strength: 0 },
      radius: 0.5,
      border: 0.9,
      font: "sans",
      fontSize: 16,
      motion: "full",
    },
  },
  {
    id: "soft",
    label: "柔和",
    config: {
      surface: { hue: 250, strength: 0.3 },
      accent: { hue: 250, strength: 0.15 },
      radius: 1,
      border: 0.15,
      font: "geist",
      fontSize: 16,
      motion: "full",
    },
  },
];

/**
 * LocalStorage 持久化键
 */
export const STORAGE_KEY = "theme";

/**
 * 自定义品牌色需要覆盖的 token
 */
const CUSTOM_PRIMARY_PROPERTIES = [
  "--primary",
  "--primary-foreground",
  "--ring",
  "--sidebar-primary",
  "--sidebar-primary-foreground",
  "--sidebar-ring",
] as const;

/**
 * 把数值限制在闭区间内
 *
 * @param value - 原始值
 * @param min - 下限
 * @param max - 上限
 *
 * @returns 限制后的值
 */
export const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), max);

/**
 * 判断是否为合法主题模式
 *
 * @param value - 待判断值
 *
 * @returns 类型收窄结果
 */
export const isThemeMode = (value: unknown): value is ThemeMode =>
  value === "light" || value === "dark" || value === "system";

/**
 * 判断是否为合法色板标识
 *
 * @param value - 待判断值
 *
 * @returns 类型收窄结果
 */
export const isPresetId = (value: unknown): value is ThemePresetId =>
  typeof value === "string" && PRESETS.some((preset) => preset.id === value);

/**
 * 判断是否为合法字体
 *
 * @param value - 待判断值
 *
 * @returns 类型收窄结果
 */
export const isThemeFont = (value: unknown): value is ThemeFont =>
  typeof value === "string" && FONT_OPTIONS.some((font) => font.id === value);

/**
 * 判断是否为合法动效偏好
 *
 * @param value - 待判断值
 *
 * @returns 类型收窄结果
 */
export const isThemeMotion = (value: unknown): value is ThemeMotion =>
  value === "full" || value === "reduced" || value === "auto";

/**
 * 判断是否为合法密度
 *
 * @param value - 待判断值
 *
 * @returns 类型收窄结果
 */
export const isThemeDensity = (value: unknown): value is ThemeDensity => value === "comfortable" || value === "compact";

/**
 * 解析色相 + 强度，非法值返回 null
 *
 * @param value - 持久化数据中的字段
 *
 * @returns 合法的色调配置或 null
 */
const parseTint = (value: unknown): ThemeTint | null => {
  if (value === null || typeof value !== "object") return null;
  const { hue, strength } = value as Partial<ThemeTint>;
  if (typeof hue !== "number" || typeof strength !== "number") return null;
  return { hue: clamp(hue, 0, 360), strength: clamp(strength, 0, 1) };
};

/**
 * 兼容旧版的 `{ hue, chroma }` 自定义主色
 *
 * @param value - 旧版 `custom` 字段
 *
 * @returns 新模型下的品牌色或 null
 */
const parseLegacyPrimary = (value: unknown): ThemeTint | null => {
  if (value === null || typeof value !== "object") return null;
  const { hue, chroma } = value as { hue?: number; chroma?: number };
  if (typeof hue !== "number" || typeof chroma !== "number") return null;
  return { hue: clamp(hue, 0, 360), strength: clamp(chroma / PRIMARY_MAX_CHROMA, 0, 1) };
};

/**
 * 校验并补全任意来源的配置（旧版本或损坏数据）
 *
 * @param value - 待校验值
 *
 * @returns 完整的主题配置
 */
export const normalizeConfig = (value: unknown): ThemeConfig => {
  const data = (typeof value === "object" && value !== null ? value : {}) as Partial<ThemeConfig> & {
    custom?: unknown;
  };
  return {
    mode: isThemeMode(data.mode) ? data.mode : DEFAULT_CONFIG.mode,
    preset: isPresetId(data.preset) ? data.preset : DEFAULT_CONFIG.preset,
    primary: parseTint(data.primary) ?? parseLegacyPrimary(data.custom),
    surface: parseTint(data.surface) ?? { ...DEFAULT_SURFACE },
    accent: parseTint(data.accent) ?? { ...DEFAULT_ACCENT },
    radius: typeof data.radius === "number" ? clamp(data.radius, 0, 1.25) : DEFAULT_CONFIG.radius,
    border: typeof data.border === "number" ? clamp(data.border, 0, 1) : DEFAULT_CONFIG.border,
    font: isThemeFont(data.font) ? data.font : DEFAULT_CONFIG.font,
    fontSize: typeof data.fontSize === "number" ? clamp(data.fontSize, 14, 17) : DEFAULT_CONFIG.fontSize,
    motion: isThemeMotion(data.motion) ? data.motion : DEFAULT_CONFIG.motion,
    density: isThemeDensity(data.density) ? data.density : DEFAULT_CONFIG.density,
    pageTransition:
      data.pageTransition === "fade"
      || data.pageTransition === "scale"
      || data.pageTransition === "none"
      || data.pageTransition === "slide"
        ? data.pageTransition
        : DEFAULT_CONFIG.pageTransition,
    motionDuration:
      typeof data.motionDuration === "number" ? clamp(data.motionDuration, 80, 800) : DEFAULT_CONFIG.motionDuration,
    motionEasing:
      data.motionEasing === "ease-in-out" || data.motionEasing === "linear" || data.motionEasing === "spring"
        ? data.motionEasing
        : DEFAULT_CONFIG.motionEasing,
  };
};

/**
 * 按 id 查找色板
 *
 * @param id - 色板标识
 *
 * @returns 色板定义（找不到时回落到第一个）
 */
export const getPreset = (id: ThemePresetId): ThemePreset => PRESETS.find((preset) => preset.id === id) ?? PRESETS[0];

/**
 * 按 id 取缓动值
 *
 * @param easing - 缓动标识
 *
 * @returns CSS timing-function
 */
export const getEasingValue = (easing: MotionEasing): string =>
  MOTION_EASING_OPTIONS.find((option) => option.id === easing)?.value ?? "ease-out";

/**
 * 应用自定义品牌色；无自定义时移除内联变量，回落到色板
 *
 * @param root - 文档根元素
 * @param primary - 自定义品牌色
 * @param dark - 是否暗色
 */
const applyPrimary = (root: HTMLElement, primary: ThemeTint | null, dark: boolean): void => {
  if (!primary) {
    for (const property of CUSTOM_PRIMARY_PROPERTIES) root.style.removeProperty(property);
    return;
  }

  // 强度越高越压暗，保证高饱和青绿系上的白字仍有足够对比度
  const lightness = dark ? 0.7 : 0.51 - Math.max(0, primary.strength - 0.5) * 0.12;
  const color = `oklch(${lightness} ${primary.strength * PRIMARY_MAX_CHROMA} ${primary.hue})`;
  const foreground = dark ? "oklch(0.16 0 0)" : "oklch(0.985 0 0)";

  root.style.setProperty("--primary", color);
  root.style.setProperty("--primary-foreground", foreground);
  root.style.setProperty("--ring", color);
  root.style.setProperty("--sidebar-primary", color);
  root.style.setProperty("--sidebar-primary-foreground", foreground);
  root.style.setProperty("--sidebar-ring", color);
};

/**
 * 把主题配置应用到 `<html>`
 *
 * @param config - 主题配置
 * @param dark - 解析后的明暗结果
 * @param motion - 解析后的动效偏好；`auto` 由调用方解析为 `full` 或 `reduced`
 */
export const applyTheme = (config: ThemeConfig, dark: boolean, motion: ThemeMotion = config.motion): void => {
  const root = document.documentElement;

  root.classList.toggle("dark", dark);
  // 中性色板走 :root / .dark 的默认值，不写 data-theme
  if (config.preset === "neutral") {
    delete root.dataset.theme;
  } else {
    root.dataset.theme = config.preset;
  }
  root.style.colorScheme = dark ? "dark" : "light";
  root.style.setProperty("--radius", `${config.radius}rem`);
  root.style.setProperty("--border-strength", String(config.border));
  root.style.setProperty(
    "--app-font",
    FONT_OPTIONS.find((font) => font.id === config.font)?.stack ?? FONT_OPTIONS[0].stack,
  );
  root.style.fontSize = `${config.fontSize}px`;
  root.dataset.motion = motion;
  root.dataset.density = config.density;
  root.dataset.pageTransition = config.pageTransition;
  root.style.setProperty("--motion-duration", `${config.motionDuration}ms`);
  root.style.setProperty("--motion-ease", getEasingValue(config.motionEasing));
  // 图表色板跟随品牌色相，避免图表与主题脱节
  root.style.setProperty("--chart-h", String(config.primary?.hue ?? getPreset(config.preset).hue));
  root.style.setProperty("--surface-h", String(config.surface.hue));
  root.style.setProperty("--surface-c", (config.surface.strength * SURFACE_MAX_CHROMA).toFixed(4));
  root.style.setProperty("--accent-h", String(config.accent.hue));
  root.style.setProperty("--accent-c", (config.accent.strength * ACCENT_MAX_CHROMA).toFixed(4));
  applyPrimary(root, config.primary, dark);
};
