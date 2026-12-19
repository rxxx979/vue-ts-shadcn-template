import { defineStore } from "pinia";
import { ref } from "vue";

import { persistedStore } from "@/lib/persist";

/**
 * 侧边栏位置
 */
export type SidebarSide = "left" | "right";

/**
 * 侧边栏视觉变体
 */
export type SidebarVariant = "inset" | "floating" | "sidebar";

/**
 * 折叠方式
 */
export type SidebarCollapsible = "icon" | "offcanvas";

/**
 * 侧栏菜单项的显示方式
 */
export type MenuDisplay = "text" | "icon-text";

/**
 * 内容区宽度
 */
export type ContentWidth = "fluid" | "boxed";

/**
 * 顶栏高度
 */
export type HeaderHeight = "compact" | "standard";

/**
 * 内容区内边距档位
 */
export type ContentPadding = "none" | "normal" | "wide";

/**
 * 顶栏材质
 */
export type HeaderStyle = "glass" | "solid";

/**
 * 内容区背景纹理
 */
export type BackgroundPattern = "none" | "dots" | "grid";

/**
 * 布局配置
 */
export interface LayoutConfig {
  readonly side: SidebarSide;
  readonly variant: SidebarVariant;
  readonly collapsible: SidebarCollapsible;
  readonly menuDisplay: MenuDisplay;
  readonly width: number;
  readonly floatingGap: number;
  readonly open: boolean;
  readonly contentWidth: ContentWidth;
  readonly headerHeight: HeaderHeight;
  readonly contentPadding: ContentPadding;
  readonly headerStyle: HeaderStyle;
  readonly pattern: BackgroundPattern;
}

/**
 * 持久化键
 */
const STORAGE_KEY = "layout";

/**
 * 持久化结构版本
 */
const STORAGE_VERSION = 11;

/**
 * 默认布局
 */
export const DEFAULT_LAYOUT: LayoutConfig = {
  side: "left",
  variant: "inset",
  collapsible: "icon",
  menuDisplay: "icon-text",
  width: 16,
  floatingGap: 1,
  open: true,
  contentWidth: "fluid",
  headerHeight: "standard",
  contentPadding: "normal",
  headerStyle: "glass",
  pattern: "none",
};

/**
 * 把数值限制在闭区间内
 *
 * @param value - 原始值
 * @param min - 下限
 * @param max - 上限
 *
 * @returns 限制后的值
 */
const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), max);

/**
 * 校验并补全任意来源的布局配置
 *
 * @param value - 待校验值
 *
 * @returns 完整的布局配置
 */
export const normalizeLayout = (value: unknown): LayoutConfig => {
  const data = (typeof value === "object" && value !== null ? value : {}) as Partial<LayoutConfig>;

  return {
    side: data.side === "right" ? "right" : DEFAULT_LAYOUT.side,
    variant: data.variant === "floating" || data.variant === "sidebar" ? data.variant : DEFAULT_LAYOUT.variant,
    collapsible: data.collapsible === "offcanvas" ? "offcanvas" : DEFAULT_LAYOUT.collapsible,
    menuDisplay: data.menuDisplay === "text" ? data.menuDisplay : DEFAULT_LAYOUT.menuDisplay,
    width: typeof data.width === "number" ? clamp(data.width, 14, 22) : DEFAULT_LAYOUT.width,
    floatingGap: typeof data.floatingGap === "number" ? clamp(data.floatingGap, 0.5, 2) : DEFAULT_LAYOUT.floatingGap,
    open: typeof data.open === "boolean" ? data.open : DEFAULT_LAYOUT.open,
    contentWidth: data.contentWidth === "boxed" ? "boxed" : DEFAULT_LAYOUT.contentWidth,
    headerHeight: data.headerHeight === "compact" ? "compact" : DEFAULT_LAYOUT.headerHeight,
    contentPadding:
      data.contentPadding === "none" || data.contentPadding === "wide"
        ? data.contentPadding
        : DEFAULT_LAYOUT.contentPadding,
    headerStyle: data.headerStyle === "solid" ? "solid" : DEFAULT_LAYOUT.headerStyle,
    pattern: data.pattern === "dots" || data.pattern === "grid" ? data.pattern : DEFAULT_LAYOUT.pattern,
  };
};

const persisted = persistedStore<LayoutConfig>({
  key: STORAGE_KEY,
  version: STORAGE_VERSION,
  normalize: normalizeLayout,
  pick: [
    "side",
    "variant",
    "collapsible",
    "menuDisplay",
    "width",
    "floatingGap",
    "open",
    "contentWidth",
    "headerHeight",
    "contentPadding",
    "headerStyle",
    "pattern",
  ],
});

