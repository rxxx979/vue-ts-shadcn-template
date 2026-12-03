/**
 * SRGB 分量转 16 进制
 *
 * @param value - 0–1 的分量
 *
 * @returns 两位十六进制字符串
 */
const toHexPart = (value: number): string => {
  const clamped = Math.min(1, Math.max(0, value));
  return Math.round(clamped * 255)
    .toString(16)
    .padStart(2, "0");
};

/**
 * 线性 sRGB 分量转伽马校正后的 sRGB
 *
 * @param value - 线性分量（0–1）
 *
 * @returns 伽马校正后的分量
 */
const linearToSrgb = (value: number): number => {
  const sign = value < 0 ? -1 : 1;
  const absolute = Math.abs(value);
  const corrected = absolute <= 0.0031308 ? 12.92 * absolute : 1.055 * absolute ** (1 / 2.4) - 0.055;
  return sign * corrected;
};

/**
 * 把 `oklch(...)` 颜色转换为十六进制
 *
 * 图表库（Unovis）不解析 oklch，需要在运行时转换。 公式来自 Björn Ottosson 的 OKLab 实现。
 *
 * @param value - 形如 `oklch(0.62 0.16 300)` 的颜色
 *
 * @returns 十六进制颜色；解析失败时原样返回
 */
export const oklchToHex = (value: string): string => {
  const match = /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)/.exec(value.trim());
  if (match === null) return value;

  const lightness = Number(match[1]);
  const chroma = Number(match[2]);
  const hue = (Number(match[3]) * Math.PI) / 180;

  const a = chroma * Math.cos(hue);
  const b = chroma * Math.sin(hue);

  const lPrime = lightness + 0.3963377774 * a + 0.2158037573 * b;
  const mPrime = lightness - 0.1055613458 * a - 0.0638541728 * b;
  const sPrime = lightness - 0.0894841775 * a - 1.291485548 * b;

  const l = lPrime ** 3;
  const m = mPrime ** 3;
  const s = sPrime ** 3;

  const red = linearToSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s);
  const green = linearToSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s);
  const blue = linearToSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s);

  return `#${toHexPart(red)}${toHexPart(green)}${toHexPart(blue)}`;
};

/**
 * 把任意 CSS 颜色转换为图表库可用的格式
 *
 * @param value - CSS 颜色值
 *
 * @returns 十六进制或原始值
 */
export const resolveChartColor = (value: string): string => (value.startsWith("oklch(") ? oklchToHex(value) : value);
