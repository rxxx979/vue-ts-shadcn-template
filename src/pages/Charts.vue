<script setup lang="ts">
import {
  VisArea,
  VisAxis,
  VisDonut,
  VisGroupedBar,
  VisLine,
  VisRadialBar,
  VisScatter,
  VisSingleContainer,
  VisStackedBar,
  VisXYContainer,
  VisCrosshair,
  VisDonutSelectors,
  VisGroupedBarSelectors,
  VisRadialBarSelectors,
  VisScatterSelectors,
  VisStackedBarSelectors,
} from "@unovis/vue";
import { computed, ref } from "vue";

import ChartTooltip from "@/components/showcase/ChartTooltip.vue";
import { Button } from "@/components/ui/button";
import { resolveChartColor } from "@/lib/color";
import { useThemeStore } from "@/stores/theme";

/**
 * 月度数据点
 */
interface MonthPoint {
  /**
   * 月份序号
   */
  readonly month: number;
  /**
   * 收入
   */
  readonly revenue: number;
  /**
   * 成本
   */
  readonly cost: number;
  /**
   * 新增用户
   */
  readonly users: number;
}

/**
 * 渠道数据
 */
interface ChannelSlice {
  /**
   * 渠道名
   */
  readonly name: string;
  /**
   * 数值
   */
  readonly value: number;
}

/**
 * 构造月度数据
 *
 * @param salt - 扰动值，用于刷新动画
 *
 * @returns 12 个月的序列
 */
const buildMonths = (salt: number): MonthPoint[] =>
  Array.from({ length: 12 }, (_, index) => ({
    month: index + 1,
    revenue: Math.round(420 + Math.sin((index + salt) / 2) * 80 + index * 28),
    cost: Math.round(260 + Math.cos((index + salt) / 3) * 40 + index * 14),
    users: Math.round(120 + Math.sin((index + salt) / 2.5) * 30 + index * 9),
  }));

const months = ref<MonthPoint[]>(buildMonths(0));

const channels = ref<ChannelSlice[]>([
  { name: "自然搜索", value: 4200 },
  { name: "直接访问", value: 3100 },
  { name: "社交媒体", value: 2400 },
  { name: "邮件推广", value: 1600 },
  { name: "付费广告", value: 1200 },
]);

const scatter = ref<Array<{ readonly spend: number; readonly revenue: number }>>(
  Array.from({ length: 26 }, (_, index) => ({
    spend: 40 + index * 7,
    revenue: Math.round(90 + index * 11 + Math.sin(index / 2) * 60),
  })),
);

const seed = ref<number>(0);

/**
 * 重新生成数据，触发图表过渡动画
 */
const regenerate = (): void => {
  seed.value += 1;
  months.value = buildMonths(seed.value * 0.8);
  channels.value = channels.value.map((slice, index) => ({
    name: slice.name,
    value: Math.max(600, slice.value + (((seed.value * 7 + index * 13) % 500) - 250)),
  }));
  scatter.value = scatter.value.map((point, index) => ({
    spend: point.spend,
    revenue: Math.max(30, point.revenue + (((seed.value * 11 + index * 9) % 80) - 40)),
  }));
};

/**
 * 月份 X 轴取值
 *
 * @param point - 数据点
 *
 * @returns 月份数值
 */
const xMonth = (point: MonthPoint): number => point.month;

/**
 * 收入取值
 *
 * @param point - 数据点
 *
 * @returns 收入
 */
const yRevenue = (point: MonthPoint): number => point.revenue;

/**
 * 成本取值
 *
 * @param point - 数据点
 *
 * @returns 成本
 */
const yCost = (point: MonthPoint): number => point.cost;

/**
 * 新增用户取值
 *
 * @param point - 数据点
 *
 * @returns 新增用户
 */
const yUsers = (point: MonthPoint): number => point.users;

/**
 * 渠道环形图取值
 *
 * @param slice - 渠道数据
 *
 * @returns 数值
 */
const channelValue = (slice: ChannelSlice): number => slice.value;

/**
 * 渠道标签
 *
 * @param slice - 渠道数据
 *
 * @returns 渠道名
 */
const channelLabel = (slice: ChannelSlice): string => slice.name;

/**
 * 散点 X 轴取值
 *
 * @param point - 数据点
 *
 * @returns 投入
 */
const xSpend = (point: { readonly spend: number }): number => point.spend;

