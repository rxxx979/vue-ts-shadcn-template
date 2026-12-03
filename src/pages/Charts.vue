<script setup lang="ts">
import { VisArea, VisAxis, VisLine, VisXYContainer } from "@unovis/vue";
import { computed, ref } from "vue";

/**
 * 数据点
 */
interface Point {
  /**
   * 天序号
   */
  readonly day: number;
  /**
   * 访问量
   */
  readonly visits: number;
  /**
   * 转化数
   */
  readonly conversions: number;
}

/**
 * 生成近 30 天的示例数据
 */
const series = ref<Point[]>(
  Array.from({ length: 30 }, (_, index) => ({
    day: index + 1,
    visits: Math.round(320 + Math.sin(index / 3) * 90 + index * 6),
    conversions: Math.round(48 + Math.cos(index / 4) * 14 + index * 1.4),
  })),
);

/**
 * 指标选择
 */
type Metric = "visits" | "conversions";

const activeMetric = ref<Metric>("visits");

/**
 * X 轴取值
 *
 * @param point - 数据点
 *
 * @returns 天序号
 */
const x = (point: Point): number => point.day;

/**
 * 当前指标取值
 *
 * @param point - 数据点
 *
 * @returns 指标值
 */
const y = (point: Point): number => point[activeMetric.value];

/**
 * 主序列访问量
 *
 * @param point - 数据点
 *
 * @returns 访问量
 */
const yVisits = (point: Point): number => point.visits;

/**
 * 次序列转化数
 *
 * @param point - 数据点
 *
 * @returns 转化数
 */
const yConversions = (point: Point): number => point.conversions;

/**
 * 当前指标总量
 */
const total = computed<number>(() => series.value.reduce((sum, point) => sum + point[activeMetric.value], 0));

/**
 * 当前指标均值
 */
const average = computed<number>(() => Math.round(total.value / series.value.length));

/**
 * X 轴刻度格式
 *
 * @param day - 天序号
 *
 * @returns 展示文案
 */
const formatDay = (day: number): string => `${day}日`;
</script>

<template>
  <div class="flex w-full flex-1 flex-col gap-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-3xl font-semibold tracking-[-0.03em]">图表</h1>
        <p class="text-muted-foreground mt-1 text-sm leading-relaxed">
          使用 Unovis 绘制折线与面积图，颜色取自主题变量。
        </p>
      </div>
      <div class="flex gap-1.5">
        <button
          type="button"
          class="rounded-md border px-3 py-1.5 text-xs transition-colors"
          :class="activeMetric === 'visits' ? 'bg-primary text-primary-foreground border-primary' : 'border-border'"
          @click="activeMetric = 'visits'"
        >
          访问量
        </button>
        <button
          type="button"
          class="rounded-md border px-3 py-1.5 text-xs transition-colors"
          :class="
            activeMetric === 'conversions' ? 'bg-primary text-primary-foreground border-primary' : 'border-border'
          "
          @click="activeMetric = 'conversions'"
        >
          转化数
        </button>
      </div>
    </div>

    <div class="grid gap-3 sm:grid-cols-3">
      <div class="bg-card/60 rounded-xl border p-4">
        <p class="text-muted-foreground text-xs">近 30 天总量</p>
        <p class="mt-1 font-mono text-2xl">{{ total.toLocaleString() }}</p>
      </div>
      <div class="bg-card/60 rounded-xl border p-4">
        <p class="text-muted-foreground text-xs">日均</p>
        <p class="mt-1 font-mono text-2xl">{{ average }}</p>
      </div>
      <div class="bg-card/60 rounded-xl border p-4">
        <p class="text-muted-foreground text-xs">数据点</p>
        <p class="mt-1 font-mono text-2xl">{{ series.length }}</p>
      </div>
    </div>

    <div class="bg-card/60 rounded-xl border p-3">
      <VisXYContainer :data="series" :height="320">
        <VisArea :x="x" :y="y" :opacity="0.18" color="var(--chart-1)" />
        <VisLine :x="x" :y="y" :line-width="2" color="var(--chart-1)" />
        <VisLine :x="x" :y="yVisits" :line-width="1.5" color="var(--chart-2)" />
        <VisLine :x="x" :y="yConversions" :line-width="1.5" color="var(--chart-3)" />
        <VisAxis type="x" :x="x" :tick-format="formatDay" :tick-values="[1, 5, 10, 15, 20, 25, 30]" />
        <VisAxis type="y" />
      </VisXYContainer>
    </div>
  </div>
</template>
