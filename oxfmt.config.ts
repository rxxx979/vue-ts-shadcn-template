import { defineConfig } from "oxfmt";

/**
 * 与 react-ts-shadcn-template 对齐：双引号、120 列、import 分组排序、package.json 排序与 JSDoc 规整
 */
export default defineConfig({
  ignorePatterns: [".agents/**", ".claude/**"],
  printWidth: 120,
  sortImports: {
    // 单行数组表示「组内一起排序」，等价于 Prettier 的 import 分组习惯
    groups: [
      "type-external",
      ["value-builtin", "value-external"],
      "value-internal",
      ["value-parent", "value-sibling", "value-index"],
      "style",
    ],
    newlinesBetween: true,
    order: "asc",
    ignoreCase: true,
  },
  sortPackageJson: true,
  // npm run 允许 sortScripts 为 false；此处开启排序只为字段顺序一致
  sortTailwindcss: false,
  // 运算符所在位置（React 侧同为 start）
  experimentalOperatorPosition: "start",
  // JSDoc：多行注释、@param 与 @returns 之间留空行、标签组之间留空行
  jsdoc: {
    commentLineStrategy: "multiline",
    separateReturnsFromParam: true,
    separateTagGroups: true,
  },
});
