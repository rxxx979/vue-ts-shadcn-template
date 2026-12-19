import type { AppearanceOption } from "@/lib/appearance-options";
import type {
  BackgroundPattern,
  ContentPadding,
  ContentWidth,
  HeaderHeight,
  HeaderStyle,
  MenuDisplay,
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
  { value: "floating", label: "浮动" },
  { value: "sidebar", label: "标准" },
];

export const COLLAPSIBLE_OPTIONS: ReadonlyArray<AppearanceOption<SidebarCollapsible>> = [
  { value: "icon", label: "图标" },
  { value: "offcanvas", label: "抽屉" },
];

export const MENU_DISPLAY_OPTIONS: ReadonlyArray<AppearanceOption<MenuDisplay>> = [
  { value: "text", label: "文本菜单" },
  { value: "icon-text", label: "图标 + 文本" },
];

export const CONTENT_WIDTH_OPTIONS: ReadonlyArray<AppearanceOption<ContentWidth>> = [
  { value: "fluid", label: "流式" },
  { value: "boxed", label: "盒式" },
];

export const CONTENT_PADDING_OPTIONS: ReadonlyArray<AppearanceOption<ContentPadding>> = [
  { value: "none", label: "无" },
  { value: "normal", label: "常规" },
  { value: "wide", label: "宽" },
];

export const PATTERN_OPTIONS: ReadonlyArray<AppearanceOption<BackgroundPattern>> = [
  { value: "none", label: "无" },
  { value: "dots", label: "点阵" },
  { value: "grid", label: "网格" },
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
