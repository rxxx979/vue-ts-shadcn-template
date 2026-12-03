/**
 * 让不经过 Vue 语言服务的类型分析（oxlint 的 type-aware 规则）也能解析 `.vue` 导入。
 *
 * 仅作为无法解析时的兜底声明；vue-tsc 构建时仍以真实的 SFC 类型为准。
 */
declare module "*.vue" {
  import type { DefineComponent } from "vue";

  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>;
  export default component;
}
