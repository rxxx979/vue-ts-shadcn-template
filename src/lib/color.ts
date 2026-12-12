/**
 * 颜色换算：hex ↔ OKLCH
 *
 * 主题模型用「色相 + 强度」（强度 0–1，映射到各 token 的最大彩度）， 原生颜色选择器产出 hex，这里负责两者的转换。 矩阵公式来自 Björn Ottosson 公开的 OKLab 实现。
 */

/**
 * OKLCH 中的色相与彩度
 */
export interface Oklch {
  /**
   * 色相（度，0–360）
   */
  readonly hue: number;
  /**
   * 彩度（0 为无彩色）
   */
  readonly chroma: number;
}

/**
 * 解析 #rgb / #rrggbb
 *
 * @param hex - Hex 字符串
 *
 * @returns SRGB 通道（0–1）；非法时返回 null
 */
const parseHex = (hex: string): [number, number, number] | null => {
  const value = hex.replace("#", "");
  const full =
    value.length === 3
      ? value
          .split("")
          .map((char) => char + char)
          .join("")
      : value;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return [
    Number.parseInt(full.slice(0, 2), 16) / 255,
    Number.parseInt(full.slice(2, 4), 16) / 255,
    Number.parseInt(full.slice(4, 6), 16) / 255,
  ];
};

/**
 * SRGB 通道（0–1）转线性光
 *
 * @param channel - SRGB 通道值（0–1）
 *
 * @returns 线性光值
 */
const toLinear = (channel: number): number =>
  channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

/**
 * 线性光转 SRGB 通道并限制在 0–1（超出色域时截断）
 *
 * @param channel - 线性光值
 *
 * @returns SRGB 通道值（0–1）
 */
const toSrgb = (channel: number): number => {
  const value = channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055;
  return Math.min(Math.max(value, 0), 1);
};

/**
 * Hex 转 OKLCH 色相与彩度
 *
 * @param hex - Hex 字符串
 *
 * @returns 色相与彩度；非法 hex 返回 null
 */
export const hexToOklch = (hex: string): Oklch | null => {
  const rgb = parseHex(hex);
  if (rgb === null) return null;
  const [r, g, b] = rgb;
  const l = Math.cbrt(0.4122214708 * toLinear(r) + 0.5363325363 * toLinear(g) + 0.0514459929 * toLinear(b));
  const m = Math.cbrt(0.2119034982 * toLinear(r) + 0.6806995451 * toLinear(g) + 0.1073969566 * toLinear(b));
  const s = Math.cbrt(0.0883024619 * toLinear(r) + 0.2817188376 * toLinear(g) + 0.6299787005 * toLinear(b));
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const beta = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const hue = (Math.atan2(beta, a) * 180) / Math.PI;
  return { hue: (hue + 360) % 360, chroma: Math.hypot(a, beta) };
};

/**
 * OKLCH 转 hex；超出 sRGB 色域的通道会被截断
 *
 * @param lightness - 亮度（0–1）
 * @param chroma - 彩度
 * @param hue - 色相（度）
 *
 * @returns #rrggbb
 */
export const oklchToHex = (lightness: number, chroma: number, hue: number): string => {
  const radian = (hue * Math.PI) / 180;
  const a = chroma * Math.cos(radian);
  const b = chroma * Math.sin(radian);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const channels = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((value) => Math.round(toSrgb(value) * 255));
  return `#${channels.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
};
