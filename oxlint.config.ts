import { defineConfig } from "oxlint";

/**
 * Vue 3 + TypeScript 前端项目 lint 规则（oxlint）
 *
 * 浏览器环境，只用 `<script setup>`，异步统一 async / await。
 *
 * 只写偏离默认值的规则；每条规则上方的链接指向官方文档，关闭的规则附原因。
 *
 * 未列出的规则沿用类别默认值：correctness 报错，suspicious 提示，其余类别关闭。
 */
export default defineConfig({
  ignorePatterns: [".agents/**", ".claude/**"],
  plugins: ["vue", "unicorn", "typescript", "promise", "oxc", "jsdoc", "import"],
  options: {
    typeAware: true,
    typeCheck: false,
    reportUnusedDisableDirectives: "error",
  },
  categories: {
    correctness: "error",
    suspicious: "warn",
  },
  rules: {
    // ──────────────── TypeScript ────────────────
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/consistent-type-imports.html
    "typescript/consistent-type-imports": ["error", { prefer: "type-imports", fixStyle: "separate-type-imports" }],
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/consistent-type-exports.html
    "typescript/consistent-type-exports": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-import-type-side-effects.html
    "typescript/no-import-type-side-effects": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-explicit-any.html
    "typescript/no-explicit-any": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-namespace.html
    "typescript/no-namespace": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-empty-object-type.html
    "typescript/no-empty-object-type": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unsafe-function-type.html
    "typescript/no-unsafe-function-type": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-empty-interface.html
    "typescript/no-empty-interface": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-invalid-void-type.html
    "typescript/no-invalid-void-type": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-inferrable-types.html
    "typescript/no-inferrable-types": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-require-imports.html
    "typescript/no-require-imports": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-var-requires.html
    "typescript/no-var-requires": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-confusing-non-null-assertion.html
    "typescript/no-confusing-non-null-assertion": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-mixed-enums.html
    "typescript/no-mixed-enums": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/array-type.html
    "typescript/array-type": ["error", { default: "array-simple" }],
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/method-signature-style.html
    "typescript/method-signature-style": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/unified-signatures.html
    "typescript/unified-signatures": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/adjacent-overload-signatures.html
    "typescript/adjacent-overload-signatures": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/dot-notation.html
    "typescript/dot-notation": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/consistent-type-assertions.html
    "typescript/consistent-type-assertions": ["error", { assertionStyle: "as" }],
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/consistent-indexed-object-style.html
    "typescript/consistent-indexed-object-style": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/consistent-generic-constructors.html
    "typescript/consistent-generic-constructors": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/consistent-return.html
    "typescript/consistent-return": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-enum-initializers.html
    "typescript/prefer-enum-initializers": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-literal-enum-member.html
    "typescript/prefer-literal-enum-member": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-for-of.html
    "typescript/prefer-for-of": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-includes.html
    "typescript/prefer-includes": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-string-starts-ends-with.html
    "typescript/prefer-string-starts-ends-with": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/ban-ts-comment.html
    "typescript/ban-ts-comment": ["error", { "ts-expect-error": "allow-with-description", "ts-ignore": true }],
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/ban-tslint-comment.html
    "typescript/ban-tslint-comment": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unnecessary-type-assertion.html
    "typescript/no-unnecessary-type-assertion": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unnecessary-type-arguments.html
    "typescript/no-unnecessary-type-arguments": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unnecessary-type-constraint.html
    "typescript/no-unnecessary-type-constraint": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unnecessary-type-conversion.html
    "typescript/no-unnecessary-type-conversion": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unnecessary-type-parameters.html
    "typescript/no-unnecessary-type-parameters": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unnecessary-template-expression.html
    "typescript/no-unnecessary-template-expression": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unnecessary-boolean-literal-compare.html
    "typescript/no-unnecessary-boolean-literal-compare": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unnecessary-qualifier.html
    "typescript/no-unnecessary-qualifier": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unnecessary-condition.html
    "typescript/no-unnecessary-condition": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/consistent-type-definitions.html
    "typescript/consistent-type-definitions": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/require-await.html
    "typescript/require-await": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-find.html
    "typescript/prefer-find": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-regexp-exec.html
    "typescript/prefer-regexp-exec": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-readonly-parameter-types.html
    // DOM 节点与事件对象无法只读，放行 lib 中相关类型
    "typescript/prefer-readonly-parameter-types": [
      "error",
      {
        ignoreInferredTypes: true,
        treatMethodsAsReadonly: true,
        allow: [
          {
            from: "package",
            package: "vue",
            name: ["Component"],
          },
          {
            from: "lib",
            name: [
              "HTMLElement",
              "Element",
              "EventTarget",
              "Node",
              "AbortSignal",
              "Event",
              "StorageEvent",
              "KeyboardEvent",
              "MouseEvent",
              "PointerEvent",
              "InputEvent",
              "SubmitEvent",
              "DragEvent",
            ],
          },
        ],
      },
    ],
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unsafe-argument.html
    "typescript/no-unsafe-argument": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unsafe-assignment.html
    "typescript/no-unsafe-assignment": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unsafe-call.html
    "typescript/no-unsafe-call": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unsafe-member-access.html
    "typescript/no-unsafe-member-access": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unsafe-return.html
    "typescript/no-unsafe-return": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-misused-promises.html
    "typescript/no-misused-promises": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/only-throw-error.html
    "typescript/only-throw-error": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-promise-reject-errors.html
    "typescript/prefer-promise-reject-errors": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-confusing-void-expression.html
    "typescript/no-confusing-void-expression": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/strict-void-return.html
    "typescript/strict-void-return": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/use-unknown-in-catch-callback-variable.html
    "typescript/use-unknown-in-catch-callback-variable": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/explicit-function-return-type.html
    "typescript/explicit-function-return-type": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/explicit-module-boundary-types.html
    "typescript/explicit-module-boundary-types": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-non-null-assertion.html
    "typescript/no-non-null-assertion": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/strict-boolean-expressions.html
    "typescript/strict-boolean-expressions": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-nullish-coalescing.html
    "typescript/prefer-nullish-coalescing": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-readonly.html
    "typescript/prefer-readonly": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-dynamic-delete.html
    "typescript/no-dynamic-delete": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/typescript/promise-function-async.html
    "typescript/promise-function-async": "warn",
    // ──────────────── Vue ────────────────
    // https://oxc.rs/docs/guide/usage/linter/rules/vue/max-props.html
    "vue/max-props": ["error", { maxProps: 8 }],
    // https://oxc.rs/docs/guide/usage/linter/rules/vue/require-typed-ref.html
    "vue/require-typed-ref": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/vue/define-props-destructuring.html
    "vue/define-props-destructuring": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/vue/no-import-compiler-macros.html
    "vue/no-import-compiler-macros": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/vue/require-default-export.html
    // 只对普通 `<script>` 有意义，`<script setup>` 不存在默认导出
    "vue/require-default-export": "off",
    // ──────────────── Unicorn ────────────────
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/new-for-builtins.html
    "unicorn/new-for-builtins": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-array-find.html
    "unicorn/prefer-array-find": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-array-flat.html
    "unicorn/prefer-array-flat": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-array-flat-map.html
    "unicorn/prefer-array-flat-map": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-array-some.html
    "unicorn/prefer-array-some": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-at.html
    "unicorn/prefer-at": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-blob-reading-methods.html
    "unicorn/prefer-blob-reading-methods": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-code-point.html
    "unicorn/prefer-code-point": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-date-now.html
    "unicorn/prefer-date-now": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-dom-node-dataset.html
    "unicorn/prefer-dom-node-dataset": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-dom-node-text-content.html
    "unicorn/prefer-dom-node-text-content": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-export-from.html
    "unicorn/prefer-export-from": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-math-min-max.html
    "unicorn/prefer-math-min-max": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-math-trunc.html
    "unicorn/prefer-math-trunc": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-native-coercion-functions.html
    "unicorn/prefer-native-coercion-functions": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-negative-index.html
    "unicorn/prefer-negative-index": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-number-coercion.html
    "unicorn/prefer-number-coercion": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-number-properties.html
    "unicorn/prefer-number-properties": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-prototype-methods.html
    "unicorn/prefer-prototype-methods": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-regexp-test.html
    "unicorn/prefer-regexp-test": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-response-static-json.html
    "unicorn/prefer-response-static-json": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-string-raw.html
    "unicorn/prefer-string-raw": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-string-replace-all.html
    "unicorn/prefer-string-replace-all": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-string-slice.html
    "unicorn/prefer-string-slice": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-string-trim-start-end.html
    "unicorn/prefer-string-trim-start-end": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-structured-clone.html
    "unicorn/prefer-structured-clone": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/consistent-date-clone.html
    "unicorn/consistent-date-clone": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/consistent-existence-index-check.html
    "unicorn/consistent-existence-index-check": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/error-message.html
    "unicorn/error-message": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-array-callback-reference.html
    "unicorn/no-array-callback-reference": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-array-for-each.html
    "unicorn/no-array-for-each": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-array-reduce.html
    "unicorn/no-array-reduce": ["error", { allowSimpleOperations: true }],
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-instanceof-array.html
    "unicorn/no-instanceof-array": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-negation-in-equality-check.html
    "unicorn/no-negation-in-equality-check": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-typeof-undefined.html
    "unicorn/no-typeof-undefined": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-useless-collection-argument.html
    "unicorn/no-useless-collection-argument": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-useless-promise-resolve-reject.html
    "unicorn/no-useless-promise-resolve-reject": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/throw-new-error.html
    "unicorn/throw-new-error": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/numeric-separators-style.html
    "unicorn/numeric-separators-style": [
      "warn",
      {
        number: { groupLength: 3, minimumDigits: 5 },
        hexadecimal: { onlyIfContainsSeparator: true },
        binary: { onlyIfContainsSeparator: true },
        octal: { onlyIfContainsSeparator: true },
      },
    ],
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/catch-error-name.html
    "unicorn/catch-error-name": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/consistent-empty-array-spread.html
    "unicorn/consistent-empty-array-spread": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/escape-case.html
    "unicorn/escape-case": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/explicit-timer-delay.html
    "unicorn/explicit-timer-delay": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-array-method-this-argument.html
    "unicorn/no-array-method-this-argument": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-await-expression-member.html
    "unicorn/no-await-expression-member": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-console-spaces.html
    "unicorn/no-console-spaces": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-hex-escape.html
    "unicorn/no-hex-escape": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-length-as-slice-end.html
    "unicorn/no-length-as-slice-end": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-lonely-if.html
    "unicorn/no-lonely-if": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-nested-ternary.html
    "unicorn/no-nested-ternary": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-unnecessary-array-flat-depth.html
    "unicorn/no-unnecessary-array-flat-depth": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-unnecessary-array-splice-count.html
    "unicorn/no-unnecessary-array-splice-count": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-unreadable-array-destructuring.html
    "unicorn/no-unreadable-array-destructuring": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-unreadable-iife.html
    "unicorn/no-unreadable-iife": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-bigint-literals.html
    "unicorn/prefer-bigint-literals": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-global-this.html
    "unicorn/prefer-global-this": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-import-meta-properties.html
    "unicorn/prefer-import-meta-properties": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-modern-dom-apis.html
    "unicorn/prefer-modern-dom-apis": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-ternary.html
    "unicorn/prefer-ternary": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/switch-case-braces.html
    "unicorn/switch-case-braces": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/text-encoding-identifier-case.html
    "unicorn/text-encoding-identifier-case": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-zero-fractions.html
    "unicorn/no-zero-fractions": "warn",
    // ──────────────── Promise ────────────────
    // https://oxc.rs/docs/guide/usage/linter/rules/promise/prefer-await-to-then.html
    "promise/prefer-await-to-then": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/promise/avoid-new.html
    "promise/avoid-new": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/promise/param-names.html
    "promise/param-names": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/promise/no-multiple-resolved.html
    "promise/no-multiple-resolved": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/promise/no-return-wrap.html
    "promise/no-return-wrap": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/promise/no-return-in-finally.html
    "promise/no-return-in-finally": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/promise/prefer-catch.html
    "promise/prefer-catch": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/promise/catch-or-return.html
    "promise/catch-or-return": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/promise/always-return.html
    "promise/always-return": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/promise/prefer-await-to-callbacks.html
    "promise/prefer-await-to-callbacks": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/promise/no-callback-in-promise.html
    // Node 回调风格，且实测不触发
    "promise/no-callback-in-promise": "off",
    // https://oxc.rs/docs/guide/usage/linter/rules/promise/no-promise-in-callback.html
    // Node 回调风格，且实测不触发
    "promise/no-promise-in-callback": "off",
    // ──────────────── oxc ────────────────
    // https://oxc.rs/docs/guide/usage/linter/rules/oxc/bad-bitwise-operator.html
    "oxc/bad-bitwise-operator": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/oxc/misrefactored-assign-op.html
    "oxc/misrefactored-assign-op": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/oxc/no-const-enum.html
    "oxc/no-const-enum": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/oxc/no-this-in-exported-function.html
    "oxc/no-this-in-exported-function": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/oxc/no-accumulating-spread.html
    "oxc/no-accumulating-spread": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/oxc/no-map-spread.html
    "oxc/no-map-spread": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/oxc/branches-sharing-code.html
    "oxc/branches-sharing-code": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/oxc/no-async-endpoint-handlers.html
    // Express 专用，浏览器项目无关
    "oxc/no-async-endpoint-handlers": "off",
    // ──────────────── JSDoc ────────────────
    // https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/empty-tags.html
    "jsdoc/empty-tags": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/no-blank-blocks.html
    "jsdoc/no-blank-blocks": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/check-access.html
    "jsdoc/check-access": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-param-name.html
    "jsdoc/require-param-name": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-param.html
    "jsdoc/require-param": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-param-description.html
    "jsdoc/require-param-description": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-returns.html
    "jsdoc/require-returns": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-returns-description.html
    "jsdoc/require-returns-description": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-throws-description.html
    "jsdoc/require-throws-description": "warn",
    // https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-template-description.html
    "jsdoc/require-template-description": "warn",
    // ──────────────── import ────────────────
    // https://oxc.rs/docs/guide/usage/linter/rules/import/no-nodejs-modules.html
    "import/no-nodejs-modules": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/import/no-commonjs.html
    "import/no-commonjs": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/import/no-amd.html
    "import/no-amd": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/import/no-dynamic-require.html
    "import/no-dynamic-require": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/import/no-webpack-loader-syntax.html
    "import/no-webpack-loader-syntax": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/import/no-cycle.html
    "import/no-cycle": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/import/no-duplicates.html
    "import/no-duplicates": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/import/no-self-import.html
    "import/no-self-import": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/import/no-absolute-path.html
    "import/no-absolute-path": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/import/no-mutable-exports.html
    "import/no-mutable-exports": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/import/no-unassigned-import.html
    "import/no-unassigned-import": [
      "error",
      { allow: ["**/*.css", "**/*.scss", "**/*.sass", "**/*.less", "**/*.styl"] },
    ],
    // https://oxc.rs/docs/guide/usage/linter/rules/import/no-default-export.html
    "import/no-default-export": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/import/no-relative-parent-imports.html
    "import/no-relative-parent-imports": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/import/no-namespace.html
    "import/no-namespace": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/import/consistent-type-specifier-style.html
    "import/consistent-type-specifier-style": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/import/no-empty-named-blocks.html
    "import/no-empty-named-blocks": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/import/no-named-as-default.html
    "import/no-named-as-default": "error",
    // https://oxc.rs/docs/guide/usage/linter/rules/import/no-named-as-default-member.html
    "import/no-named-as-default-member": "error",
  },

  overrides: [
    {
      // vue-router 的路由类型本身不是只读结构，导航投影只读取其中字段
      files: ["src/router/**"],
      rules: {
        // https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-readonly-parameter-types.html
        "typescript/prefer-readonly-parameter-types": "off",
        // https://oxc.rs/docs/guide/usage/linter/rules/typescript/promise-function-async.html
        "typescript/promise-function-async": "off",
      },
    },
    {
      // shadcn-vue 生成的 registry 组件保持上游原样，才能被 CLI 增量更新
      files: ["src/components/ui/**"],
      rules: {
        "eslint/no-shadow": "off",
        "import/no-cycle": "off",
        "import/no-relative-parent-imports": "off",
        "jsdoc/require-param": "off",
        "jsdoc/require-returns": "off",
        "promise/always-return": "off",
        "promise/prefer-await-to-then": "off",
        "typescript/array-type": "off",
        "typescript/consistent-indexed-object-style": "off",
        "typescript/consistent-return": "off",
        "typescript/explicit-function-return-type": "off",
        "typescript/explicit-module-boundary-types": "off",
        "typescript/no-base-to-string": "off",
        "typescript/no-confusing-void-expression": "off",
        "typescript/no-explicit-any": "off",
        "typescript/no-non-null-assertion": "off",
        "typescript/no-unnecessary-condition": "off",
        "typescript/no-unnecessary-type-assertion": "off",
        "typescript/no-unsafe-argument": "off",
        "typescript/no-unsafe-assignment": "off",
        "typescript/no-unsafe-member-access": "off",
        "typescript/no-unsafe-type-assertion": "off",
        "typescript/prefer-nullish-coalescing": "off",
        "typescript/prefer-readonly-parameter-types": "off",
        "typescript/promise-function-async": "off",
        "typescript/strict-boolean-expressions": "off",
        "typescript/strict-void-return": "off",
        "unicorn/consistent-existence-index-check": "off",
        "unicorn/no-array-for-each": "off",
        "unicorn/no-array-sort": "off",
        "unicorn/prefer-at": "off",
        "unicorn/prefer-code-point": "off",
        "unicorn/prefer-global-this": "off",
        "unicorn/prefer-number-coercion": "off",
        "unicorn/prefer-string-replace-all": "off",
        "vue/define-props-destructuring": "off",
        "vue/max-props": "off",
        "vue/require-typed-ref": "off",
      },
    },
    {
      // 构建与工具配置运行在 Node 环境，且必须使用默认导出
      files: ["vite.config.ts", "oxfmt.config.ts", "oxlint.config.ts"],
      rules: {
        // https://oxc.rs/docs/guide/usage/linter/rules/import/no-nodejs-modules.html
        "import/no-nodejs-modules": "off",
        // https://oxc.rs/docs/guide/usage/linter/rules/import/no-default-export.html
        "import/no-default-export": "off",
      },
    },
  ],
});
