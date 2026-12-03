import { defineStore } from "pinia";
import { ref } from "vue";

import { createSerializer } from "@/lib/serializer";
import { onStorageChange, readStorage } from "@/lib/storage";

/**
 * 侧边栏位置
 */
export type SidebarSide = "left" | "right";

/**
 * 侧边栏视觉变体
 */
export type SidebarVariant = "inset" | "floating" | "sidebar";

/**
 * 折叠方式；移动端使用抽屉，故不支持 none
 */
export type SidebarCollapsible = "icon" | "offcanvas";

/**
 * 内容区宽度
 */
export type ContentWidth = "fluid" | "boxed";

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
  /**
   * 停靠位置
   */
  readonly side: SidebarSide;
  /**
   * 视觉变体
   */
  readonly variant: SidebarVariant;
  /**
   * 折叠方式
   */
  readonly collapsible: SidebarCollapsible;
  /**
   * 展开宽度（rem）
   */
  readonly width: number;
  /**
   * 是否展开
   */
  readonly open: boolean;
  /**
   * 内容区宽度
   */
  readonly contentWidth: ContentWidth;
  /**
   * 顶栏材质
   */
  readonly headerStyle: HeaderStyle;
  /**
   * 内容区背景纹理
   */
  readonly pattern: BackgroundPattern;
}

/**
 * 持久化键
 */
const STORAGE_KEY = "layout";

/**
 * 持久化结构版本
 */
const STORAGE_VERSION = 4;

/**
 * 旧版本默认宽度，迁移时自动收窄到当前默认值
 */
const LEGACY_DEFAULT_WIDTH = 18;

/**
 * 默认布局：左侧、内嵌变体、图标折叠、16rem、展开
 */
export const DEFAULT_LAYOUT: LayoutConfig = {
  side: "left",
  variant: "inset",
  collapsible: "icon",
  width: 16,
  open: true,
  contentWidth: "fluid",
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
 * 取出持久化包装里的 state 字段
 *
 * @param value - LocalStorage 中的原始数据
 *
 * @returns 布局配置候选值
 */
const unwrapPersisted = (value: unknown): unknown => {
  if (typeof value !== "object" || value === null) return value;
  if (!("state" in value)) return value;
  return value.state;
};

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
    width: typeof data.width === "number" ? clamp(data.width, 14, 22) : DEFAULT_LAYOUT.width,
    open: typeof data.open === "boolean" ? data.open : DEFAULT_LAYOUT.open,
    contentWidth: data.contentWidth === "boxed" ? "boxed" : DEFAULT_LAYOUT.contentWidth,
    headerStyle: data.headerStyle === "solid" ? "solid" : DEFAULT_LAYOUT.headerStyle,
    pattern: data.pattern === "dots" || data.pattern === "grid" ? data.pattern : DEFAULT_LAYOUT.pattern,
  };
};

/**
 * 布局 store：侧边栏与内容区配置，独立于主题持久化
 */
export const useLayoutStore = defineStore(
  "layout",
  () => {
    const stored = normalizeLayout(unwrapPersisted(readStorage(STORAGE_KEY)));

    const side = ref<SidebarSide>(stored.side);
    const variant = ref<SidebarVariant>(stored.variant);
    const collapsible = ref<SidebarCollapsible>(stored.collapsible);
    const width = ref<number>(stored.width);
    const open = ref<boolean>(stored.open);
    const contentWidth = ref<ContentWidth>(stored.contentWidth);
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
      width: width.value,
      open: open.value,
      contentWidth: contentWidth.value,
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
      width.value = config.width;
      open.value = config.open;
      contentWidth.value = config.contentWidth;
      headerStyle.value = config.headerStyle;
      pattern.value = config.pattern;
    };

    onStorageChange(STORAGE_KEY, (raw) => {
      const next = normalizeLayout(unwrapPersisted(raw));
      if (JSON.stringify(next) === JSON.stringify(snapshot())) return;
      applyConfig(next);
    });

    /**
     * 设置侧边栏位置
     *
     * @param next - 位置
     */
    const setSide = (next: SidebarSide): void => {
      side.value = next;
    };

    /**
     * 设置侧边栏变体
     *
     * @param next - 变体
     */
    const setVariant = (next: SidebarVariant): void => {
      variant.value = next;
    };

    /**
     * 设置折叠方式
     *
     * @param next - 折叠方式
     */
    const setCollapsible = (next: SidebarCollapsible): void => {
      collapsible.value = next;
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
     * 设置展开状态
     *
     * @param next - 是否展开
     */
    const setOpen = (next: boolean): void => {
      open.value = next;
    };

    /**
     * 设置内容区宽度
     *
     * @param next - 宽度模式
     */
    const setContentWidth = (next: ContentWidth): void => {
      contentWidth.value = next;
    };

    /**
     * 设置顶栏材质
     *
     * @param next - 顶栏材质
     */
    const setHeaderStyle = (next: HeaderStyle): void => {
      headerStyle.value = next;
    };

    /**
     * 设置内容区背景纹理
     *
     * @param next - 纹理
     */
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
      width,
      open,
      contentWidth,
      headerStyle,
      pattern,
      setSide,
      setVariant,
      setCollapsible,
      setWidth,
      setOpen,
      setContentWidth,
      setHeaderStyle,
      setPattern,
      importConfig,
      resetLayout,
    };
  },
  {
    persist: {
      key: STORAGE_KEY,
      storage: localStorage,
      pick: ["side", "variant", "collapsible", "width", "open", "contentWidth", "headerStyle", "pattern"],
      serializer: createSerializer(STORAGE_VERSION, (value) => ({ ...normalizeLayout(value) })),
    },
  },
);

/**
 * 迁移旧版宽度默认值 18rem 到当前 16rem
 *
 * 只影响仍沿用旧默认值的用户，手动调过的其它宽度保留。
 *
 * @param raw - 持久化中的布局配置
 *
 * @returns 迁移后的配置
 */
export const migrateLayoutWidth = (raw: unknown): LayoutConfig => {
  const config = normalizeLayout(raw);
  if (config.width === LEGACY_DEFAULT_WIDTH) return { ...config, width: DEFAULT_LAYOUT.width };
  return config;
};
