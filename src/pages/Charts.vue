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
} from "@unovis/vue";
import { computed, ref } from "vue";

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

const months = ref<MonthPoint[]>(
  Array.from({ length: 12 }, (_, index) => ({
    month: index + 1,
    revenue: Math.round(420 + Math.sin(index / 2) * 80 + index * 28),
    cost: Math.round(260 + Math.cos(index / 3) * 40 + index * 14),
    users: Math.round(120 + Math.sin(index / 2.5) * 30 + index * 9),
  })),
);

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
    <div>
      <h1 class="text-3xl font-semibold tracking-[-0.03em]">图表</h1>
      <p class="text-muted-foreground mt-1 text-sm leading-relaxed">
        基于 Unovis 的常用图表：折线、面积、分组柱、堆叠柱、散点、环形与径向条形。
      </p>
    </div>

    <section class="grid gap-4 lg:grid-cols-2">
      <div class="bg-card/60 rounded-xl border p-4">
        <h2 class="text-sm font-medium">折线图</h2>
        <p class="text-muted-foreground mb-3 text-xs">多序列趋势，坐标轴自动刻度</p>
        <VisXYContainer :data="months" :height="240">
          <VisLine :x="xMonth" :y="[yRevenue, yCost]" :color="palette.slice(0, 2)" />
          <VisAxis type="x" :x="xMonth" :tick-format="formatMonth" :grid="false" />
          <VisAxis type="y" />
        </VisXYContainer>
      </div>

      <div class="bg-card/60 rounded-xl border p-4">
        <h2 class="text-sm font-medium">面积图</h2>
        <p class="text-muted-foreground mb-3 text-xs">单序列填充面积</p>
        <VisXYContainer :data="months" :height="240">
          <VisArea :x="xMonth" :y="yRevenue" :color="palette[0]" :opacity="0.2" />
          <VisLine :x="xMonth" :y="yRevenue" :color="palette[0]" :line-width="2" />
          <VisAxis type="x" :x="xMonth" :tick-format="formatMonth" :grid="false" />
          <VisAxis type="y" />
        </VisXYContainer>
      </div>

      <div class="bg-card/60 rounded-xl border p-4">
        <h2 class="text-sm font-medium">分组柱状图</h2>
        <p class="text-muted-foreground mb-3 text-xs">收入与成本按月份并列</p>
        <VisXYContainer :data="months" :height="240">
          <VisGroupedBar :x="xMonth" :y="[yRevenue, yCost]" :color="palette.slice(0, 2)" />
          <VisAxis type="x" :x="xMonth" :tick-format="formatMonth" :grid="false" />
          <VisAxis type="y" />
        </VisXYContainer>
      </div>

      <div class="bg-card/60 rounded-xl border p-4">
        <h2 class="text-sm font-medium">堆叠柱状图</h2>
        <p class="text-muted-foreground mb-3 text-xs">三段数据累加展示</p>
        <VisXYContainer :data="months" :height="240">
          <VisStackedBar :x="xMonth" :y="[yRevenue, yCost, yUsers]" :color="palette.slice(0, 3)" />
          <VisAxis type="x" :x="xMonth" :tick-format="formatMonth" :grid="false" />
          <VisAxis type="y" />
        </VisXYContainer>
      </div>

      <div class="bg-card/60 rounded-xl border p-4">
        <h2 class="text-sm font-medium">散点图</h2>
        <p class="text-muted-foreground mb-3 text-xs">投入与收入的相关性</p>
        <VisXYContainer :data="scatter" :height="240">
          <VisScatter :x="xSpend" :y="yScatter" :size="6" :color="palette[2]" />
          <VisAxis type="x" :x="xSpend" />
          <VisAxis type="y" />
        </VisXYContainer>
      </div>

      <div class="bg-card/60 rounded-xl border p-4">
        <h2 class="text-sm font-medium">环形图</h2>
        <p class="text-muted-foreground mb-3 text-xs">渠道占比</p>
        <VisSingleContainer :data="channels" :height="240">
          <VisDonut :value="channelValue" :label="channelLabel" :color="palette" :arc-width="38" :pad-angle="0.02" />
        </VisSingleContainer>
      </div>

      <div class="bg-card/60 rounded-xl border p-4">
        <h2 class="text-sm font-medium">径向条形图</h2>
        <p class="text-muted-foreground mb-3 text-xs">同一组数据的径向表达</p>
        <VisSingleContainer :data="channels" :height="240">
          <VisRadialBar :value="channelValue" :label="channelLabel" :color="palette" :bar-width="6" />
        </VisSingleContainer>
      </div>

      <div class="bg-card/60 rounded-xl border p-4">
        <h2 class="text-sm font-medium">组合图表</h2>
        <p class="text-muted-foreground mb-3 text-xs">柱状与折线叠加，共享坐标轴</p>
        <VisXYContainer :data="months" :height="240">
          <VisGroupedBar :x="xMonth" :y="[yRevenue]" :color="palette[1]" :rounded="true" />
          <VisLine :x="xMonth" :y="yCost" :color="palette[0]" :line-width="2" />
          <VisAxis type="x" :x="xMonth" :tick-format="formatMonth" :grid="false" />
          <VisAxis type="y" />
        </VisXYContainer>
      </div>
    </section>
  </div>
</template>
