/// <reference types="vite/client" />

// oxlint 的 type-aware 分析不经过 Vue 语言服务，无法解析 `.vue` 的 SFC 类型，
// 这里提供兜底声明；vue-tsc 构建时仍以真实组件类型为准。
declare module "*.vue" {
  import type { DefineComponent } from "vue";

  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>;
  export default component;
}
