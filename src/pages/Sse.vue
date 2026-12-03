<script setup lang="ts">
import { Activity, Play, Square } from "@lucide/vue";
import { nextTick, onBeforeUnmount, ref, watch } from "vue";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { connectSse } from "@/lib/sse";

import type { SseConnection } from "@/lib/sse";

/**
 * 连接状态
 */
type Status = "idle" | "connecting" | "open" | "error";

/**
 * 日志条目
 */
interface LogEntry {
  /**
   * 序号
   */
  readonly seq: number;
  /**
   * 级别
   */
  readonly level: string;
  /**
   * 消息
   */
  readonly message: string;
  /**
   * 时间戳
   */
  readonly at: string;
}

/**
 * 最多保留的日志条数
 */
const MAX_LOGS = 50;

const status = ref<Status>("idle");
const logs = ref<LogEntry[]>([]);
const logRef = ref<HTMLElement | null>(null);
let connection: SseConnection | null = null;

/**
 * 解析服务端推送的 JSON
 *
 * @param raw - 原始 data
 *
 * @returns 日志条目；结构不符时返回 null
 */
const parseEntry = (raw: string): LogEntry | null => {
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null) return null;
    if (!("seq" in data) || !("message" in data)) return null;
    return {
      seq: typeof data.seq === "number" ? data.seq : 0,
      level: "level" in data && typeof data.level === "string" ? data.level : "info",
      message: typeof data.message === "string" ? data.message : raw,
      at: "at" in data && typeof data.at === "string" ? data.at : new Date().toISOString(),
    };
  } catch {
    return null;
  }
};

/**
 * 开始连接
 */
const start = (): void => {
  if (connection !== null) return;
  status.value = "connecting";
  connection = connectSse({
    url: "/api/demo-stream",
    events: ["tick"],
    onOpen: () => {
      status.value = "open";
    },
    onError: () => {
      status.value = "error";
    },
    onMessage: (message) => {
      const entry = parseEntry(message.data);
      if (entry === null) return;
      logs.value = [...logs.value, entry].slice(-MAX_LOGS);
    },
  });
};

/**
 * 断开连接
 */
const stop = (): void => {
  connection?.close();
  connection = null;
  status.value = "idle";
};

/**
 * 清空日志
 */
const clear = (): void => {
  logs.value = [];
};

watch(
  () => logs.value.length,
  async () => {
    await nextTick();
    logRef.value?.scrollTo({ top: logRef.value.scrollHeight });
  },
);

onBeforeUnmount(() => {
  connection?.close();
});

/**
 * 状态徽章样式
 *
 * @param value - 连接状态
 *
 * @returns 徽章变体
 */
const statusVariant = (value: Status): "default" | "secondary" | "destructive" | "outline" => {
  if (value === "open") return "default";
  if (value === "error") return "destructive";
  if (value === "connecting") return "secondary";
  return "outline";
};

/**
 * 状态文案
 *
 * @param value - 连接状态
 *
 * @returns 展示文案
 */
const statusLabel = (value: Status): string => {
  if (value === "open") return "已连接";
  if (value === "error") return "连接失败";
  if (value === "connecting") return "连接中";
  return "未连接";
};

/**
 * 截取时间部分
 *
 * @param at - ISO 时间
 *
 * @returns HH:mm:ss
 */
const timeOf = (at: string): string => at.slice(11, 19);
</script>

<template>
  <div class="flex w-full flex-1 flex-col gap-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-3xl font-semibold tracking-[-0.03em]">实时事件</h1>
        <p class="text-muted-foreground mt-1 text-sm leading-relaxed">
          通过 SSE 接收服务端推送。演示端点由 Vite 开发中间件提供，生产构建下不可用。
        </p>
      </div>
      <div class="flex items-center gap-2">
        <Badge :variant="statusVariant(status)">{{ statusLabel(status) }}</Badge>
        <Button v-if="status === 'idle' || status === 'error'" size="sm" @click="start">
          <Play />
          连接
        </Button>
        <Button v-else variant="outline" size="sm" @click="stop">
          <Square />
          断开
        </Button>
        <Button variant="ghost" size="sm" @click="clear">清空</Button>
      </div>
    </div>

    <div class="grid gap-3 sm:grid-cols-3">
      <div class="bg-card/60 rounded-xl border p-4">
        <p class="text-muted-foreground text-xs">已接收事件</p>
        <p class="mt-1 font-mono text-2xl">{{ logs.length }}</p>
      </div>
      <div class="bg-card/60 rounded-xl border p-4">
        <p class="text-muted-foreground text-xs">最近序号</p>
        <p class="mt-1 font-mono text-2xl">{{ logs.at(-1)?.seq ?? 0 }}</p>
      </div>
      <div class="bg-card/60 rounded-xl border p-4">
        <p class="text-muted-foreground text-xs">连接状态</p>
        <p class="mt-1 flex items-center gap-2 text-sm">
          <Activity :class="['size-4', status === 'open' ? 'text-emerald-600' : 'text-muted-foreground']" />
          {{ statusLabel(status) }}
        </p>
      </div>
    </div>

    <div ref="logRef" class="bg-card/60 h-96 overflow-y-auto rounded-xl border p-3">
      <p v-if="logs.length === 0" class="text-muted-foreground flex h-full items-center justify-center text-sm">
        点击「连接」开始接收事件
      </p>
      <ul v-else class="space-y-1 font-mono text-xs">
        <li v-for="entry in logs" :key="entry.seq" class="flex gap-3 rounded px-2 py-1 hover:bg-muted/60">
          <span class="text-muted-foreground w-16 shrink-0">{{ timeOf(entry.at) }}</span>
          <span class="text-muted-foreground w-12 shrink-0">#{{ entry.seq }}</span>
          <span :class="entry.level === 'warn' ? 'text-amber-600' : 'text-foreground'">{{ entry.message }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>
