import type { Component, VNode } from "vue";

import { defineComponent } from "vue";

/**
 * 路径到缓存组件名的映射
 */
const cacheNames = new Map<string, string>();

/**
 * 路径到包装组件的映射
 */
const wrappers = new Map<string, Component>();

/**
 * 计算路径对应的缓存组件名
 *
 * KeepAlive 的 include 按组件名匹配，因此每个路径需要独立的包装组件名。
 *
 * @param path - 路由完整路径
 *
 * @returns 组件名
 */
export const tabCacheName = (path: string): string => {
  const existing = cacheNames.get(path);
  if (existing !== undefined) return existing;
  let hash = 5381;
  for (const char of path) {
    hash = (hash * 33) ^ (char.codePointAt(0) ?? 0);
  }
  const name = `TabView_${(hash >>> 0).toString(36)}`;
  cacheNames.set(path, name);
  return name;
};

/**
 * 取得路径对应的缓存包装组件
 *
 * 同一个路径始终返回同一个组件实例，保证 KeepAlive 缓存命中。
 *
 * @param path - 路由完整路径
 * @param render - 返回页面 VNode 的渲染函数
 *
 * @returns 包装组件
 */
export const getTabView = (path: string, render: () => VNode): Component => {
  const existing = wrappers.get(path);
  if (existing !== undefined) return existing;
  const wrapper = defineComponent({
    name: tabCacheName(path),
    setup: (): (() => VNode) => render,
  });
  wrappers.set(path, wrapper);
  return wrapper;
};