/**
 * 散点 Y 轴取值
 *
 * @param point - 数据点
 *
 * @returns 收入
 */
const yScatter = (point: { readonly revenue: number }): number => point.revenue;

/**
 * 判断是否为月度数据点
 *
 * @param value - 待判断值
 *
 * @returns 类型收窄结果
 */
const isMonthPoint = (value: unknown): value is MonthPoint =>
  typeof value === "object" && value !== null && "month" in value && "revenue" in value;

/**
 * 判断是否为渠道数据
 *
 * @param value - 待判断值
 *
 * @returns 类型收窄结果
 */
const isChannelSlice = (value: unknown): value is ChannelSlice =>
  typeof value === "object" && value !== null && "name" in value && "value" in value;

/**
 * 判断是否为散点数据
 *
 * @param value - 待判断值
 *
 * @returns 类型收窄结果
 */
const isScatterPoint = (value: unknown): value is { readonly spend: number; readonly revenue: number } =>
  typeof value === "object" && value !== null && "spend" in value && "revenue" in value;

/**
 * 取出 Unovis 柱状类组件回调里的原始数据
 *
 * @param data - 回调数据
 *
 * @returns 原始数据点
 */
const unwrapDatum = (data: unknown): unknown => {
  if (Array.isArray(data)) return data[0];
  if (typeof data === "object" && data !== null && "datum" in data) return data.datum;
  return data;
};

/**
 * 取出 Unovis 环形/径向组件回调里的原始数据
 *
 * @param data - 回调数据
 *
 * @returns 原始数据点
 */
const unwrapSlice = (data: unknown): unknown => {
  if (Array.isArray(data)) return data[0];
  if (typeof data === "object" && data !== null && "data" in data) return data.data;
  return data;
};

/**
 * 从 tooltip 回调数据中取出首个匹配项
 *
 * @param data - Unovis 传入的数据（单个或数组）
 * @param guard - 类型守卫
 *
 * @returns 首个匹配项
 */
const firstOf = <T>(data: unknown, guard: (value: unknown) => value is T): T | null => {
  const items: unknown[] = Array.isArray(data) ? data : [data];
  const found = items.find((item) => guard(item));
  return found ?? null;
};

/**
 * 生成一行 tooltip 内容
 *
 * @param label - 标签
 * @param value - 数值
 *
 * @returns HTML 片段
 */
const tooltipRow = (label: string, value: number | string): string =>
  `<div style="display:flex;justify-content:space-between;gap:18px"><span style="opacity:.65">${label}</span><b>${typeof value === "number" ? value.toLocaleString() : value}</b></div>`;

/**
 * 可展示的数值字段
 */
type MonthField = "revenue" | "cost" | "users";

/**
 * 字段定义
 */
interface MonthFieldSpec {
  /**
   * 字段名
   */
  readonly key: MonthField;
  /**
   * 展示标签
   */
  readonly label: string;
}

/**
 * 生成月度数据 tooltip（只展示指定字段）
 *
 * @param data - Unovis 传入的数据
 * @param fields - 需要展示的字段
 *
 * @returns HTML 字符串
 */
const monthTooltip = (data: unknown, fields: readonly MonthFieldSpec[]): string => {
  const point = firstOf(unwrapDatum(data), isMonthPoint);
  if (point === null) return "";
  const rows = fields.map((field) => tooltipRow(field.label, point[field.key])).join("");
  return `<strong>${point.month} 月</strong>${rows}`;
};

/**
 * 折线图 tooltip：只展示两条序列
 *
 * @param data - Unovis 传入的数据
 *
 * @returns HTML 字符串
 */
const lineTooltip = (data: unknown): string =>
  monthTooltip(data, [
    { key: "revenue", label: "收入" },
    { key: "cost", label: "成本" },
  ]);

/**
 * 面积图 tooltip：单序列
 *
 * @param data - Unovis 传入的数据
 *
 * @returns HTML 字符串
 */
const areaTooltip = (data: unknown): string => monthTooltip(data, [{ key: "revenue", label: "收入" }]);

/**
 * 分组柱状图 tooltip
 *
 * @param data - Unovis 传入的数据
 *
 * @returns HTML 字符串
 */
const groupedTooltip = (data: unknown): string => lineTooltip(data);

