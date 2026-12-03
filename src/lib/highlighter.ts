import type { Highlighter } from "shiki";

import { createHighlighter } from "shiki";

/**
 * 支持的语言
 */
export const CODE_LANGUAGES = ["ts", "vue", "css", "bash", "json"] as const;

/**
 * 支持的语言类型
 */
export type CodeLanguage = (typeof CODE_LANGUAGES)[number];

/**
 * 语言显示名
 */
export const CODE_LANGUAGE_LABELS: Readonly<Record<CodeLanguage, string>> = {
  ts: "TypeScript",
  vue: "Vue",
  css: "CSS",
  bash: "Shell",
  json: "JSON",
};

/**
 * 内置主题：亮色与暗色
 */
const THEMES = ["github-light", "github-dark"] as const;

let instance: Highlighter | null = null;

/**
 * 懒加载 Shiki 高亮器（首次调用时初始化）
 *
 * @returns 高亮器实例
 */
export const loadHighlighter = async (): Promise<Highlighter> => {
  if (instance !== null) return instance;
  instance = await createHighlighter({ themes: [...THEMES], langs: [...CODE_LANGUAGES] });
  return instance;
};

/**
 * 把代码片段渲染为高亮 HTML
 *
 * @param code - 源码
 * @param language - 语言
 * @param dark - 是否使用暗色主题
 *
 * @returns 带内联样式的 HTML 字符串
 */
export const highlightCode = async (code: string, language: CodeLanguage, dark: boolean): Promise<string> => {
  const highlighter = await loadHighlighter();
  return highlighter.codeToHtml(code, { lang: language, theme: dark ? "github-dark" : "github-light" });
};
