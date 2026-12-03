import type { Component } from "vue";
import type { RouteRecordRaw } from "vue-router";

import {
  Activity,
  Boxes,
  ChartLine,
  Code2,
  Component as ComponentIcon,
  FolderKanban,
  Home as HomeIcon,
  Kanban,
  Sparkles,
  Upload as UploadIcon,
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
            path: "code",
            name: "Code",
            component: () => import("@/pages/Code.vue"),
            meta: { title: "代码高亮", breadcrumb: "代码高亮", icon: Code2 },
          },
          {
            path: "sse",
            name: "Sse",
            component: () => import("@/pages/Sse.vue"),
            meta: { title: "实时事件", breadcrumb: "实时事件", icon: Activity },
          },
          {
            path: "upload",
            name: "Upload",
            component: () => import("@/pages/Upload.vue"),
            meta: { title: "上传", breadcrumb: "上传", icon: UploadIcon },
          },
          {
            path: "charts",
            name: "Charts",
            component: () => import("@/pages/Charts.vue"),
            meta: { title: "图表", breadcrumb: "图表", icon: ChartLine },
          },
          {
            path: "ai",
            name: "Ai",
            component: () => import("@/pages/Ai.vue"),
            meta: { title: "AI 对话", breadcrumb: "AI 对话", icon: Sparkles },
          },
          {
            path: "ai-elements",
            name: "AiElements",
            component: () => import("@/pages/AiElements.vue"),
            meta: { title: "AI 组件", breadcrumb: "AI 组件", icon: Boxes },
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
