import type { Component } from "vue";
import type { RouteRecordRaw } from "vue-router";

import {
  Component as ComponentIcon,
  FolderKanban,
  Home as HomeIcon,
  Kanban,
  Layers,
  Settings as SettingsIcon,
} from "@lucide/vue";

/**
 * 路由元信息：驱动侧边栏菜单与面包屑
 */
export interface Handler {
  /**
   * 菜单名
   */
  readonly title?: string;
  /**
   * 面包屑文案（缺省时该层级不出现在面包屑中）
   */
  readonly breadcrumb?: string;
  /**
   * 菜单图标
   */
  readonly icon?: Component;
  /**
   * True 时该路由渲染为菜单分组标签节
   */
  readonly navGroup?: boolean;
  /**
   * True 时内容区忽略 boxed 最大宽度
   */
  readonly fluid?: boolean;
}

/**
 * 路由项：带业务元信息的路由记录
 */
export type RouteItem = RouteRecordRaw & {
  meta?: Handler;
  children?: RouteItem[];
};

/**
 * 路由表：驱动导航投影与页面渲染（组件动态导入，避免与导航模块形成循环依赖）
 */
export const routes: readonly RouteItem[] = [
  {
    path: "/",
    component: () => import("@/components/layout/Layout.vue"),
    children: [
      {
        path: "",
        name: "Home",
        component: () => import("@/pages/Home.vue"),
        meta: {
          title: "首页",
          breadcrumb: "首页",
          icon: HomeIcon,
        },
      },
      {
        path: "demo",
        meta: { title: "示例", navGroup: true },
        children: [
          {
            path: "stack",
            name: "Stack",
            component: () => import("@/pages/Stack.vue"),
            meta: { title: "技术栈", breadcrumb: "技术栈", icon: Layers },
          },
          {
            path: "components",
            name: "Components",
            component: () => import("@/pages/Components.vue"),
            meta: { title: "组件", breadcrumb: "组件", icon: ComponentIcon },
          },
          {
            path: "projects",
            name: "Projects",
            component: () => import("@/pages/Projects.vue"),
            meta: { title: "项目", breadcrumb: "项目", icon: FolderKanban },
          },
          {
            path: "projects/:id",
            name: "ProjectDetail",
            component: () => import("@/pages/ProjectDetail.vue"),
            meta: { breadcrumb: "项目详情" },
          },
          {
            path: "kanban",
            name: "Kanban",
            component: () => import("@/pages/Kanban.vue"),
            meta: { title: "看板", breadcrumb: "看板", icon: Kanban },
          },
          {
            path: "settings",
            name: "Settings",
            component: () => import("@/pages/Settings.vue"),
            meta: { title: "设置", breadcrumb: "设置", icon: SettingsIcon },
          },
        ],
      },
      {
        path: ":pathMatch(.*)*",
        name: "NotFound",
        component: () => import("@/pages/NotFound.vue"),
        meta: {
          breadcrumb: "页面未找到",
        },
      },
    ],
  },
];