/**
 * 堆叠柱状图 tooltip：三段累加
 *
 * @param data - Unovis 传入的数据
 *
 * @returns HTML 字符串
 */
const stackedTooltip = (data: unknown): string =>
  monthTooltip(data, [
    { key: "revenue", label: "收入" },
    { key: "cost", label: "成本" },
    { key: "users", label: "新增用户" },
  ]);

/**
 * 组合图 tooltip：柱是收入、线是成本
 *
 * @param data - Unovis 传入的数据
 *
 * @returns HTML 字符串
 */
const comboTooltip = (data: unknown): string => lineTooltip(data);

/**
 * 渠道数据 tooltip
 *
 * @param data - Unovis 传入的数据
 *
 * @returns HTML 字符串
 */
const channelTooltip = (data: unknown): string => {
  const slice = firstOf(unwrapSlice(data), isChannelSlice);
  if (slice === null) return "";
  const total = channels.value.reduce((sum, item) => sum + item.value, 0);
  const share = total === 0 ? 0 : Math.round((slice.value / total) * 100);
  return `<strong>${slice.name}</strong>${tooltipRow("数值", slice.value)}${tooltipRow("占比", `${String(share)}%`)}`;
};

/**
 * 散点 tooltip
 *
 * @param data - Unovis 传入的数据
 *
 * @returns HTML 字符串
 */
const scatterTooltip = (data: unknown): string => {
  const point = firstOf(unwrapDatum(data), isScatterPoint);
  if (point === null) return "";
  return `${tooltipRow("投入", point.spend)}${tooltipRow("收入", point.revenue)}`;
};

/**
 * 折线图 crosshair
 *
 * @param point - 最近的数据点
 *
 * @returns HTML 字符串
 */
const lineCrosshair = (point: MonthPoint): string => lineTooltip(point);

/**
 * 面积图 crosshair
 *
 * @param point - 最近的数据点
 *
 * @returns HTML 字符串
 */
const areaCrosshair = (point: MonthPoint): string => areaTooltip(point);

/**
 * 组合图 crosshair
 *
 * @param point - 最近的数据点
 *
 * @returns HTML 字符串
 */
const comboCrosshair = (point: MonthPoint): string => comboTooltip(point);

/**
 * 月份刻度格式化
 *
 * @param month - 月份数值
 *
 * @returns 展示文案
 */
const formatMonth = (month: number): string => `${month}月`;

const theme = useThemeStore();

/**
 * 读取主题图表色板
 *
 * Unovis 不接受 CSS 变量字符串，需要在运行时解析成具体颜色值。
 *
 * @returns 五个图表色
 */
const palette = computed<string[]>(() => {
  // 依赖主题配置，主题切换后重新解析
  void theme.mode;
  void theme.preset;
  void theme.surface;
  const style = getComputedStyle(document.documentElement);
  return ["--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5"].map((name) =>
    resolveChartColor(style.getPropertyValue(name).trim()),
  );
});
</script>

