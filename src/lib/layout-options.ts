import type { TokenDensity } from "@/lib/appearance";
import type { AppearanceOption } from "@/lib/appearance-options";
import type {
  ContentWidth,
  HeaderHeight,
  HeaderStyle,
  MenuDisplay,
  ShellLayout,
  SidebarCollapsible,
  SidebarSide,
  SidebarVariant,
} from "@/stores/layout";

export const SIDE_OPTIONS: ReadonlyArray<AppearanceOption<SidebarSide>> = [
  { value: "left", label: "左侧" },
  { value: "right", label: "右侧" },
];

export const VARIANT_OPTIONS: ReadonlyArray<AppearanceOption<SidebarVariant>> = [
  { value: "inset", label: "无边框" },
  { value: "sidebar", label: "标准" },
];

export const COLLAPSIBLE_OPTIONS: ReadonlyArray<AppearanceOption<SidebarCollapsible>> = [
  { value: "icon", label: "只显示图标" },
  { value: "offcanvas", label: "完全收起" },
];

export const MENU_DISPLAY_OPTIONS: ReadonlyArray<AppearanceOption<MenuDisplay>> = [
  { value: "text", label: "仅文字" },
  { value: "icon-text", label: "图标和文字" },
];

export const SHELL_LAYOUT_OPTIONS: ReadonlyArray<AppearanceOption<ShellLayout>> = [
  { value: "docked", label: "贴边" },
  { value: "floating", label: "整体浮动" },
];

export type LayoutScale = "compact" | "standard" | "relaxed";

export interface LayoutScalePreset extends AppearanceOption<LayoutScale> {
  readonly width: number;
  readonly headerHeight: HeaderHeight;
  readonly contentPadding: number;
  readonly density: TokenDensity;
}

export const LAYOUT_SCALE_PRESETS: readonly LayoutScalePreset[] = [
  {
    value: "compact",
    label: "紧凑",
    width: 14,
    headerHeight: "compact",
    contentPadding: 16,
    density: "compact",
  },
  {
    value: "standard",
    label: "标准",
    width: 16,
    headerHeight: "standard",
    contentPadding: 16,
    density: "comfortable",
  },
  {
    value: "relaxed",
    label: "宽松",
    width: 18,
    headerHeight: "standard",
    contentPadding: 24,
    density: "comfortable",
  },
];

export const LAYOUT_SCALE_OPTIONS: ReadonlyArray<AppearanceOption<LayoutScale>> = LAYOUT_SCALE_PRESETS;

export const STICKY_HEADER_OPTIONS: ReadonlyArray<AppearanceOption<"fixed" | "scroll">> = [
  { value: "fixed", label: "固定" },
  { value: "scroll", label: "随内容滚动" },
];

export const CONTENT_WIDTH_OPTIONS: ReadonlyArray<AppearanceOption<ContentWidth>> = [
  { value: "fluid", label: "全宽" },
  { value: "boxed", label: "固定宽度" },
];

export const HEADER_STYLE_OPTIONS: ReadonlyArray<AppearanceOption<HeaderStyle>> = [
  { value: "glass", label: "毛玻璃" },
  { value: "solid", label: "纯色" },
];

export const HEADER_HEIGHT_OPTIONS: ReadonlyArray<AppearanceOption<HeaderHeight>> = [
  { value: "standard", label: "标准" },
  { value: "compact", label: "紧凑" },
];

/**
 * 查找选项的可读标签
 *
 * @param options - 选项列表
 * @param value - 当前值
 *
 * @returns 对应的可读标签
 */
export const optionLabel = <T extends string>(options: ReadonlyArray<AppearanceOption<T>>, value: T): string =>
  options.find((option) => option.value === value)?.label ?? value;