/**
 * 布局 store：驱动侧边栏与内容区布局
 */
export const useLayoutStore = defineStore(
  "layout",
  () => {
    const stored = persisted.read();

    const side = ref<SidebarSide>(stored.side);
    const variant = ref<SidebarVariant>(stored.variant);
    const collapsible = ref<SidebarCollapsible>(stored.collapsible);
    const menuDisplay = ref<MenuDisplay>(stored.menuDisplay);
    const width = ref<number>(stored.width);
    const floatingGap = ref<number>(stored.floatingGap);
    const open = ref<boolean>(stored.open);
    const contentWidth = ref<ContentWidth>(stored.contentWidth);
    const headerHeight = ref<HeaderHeight>(stored.headerHeight);
    const contentPadding = ref<ContentPadding>(stored.contentPadding);
    const headerStyle = ref<HeaderStyle>(stored.headerStyle);
    const pattern = ref<BackgroundPattern>(stored.pattern);

    /**
     * 汇总当前配置
     *
     * @returns 完整的布局配置
     */
    const snapshot = (): LayoutConfig => ({
      side: side.value,
      variant: variant.value,
      collapsible: collapsible.value,
      menuDisplay: menuDisplay.value,
      width: width.value,
      floatingGap: floatingGap.value,
      open: open.value,
      contentWidth: contentWidth.value,
      headerHeight: headerHeight.value,
      contentPadding: contentPadding.value,
      headerStyle: headerStyle.value,
      pattern: pattern.value,
    });

    /**
     * 用外部配置覆盖当前状态
     *
     * @param config - 待应用的配置
     */
    const applyConfig = (config: LayoutConfig): void => {
      side.value = config.side;
      variant.value = config.variant;
      collapsible.value = config.collapsible;
      menuDisplay.value = config.menuDisplay;
      width.value = config.width;
      floatingGap.value = config.floatingGap;
      open.value = config.open;
      contentWidth.value = config.contentWidth;
      headerHeight.value = config.headerHeight;
      contentPadding.value = config.contentPadding;
      headerStyle.value = config.headerStyle;
      pattern.value = config.pattern;
    };

    persisted.sync(snapshot, applyConfig);

    const setSide = (next: SidebarSide): void => {
      side.value = next;
    };

    const setVariant = (next: SidebarVariant): void => {
      variant.value = next;
    };

    const setCollapsible = (next: SidebarCollapsible): void => {
      collapsible.value = next;
    };

    /**
     * 设置侧栏菜单项的显示方式
     *
     * @param next - 文本或图标 + 文本
     */
    const setMenuDisplay = (next: MenuDisplay): void => {
      menuDisplay.value = next;
    };

    /**
     * 设置展开宽度
     *
     * @param next - 宽度（rem，14–22）
     */
    const setWidth = (next: number): void => {
      width.value = clamp(next, 14, 22);
    };

    /**
     * 设置浮动侧栏的四边间距
     *
     * @param next - 间距（rem，0.5–2）
     */
    const setFloatingGap = (next: number): void => {
      floatingGap.value = clamp(next, 0.5, 2);
    };

    /**
     * 设置展开状态
     *
     * @param next - 是否展开
     */
    const setOpen = (next: boolean): void => {
      open.value = next;
    };

    const setContentWidth = (next: ContentWidth): void => {
      contentWidth.value = next;
    };

    const setHeaderHeight = (next: HeaderHeight): void => {
      headerHeight.value = next;
    };

    const setContentPadding = (next: ContentPadding): void => {
      contentPadding.value = next;
    };

    const setHeaderStyle = (next: HeaderStyle): void => {
      headerStyle.value = next;
    };

    const setPattern = (next: BackgroundPattern): void => {
      pattern.value = next;
    };

    /**
     * 导入配置：非法字段会被补全为默认值
     *
     * @param config - 任意来源的配置
     */
    const importConfig = (config: unknown): void => {
      applyConfig(normalizeLayout(config));
    };

    /**
     * 恢复默认布局
     */
    const resetLayout = (): void => {
      applyConfig({ ...DEFAULT_LAYOUT });
    };

    return {
      side,
      variant,
      collapsible,
      menuDisplay,
      width,
      floatingGap,
      open,
      contentWidth,
      headerHeight,
      contentPadding,
      headerStyle,
      pattern,
      snapshot,
      setSide,
      setVariant,
      setCollapsible,
      setMenuDisplay,
      setWidth,
      setFloatingGap,
      setOpen,
      setContentWidth,
      setHeaderHeight,
      setContentPadding,
      setHeaderStyle,
      setPattern,
      importConfig,
      resetLayout,
    };
  },
  {
    persist: persisted.persist,
  },
);
