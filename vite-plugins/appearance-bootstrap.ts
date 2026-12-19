import type { Plugin } from "vite";

type Rgb = readonly [number, number, number];

/**
 * 解析 #rrggbb
 *
 * @param hex - 十六进制颜色
 *
 * @returns SRGB 通道；非法值返回 null
 */
function parseHexValue(hex: string): Rgb | null {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return null;
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
}

/**
 * 计算相对亮度
 *
 * @param rgb - SRGB 通道
 *
 * @returns 0–1 的相对亮度
 */
function luminanceValue(rgb: Rgb): number {
  const linear = rgb.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

/**
 * 计算 WCAG 对比度
 *
 * @param first - 第一个颜色
 * @param second - 第二个颜色
 *
 * @returns 对比度
 */
function contrastRatioValue(first: Rgb, second: Rgb): number {
  const a = luminanceValue(first);
  const b = luminanceValue(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/**
 * 调整颜色直到与背景达到指定对比度
 *
 * @param hex - 原始颜色
 * @param against - 背景颜色
 *
 * @returns 满足对比度要求的 #rrggbb
 */
function ensureContrastValue(hex: string, against: string): string {
  const color = parseHexValue(hex);
  const background = parseHexValue(against);
  if (color === null || background === null) return hex;
  if (contrastRatioValue(color, background) >= 4.5) return hex.toLowerCase();

  const lighten = background[0] + background[1] + background[2] < 384;
  let low = 0;
  let high = 1;
  let best = 1;
  for (let step = 0; step < 24; step += 1) {
    const middle = (low + high) / 2;
    const target = lighten ? 255 : 0;
    const candidate: Rgb = [
      Math.round(color[0] + (target - color[0]) * middle),
      Math.round(color[1] + (target - color[1]) * middle),
      Math.round(color[2] + (target - color[2]) * middle),
    ];
    if (contrastRatioValue(candidate, background) >= 4.5) {
      best = middle;
      high = middle;
    } else {
      low = middle;
    }
  }
  const target = lighten ? 255 : 0;
  const result = [
    Math.round(color[0] + (target - color[0]) * best),
    Math.round(color[1] + (target - color[1]) * best),
    Math.round(color[2] + (target - color[2]) * best),
  ];
  return `#${result.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

/**
 * 首帧前同步应用颜色模式与设计 Token
 *
 * 该函数会被序列化后注入 index.html，因此必须保持自包含。
 */
function bootstrapAppearance(): void {
  try {
    const storedMode = localStorage.getItem("vueuse-color-scheme");
    const mode = storedMode === "dark" || storedMode === "light" ? storedMode : "auto";
    const root = document.documentElement;
    root.classList.toggle(
      "dark",
      mode === "dark" || (mode === "auto" && matchMedia("(prefers-color-scheme: dark)").matches),
    );

    let radius = 0.625;
    let fontSize = 16;
    let border = 0.4;
    let motionDuration = 200;
    let easing: string | null = null;
    let surfaceHue = 250;
    let surfaceStrength = 0.15;
    let accentHue = 250;
    let accentStrength = 0.05;
    let primaryColor: string | null = null;

    const raw = localStorage.getItem("appearance");
    if (raw !== null) {
      const parsed: unknown = JSON.parse(raw);
      const state = typeof parsed === "object" && parsed !== null && "state" in parsed ? parsed.state : parsed;
      if (typeof state === "object" && state !== null) {
        if ("palette" in state && typeof state.palette === "string") root.dataset.palette = state.palette;
        if ("font" in state && typeof state.font === "string") root.dataset.font = state.font;
        if ("density" in state && typeof state.density === "string") root.dataset.density = state.density;
        if ("motion" in state && typeof state.motion === "string") root.dataset.motion = state.motion;
        if ("motionEasing" in state && typeof state.motionEasing === "string") easing = state.motionEasing;
        if ("radius" in state && typeof state.radius === "number") radius = state.radius;
        if ("fontSize" in state && typeof state.fontSize === "number") fontSize = state.fontSize;
        if ("border" in state && typeof state.border === "number") border = state.border;
        if ("motionDuration" in state && typeof state.motionDuration === "number") {
          motionDuration = state.motionDuration;
        }
        if ("primaryColor" in state && typeof state.primaryColor === "string") {
          primaryColor = /^#[0-9a-fA-F]{6}$/.test(state.primaryColor) ? state.primaryColor : null;
        }
        if ("surface" in state && typeof state.surface === "object" && state.surface !== null) {
          if ("hue" in state.surface && typeof state.surface.hue === "number") surfaceHue = state.surface.hue;
          if ("strength" in state.surface && typeof state.surface.strength === "number") {
            surfaceStrength = state.surface.strength;
          }
        }
        if ("accent" in state && typeof state.accent === "object" && state.accent !== null) {
          if ("hue" in state.accent && typeof state.accent.hue === "number") accentHue = state.accent.hue;
          if ("strength" in state.accent && typeof state.accent.strength === "number") {
            accentStrength = state.accent.strength;
          }
        }
      }
    }

    if (easing !== null) root.dataset.easing = easing;
    root.style.setProperty("--ui-radius", `${radius}rem`);
    root.style.fontSize = `${fontSize}px`;
    root.style.setProperty("--app-surface-h", String(surfaceHue));
    root.style.setProperty("--app-surface-c", (surfaceStrength * 0.03).toFixed(4));
    root.style.setProperty("--app-accent-h", String(accentHue));
    root.style.setProperty("--app-accent-c", (accentStrength * 0.08).toFixed(4));
    root.style.setProperty("--border-strength", String(border));
    root.style.setProperty("--app-motion-duration", `${motionDuration}ms`);
    root.style.removeProperty("--ui-primary");
    if (primaryColor === null) {
      delete root.dataset.customPrimary;
      root.style.removeProperty("--app-primary-light");
      root.style.removeProperty("--app-primary-dark");
    } else {
      root.dataset.customPrimary = "true";
      root.style.setProperty("--app-primary-light", ensureContrastValue(primaryColor, "#ffffff"));
      root.style.setProperty("--app-primary-dark", ensureContrastValue(primaryColor, "#18181b"));
    }
  } catch {
    // 存储不可用或数据损坏时回落到 CSS 默认值
  }
}

/**
 * 把外观 Token 的首帧引导脚本以内联同步脚本注入 index.html
 *
 * @returns Vite 插件
 */
export const appearanceBootstrapPlugin = (): Plugin => ({
  name: "appearance-bootstrap",
  transformIndexHtml: {
    order: "pre",
    handler: (): Array<{ tag: string; children: string; injectTo: "head" }> => {
      const helpers = [parseHexValue, luminanceValue, contrastRatioValue, ensureContrastValue]
        .map((fn) => fn.toString())
        .join("\n");
      return [
        {
          tag: "script",
          children: `(() => {\n${helpers}\n(${bootstrapAppearance.toString()})();\n})();`,
          injectTo: "head",
        },
      ];
    },
  },
});
