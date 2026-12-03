/// <reference types="vite/client" />

/**
 * 项目使用的环境变量
 *
 * 均为可选：缺失或空串时由 `src/lib/env.ts` 的 zod schema 兜底。
 */
interface ImportMetaEnv {
  /**
   * 应用名称
   */
  readonly VITE_APP_NAME?: string;
  /**
   * 请求层基础路径，以 / 或 http(s):// 开头
   */
  readonly VITE_API_BASE_URI?: string;
}

// oxlint 的 type-aware 分析不经过 Vue 语言服务，无法解析 `.vue` 的 SFC 类型，
// 这里提供兜底声明；vue-tsc 构建时仍以真实组件类型为准。
declare module "*.vue" {
  import type { DefineComponent } from "vue";

  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>;
  export default component;
}
