import type { HighlighterCore } from "shiki/core";

import { createHighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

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

let instance: HighlighterCore | null = null;

/**
 * 懒加载 Shiki 高亮器（首次调用时初始化）
 *
 * 只注册用到的语言与主题，避免把完整语言包打进产物。
 *
 * @returns 高亮器实例
 */
export const loadHighlighter = async (): Promise<HighlighterCore> => {
  if (instance !== null) return instance;
  instance = await createHighlighterCore({
    themes: [import("shiki/themes/github-light.mjs"), import("shiki/themes/github-dark.mjs")],
    langs: [
      import("shiki/langs/typescript.mjs"),
      import("shiki/langs/vue.mjs"),
      import("shiki/langs/css.mjs"),
      import("shiki/langs/shellscript.mjs"),
      import("shiki/langs/json.mjs"),
    ],
    engine: createJavaScriptRegexEngine(),
  });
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
