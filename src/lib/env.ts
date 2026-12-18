import { z } from "zod";

/**
 * 空字符串按未配置处理，让 default 生效
 *
 * @param value - 原始环境变量
 *
 * @returns 去空格后的值，空串返回 undefined
 */
const emptyToUndefined = (value: unknown): unknown =>
  typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;

const envSchema = z.object({
  VITE_APP_NAME: z.preprocess(emptyToUndefined, z.string().min(1, "VITE_APP_NAME 不能为空").default("Nuxt UI Admin")),
  VITE_API_BASE_URI: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .min(1, "VITE_API_BASE_URI 不能为空")
      .refine(
        (value) => value.startsWith("/") || /^https?:\/\//.test(value),
        "VITE_API_BASE_URI 必须以 / 或 http(s):// 开头",
      )
      .default("/api"),
  ),
});

const parsed = envSchema.safeParse(import.meta.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`).join("; ");

  throw new Error(`Invalid environment variables: ${issues}`);
}

/**
 * 默认应用名
 */
export const APP_NAME = parsed.data.VITE_APP_NAME;

/**
 * 请求层基础 URI
 */
export const API_BASE_URI = parsed.data.VITE_API_BASE_URI;
