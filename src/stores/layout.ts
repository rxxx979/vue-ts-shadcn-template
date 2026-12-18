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
}

/**
 * 持久化键
 */
const STORAGE_KEY = "layout";

/**
 * 持久化结构版本
 */
const STORAGE_VERSION = 5;

/**
 * 默认布局：左侧、内嵌变体、图标折叠、16rem、展开
 */
export const DEFAULT_LAYOUT: LayoutConfig = {
  side: "left",
  variant: "inset",
  collapsible: "icon",
  width: 16,
  open: true,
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
    width: typeof data.width === "number" ? clamp(data.width, 14, 22) : DEFAULT_LAYOUT.width,
    open: typeof data.open === "boolean" ? data.open : DEFAULT_LAYOUT.open,
  };
};

const persisted = persistedStore<LayoutConfig>({
  key: STORAGE_KEY,
  version: STORAGE_VERSION,
  normalize: normalizeLayout,
  pick: ["side", "variant", "collapsible", "width", "open"],
});

/**
 * 布局 store：驱动侧边栏位置、变体、折叠方式、宽度与展开状态
 */
export const useLayoutStore = defineStore(
  "layout",
  () => {
    const stored = persisted.read();

    const side = ref<SidebarSide>(stored.side);
    const variant = ref<SidebarVariant>(stored.variant);
    const collapsible = ref<SidebarCollapsible>(stored.collapsible);
    const width = ref<number>(stored.width);
    const open = ref<boolean>(stored.open);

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
    };

    persisted.sync(snapshot, applyConfig);

    /**
     * 设置展开状态
     *
     * @param next - 是否展开
     */
    const setOpen = (next: boolean): void => {
      open.value = next;
    };

    return { side, variant, collapsible, width, open, snapshot, setOpen };
  },
  {
    persist: persisted.persist,
  },
);
