<script setup lang="ts">
import { CheckCircle2, FileUp, Loader, RotateCcw, Upload, X } from "@lucide/vue";
import { computed, onBeforeUnmount, ref } from "vue";
import { toast } from "vue-sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

/**
 * 上传状态
 */
type UploadStatus = "pending" | "uploading" | "done" | "error";

/**
 * 队列项
 */
interface UploadItem {
  /**
   * 唯一标识
   */
  readonly id: string;
  /**
   * 文件名
   */
  readonly name: string;
  /**
   * 字节大小
   */
  readonly size: number;
  /**
   * 进度（0–100）
   */
  progress: number;
  /**
   * 状态
   */
  status: UploadStatus;
  /**
   * 错误信息
   */
  error?: string;
}

/**
 * 模拟上传的进度步长
 */
const STEP = 7;

/**
 * 超过该大小的文件直接失败，用于演示重试
 */
const FAIL_SIZE_LIMIT = 5 * 1024 * 1024;

const items = ref<UploadItem[]>([]);
const dragging = ref<boolean>(false);
const timers = new Map<string, ReturnType<typeof setInterval>>();

/**
 * 格式化文件大小
 *
 * @param size - 字节数
 *
 * @returns 可读大小
 */
const formatSize = (size: number): string => {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
};

/**
 * 停止某项的模拟计时器
 *
 * @param id - 队列项 id
 */
const stopTimer = (id: string): void => {
  const timer = timers.get(id);
  if (timer !== undefined) {
    clearInterval(timer);
    timers.delete(id);
  }
};

/**
 * 开始模拟上传
 *
 * @param id - 队列项 id
 */
const startUpload = (id: string): void => {
  const item = items.value.find((entry) => entry.id === id);
  if (item === undefined) return;
  item.status = "uploading";
  item.progress = 0;
  stopTimer(id);

  const timer = setInterval(() => {
    const current = items.value.find((entry) => entry.id === id);
    if (current === undefined) {
      stopTimer(id);
      return;
    }

    // 大文件模拟失败，用于演示重试
    if (current.size > FAIL_SIZE_LIMIT && current.progress > 40) {
      current.status = "error";
      current.error = "文件超过 5MB，模拟上传失败";
      stopTimer(id);
      return;
    }

    current.progress = Math.min(100, current.progress + STEP);
    if (current.progress >= 100) {
      current.status = "done";
      stopTimer(id);
    }
  }, 220);

  timers.set(id, timer);
};

/**
 * 加入队列
 *
 * @param files - 选中的文件
 */
const addFiles = (files: readonly File[]): void => {
  if (files.length === 0) return;
  const added = files.map((file, index) => ({
    id: `${Date.now()}-${index}`,
    name: file.name,
    size: file.size,
    progress: 0,
    status: "pending" as UploadStatus,
  }));
  items.value = [...items.value, ...added];
  for (const item of added) startUpload(item.id);
};

/**
 * 处理文件选择
 *
 * @param event - Change 事件
 */
const onSelect = (event: Event): void => {
  if (!(event.target instanceof HTMLInputElement)) return;
  const { files } = event.target;
  if (files !== null) addFiles([...files]);
  event.target.value = "";
};

/**
 * 处理拖放上传
 *
 * @param event - 拖放事件
 */
const onDrop = (event: DragEvent): void => {
  dragging.value = false;
  const files = event.dataTransfer?.files;
  if (files === undefined || files === null) return;
  addFiles([...files]);
};

/**
 * 拖入时高亮
 */
const onDragOver = (): void => {
  dragging.value = true;
};

/**
 * 离开时取消高亮
 */
const onDragLeave = (): void => {
  dragging.value = false;
};

/**
 * 取消上传
 *
 * @param item - 队列项
 */
const cancel = (item: UploadItem): void => {
  stopTimer(item.id);
  item.status = "pending";
  item.progress = 0;
};

/**
 * 重试失败项
 *
 * @param item - 队列项
 */
const retry = (item: UploadItem): void => {
  item.error = undefined;
  startUpload(item.id);
};

/**
 * 移除队列项
 *
 * @param item - 队列项
 */
const remove = (item: UploadItem): void => {
  stopTimer(item.id);
  items.value = items.value.filter((entry) => entry.id !== item.id);
};

/**
 * 清空已完成的项
 */
const clearDone = (): void => {
  for (const item of items.value) {
    if (item.status === "done") stopTimer(item.id);
  }
  items.value = items.value.filter((entry) => entry.status !== "done");
  toast("已清空完成项");
};