<template>
  <div class="flex w-full flex-1 flex-col gap-6">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-3xl font-semibold tracking-[-0.03em]">图表</h1>
        <p class="text-muted-foreground mt-1 text-sm leading-relaxed">
          基于 Unovis 的常用图表，支持数据过渡动画与悬浮 tooltip。
        </p>
      </div>
      <Button variant="outline" size="sm" @click="regenerate">刷新数据</Button>
    </div>

    <section class="grid gap-4 lg:grid-cols-2">
      <div class="bg-card/60 rounded-xl border p-4">
        <h2 class="text-sm font-medium">折线图</h2>
        <p class="text-muted-foreground mb-3 text-xs">多序列趋势，坐标轴自动刻度</p>
        <VisXYContainer :data="months" :height="240">
          <VisLine :x="xMonth" :y="[yRevenue, yCost]" :color="palette.slice(0, 2)" :duration="700" />
          <VisCrosshair :x="xMonth" :template="lineCrosshair" />
          <VisAxis type="x" :x="xMonth" :tick-format="formatMonth" :grid="false" />
          <VisAxis type="y" />
        </VisXYContainer>
      </div>

      <div class="bg-card/60 rounded-xl border p-4">
        <h2 class="text-sm font-medium">面积图</h2>
        <p class="text-muted-foreground mb-3 text-xs">单序列填充面积</p>
        <VisXYContainer :data="months" :height="240">
          <VisArea :x="xMonth" :y="yRevenue" :color="palette[0]" :opacity="0.2" :duration="700" />
          <VisCrosshair :x="xMonth" :template="areaCrosshair" />
          <VisLine :x="xMonth" :y="yRevenue" :color="palette[0]" :line-width="2" />
          <VisAxis type="x" :x="xMonth" :tick-format="formatMonth" :grid="false" />
          <VisAxis type="y" />
        </VisXYContainer>
      </div>

      <div class="bg-card/60 rounded-xl border p-4">
        <h2 class="text-sm font-medium">分组柱状图</h2>
        <p class="text-muted-foreground mb-3 text-xs">收入与成本按月份并列</p>
        <VisXYContainer :data="months" :height="240">
          <VisGroupedBar :x="xMonth" :y="[yRevenue, yCost]" :color="palette.slice(0, 2)" :duration="700" />
          <ChartTooltip :triggers="{ [VisGroupedBarSelectors.bar]: groupedTooltip }" />
          <VisAxis type="x" :x="xMonth" :tick-format="formatMonth" :grid="false" />
          <VisAxis type="y" />
        </VisXYContainer>
      </div>

      <div class="bg-card/60 rounded-xl border p-4">
        <h2 class="text-sm font-medium">堆叠柱状图</h2>
        <p class="text-muted-foreground mb-3 text-xs">三段数据累加展示</p>
        <VisXYContainer :data="months" :height="240">
          <VisStackedBar :x="xMonth" :y="[yRevenue, yCost, yUsers]" :color="palette.slice(0, 3)" :duration="700" />
          <ChartTooltip :triggers="{ [VisStackedBarSelectors.bar]: stackedTooltip }" />
          <VisAxis type="x" :x="xMonth" :tick-format="formatMonth" :grid="false" />
          <VisAxis type="y" />
        </VisXYContainer>
      </div>

      <div class="bg-card/60 rounded-xl border p-4">
        <h2 class="text-sm font-medium">散点图</h2>
        <p class="text-muted-foreground mb-3 text-xs">投入与收入的相关性</p>
        <VisXYContainer :data="scatter" :height="240">
          <VisScatter :x="xSpend" :y="yScatter" :size="6" :color="palette[2]" :duration="700" />
          <ChartTooltip :triggers="{ [VisScatterSelectors.point]: scatterTooltip }" />
          <VisAxis type="x" :x="xSpend" />
          <VisAxis type="y" />
        </VisXYContainer>
      </div>

      <div class="bg-card/60 rounded-xl border p-4">
        <h2 class="text-sm font-medium">环形图</h2>
        <p class="text-muted-foreground mb-3 text-xs">渠道占比</p>
        <VisSingleContainer :data="channels" :height="240">
          <VisDonut
            :value="channelValue"
            :label="channelLabel"
            :color="palette"
            :arc-width="38"
            :pad-angle="0.02"
            :duration="700"
          />
          <ChartTooltip :triggers="{ [VisDonutSelectors.segment]: channelTooltip }" />
        </VisSingleContainer>
      </div>

      <div class="bg-card/60 rounded-xl border p-4">
        <h2 class="text-sm font-medium">径向条形图</h2>
        <p class="text-muted-foreground mb-3 text-xs">同一组数据的径向表达</p>
        <VisSingleContainer :data="channels" :height="240">
          <VisRadialBar :value="channelValue" :label="channelLabel" :color="palette" :bar-width="6" :duration="700" />
          <ChartTooltip :triggers="{ [VisRadialBarSelectors.bar]: channelTooltip }" />
        </VisSingleContainer>
      </div>

      <div class="bg-card/60 rounded-xl border p-4">
        <h2 class="text-sm font-medium">组合图表</h2>
        <p class="text-muted-foreground mb-3 text-xs">柱状与折线叠加，共享坐标轴</p>
        <VisXYContainer :data="months" :height="240">
          <VisGroupedBar :x="xMonth" :y="[yRevenue]" :color="palette[1]" :rounded="true" :duration="700" />
          <VisLine :x="xMonth" :y="yCost" :color="palette[0]" :line-width="2" :duration="700" />
          <VisCrosshair :x="xMonth" :template="comboCrosshair" />
          <VisAxis type="x" :x="xMonth" :tick-format="formatMonth" :grid="false" />
          <VisAxis type="y" />
        </VisXYContainer>
      </div>
    </section>
  </div>
</template>
