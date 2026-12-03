import type { Component } from "vue";

import { routes } from "./index";

import type { Handler, RouteItem } from "./index";

/**
 * 导航项：从路由表投影出的纯展示数据
 */
export interface NavigationEntry {
  /**
   * 完整路径
   */
  readonly path: string;
  /**
   * 菜单名
   */
  readonly title: string;
  /**
   * 面包屑文案
   */
  readonly breadcrumb: string;
  /**
   * 菜单图标
   */
  readonly icon?: Component;
}

/**
 * 规范化路径，避免拼接出 `//` 或末尾斜杠
 *
 * @param path - 原始路径
 *
 * @returns 规范化后的路径
 */
const normalizePath = (path: string): string => {
  const normalized = path.replaceAll(/\/+/g, "/");
  return normalized === "/" ? normalized : normalized.replace(/\/$/, "");
};

/**
 * 判断路由 meta 是否为导航元信息
 *
 * @param value - 待判断值
 *
 * @returns 类型收窄结果
 */
const isHandler = (value: unknown): value is Handler =>
  typeof value === "object" && value !== null && ("title" in value || "breadcrumb" in value || "icon" in value);

/**
 * 路由表 → 导航项
 *
 * 只保留同时具备 title 与 breadcrumb 的路由；子路由继承父路径。
 *
 * @param items - 路由表
 *
 * @returns 有序导航项
 */
export const toNavigation = (items: readonly RouteItem[]): NavigationEntry[] => {
  const entries: NavigationEntry[] = [];

  /**
   * 递归遍历路由树
   *
   * @param current - 当前层路由
   * @param parentPath - 父级完整路径
   */
  const walk = (current: readonly RouteItem[], parentPath: string): void => {
    for (const route of current) {
      const path = route.path.startsWith("/") ? route.path : `${parentPath}/${route.path}`;
      const normalizedPath = normalizePath(path.endsWith("/") && path !== "/" ? path.slice(0, -1) : path);
      const handler = isHandler(route.meta) ? route.meta : undefined;
      const { title, breadcrumb, icon } = handler ?? {};

      if (title !== undefined && breadcrumb !== undefined) {
        entries.push({ path: normalizedPath, title, breadcrumb, icon });
      }

      if (route.children !== undefined && route.children.length > 0) {
        walk(route.children, normalizedPath);
      }
    }
  };

  walk(items, "");
  return entries;
};

/**
 * 应用导航项（路由表静态，模块加载时计算一次）
 */
export const navigation: readonly NavigationEntry[] = toNavigation(routes);

/**
 * 导航分节：连续的无标签项归入同一个无标签节
 */
export interface NavigationSection {
  /**
   * 节标签（undefined 表示无标签节）
   */
  readonly label?: string;
  /**
   * 节内导航项
   */
  readonly items: readonly NavigationEntry[];
}

/**
 * 路由表 → 带分节的导航
 *
 * `meta.navGroup` 的路由作为节标签，其子路由作为节内菜单项。
 *
 * @param items - 路由表
 *
 * @returns 可渲染的导航分节
 */
export const toNavigationSections = (items: readonly RouteItem[]): NavigationSection[] => {
  const sections: NavigationSection[] = [];

  /**
   * 把导航项并入最后一个无标签节，没有则新建
   *
   * @param entries - 新的导航项
   */
  const appendToOpenSection = (entries: readonly NavigationEntry[]): void => {
    if (entries.length === 0) return;
    const last = sections.at(-1);
    if (last !== undefined && last.label === undefined) {
      sections[sections.length - 1] = { items: [...last.items, ...entries] };
      return;
    }
    sections.push({ items: entries });
  };

  for (const route of items) {
    const handler = isHandler(route.meta) ? route.meta : undefined;

    if (handler?.navGroup === true && handler.title !== undefined) {
      sections.push({ label: handler.title, items: toNavigation(route.children ?? []) });
      continue;
    }

    const entries = toNavigation([route]);
    if (entries.length > 0) {
      appendToOpenSection(entries);
      continue;
    }

    for (const child of route.children ?? []) {
      appendToOpenSection(toNavigation([child]));
    }
  }

  return sections;
};

/**
 * 侧边栏分节导航
 */
export const navigationSections: readonly NavigationSection[] = toNavigationSections(routes);