/**
 * 队列统计
 */
const stats = computed(() => ({
  total: items.value.length,
  done: items.value.filter((item) => item.status === "done").length,
  failed: items.value.filter((item) => item.status === "error").length,
  size: items.value.reduce((sum, item) => sum + item.size, 0),
}));

onBeforeUnmount(() => {
  for (const id of timers.keys()) stopTimer(id);
});

/**
 * 状态徽章文案
 *
 * @param status - 上传状态
 *
 * @returns 展示文案
 */
const statusLabel = (status: UploadStatus): string => {
  if (status === "pending") return "等待中";
  if (status === "uploading") return "上传中";
  if (status === "done") return "已完成";
  return "失败";
};
</script>

<template>
  <div class="flex w-full flex-1 flex-col gap-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-3xl font-semibold tracking-[-0.03em]">上传</h1>
        <p class="text-muted-foreground mt-1 text-sm leading-relaxed">
          拖拽或选择文件，队列会模拟上传进度；超过 5MB 的文件会模拟失败以演示重试。
        </p>
      </div>
      <div class="flex gap-2">
        <Button variant="outline" size="sm" @click="clearDone">清空完成项</Button>
      </div>
    </div>

    <div
      :class="[
        'flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors',
        dragging ? 'border-primary/60 bg-accent/40' : 'border-border',
      ]"
      @dragover.prevent="onDragOver"
      @dragleave.prevent="onDragLeave"
      @drop.prevent="onDrop"
    >
      <div class="bg-muted flex size-12 items-center justify-center rounded-full">
        <Upload class="text-muted-foreground size-5" />
      </div>
      <div>
        <p class="text-sm font-medium">把文件拖到这里</p>
        <p class="text-muted-foreground mt-1 text-xs">或点击下方按钮选择文件</p>
      </div>
      <Button variant="outline" size="sm" as-child>
        <label class="cursor-pointer">
          <FileUp class="size-4" />
          选择文件
          <input type="file" multiple class="hidden" @change="onSelect" />
        </label>
      </Button>
    </div>

    <div class="text-muted-foreground flex flex-wrap gap-4 font-mono text-[11px]">
      <span>共 {{ stats.total }} 个</span>
      <span>已完成 {{ stats.done }}</span>
      <span>失败 {{ stats.failed }}</span>
      <span>总大小 {{ formatSize(stats.size) }}</span>
    </div>

    <div v-if="items.length > 0" class="space-y-2">
      <div v-for="item in items" :key="item.id" class="bg-card/60 flex items-center gap-3 rounded-lg border p-3">
        <div class="bg-muted flex size-9 shrink-0 items-center justify-center rounded-md">
          <CheckCircle2 v-if="item.status === 'done'" class="text-emerald-600 size-4" />
          <Loader v-else-if="item.status === 'uploading'" class="size-4 animate-spin" />
          <FileUp v-else class="text-muted-foreground size-4" />
        </div>

        <div class="min-w-0 flex-1 space-y-1">
          <div class="flex items-center justify-between gap-3">
            <span class="truncate text-sm">{{ item.name }}</span>
            <Badge :variant="item.status === 'error' ? 'destructive' : 'outline'" class="shrink-0 text-[10px]">
              {{ statusLabel(item.status) }}
            </Badge>
          </div>
          <div class="flex items-center gap-2">
            <Progress
              :model-value="item.progress"
              :class="[
                'h-1.5 flex-1',
                item.status === 'error' ? '[&_[data-slot=progress-indicator]]:bg-destructive' : '',
              ]"
            />
            <span class="text-muted-foreground w-10 text-right font-mono text-[10px]">{{ item.progress }}%</span>
          </div>
          <p v-if="item.error" class="text-destructive text-[11px]">{{ item.error }}</p>
          <p v-else class="text-muted-foreground font-mono text-[10px]">{{ formatSize(item.size) }}</p>
        </div>

        <div class="flex shrink-0 gap-1">
          <Button v-if="item.status === 'error'" variant="ghost" size="icon-sm" aria-label="重试" @click="retry(item)">
            <RotateCcw />
          </Button>
          <Button
            v-if="item.status === 'uploading'"
            variant="ghost"
            size="icon-sm"
            aria-label="取消"
            @click="cancel(item)"
          >
            <X />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="移除" @click="remove(item)">
            <X />
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>
