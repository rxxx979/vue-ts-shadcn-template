<script setup lang="ts">
import { GripVertical, Plus, RotateCcw } from "@lucide/vue";
import { ref } from "vue";
import { toast } from "vue-sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * 看板列标识
 */
type ColumnId = "todo" | "doing" | "done";

/**
 * 任务卡片
 */
interface Task {
  /**
   * 唯一标识
   */
  readonly id: string;
  /**
   * 任务标题
   */
  title: string;
  /**
   * 负责人
   */
  readonly assignee: string;
  /**
   * 标签
   */
  readonly tag: string;
  /**
   * 所在列
   */
  column: ColumnId;
}

/**
 * 列定义
 */
interface Column {
  /**
   * 列标识
   */
  readonly id: ColumnId;
  /**
   * 列标题
   */
  readonly title: string;
  /**
   * 辅助说明
   */
  readonly hint: string;
}

/**
 * 三列看板
 */
const COLUMNS: readonly Column[] = [
  { id: "todo", title: "待处理", hint: "已排期但未开始" },
  { id: "doing", title: "进行中", hint: "正在推进" },
  { id: "done", title: "已完成", hint: "验收通过" },
];

/**
 * 初始任务
 *
 * @returns 种子任务列表
 */
const seedTasks = (): Task[] => [
  { id: "T-1", title: "整理组件清单", assignee: "张三", tag: "文档", column: "todo" },
  { id: "T-2", title: "补充键盘导航用例", assignee: "李四", tag: "可访问性", column: "todo" },
  { id: "T-3", title: "主题面板色相滑块", assignee: "王五", tag: "前端", column: "doing" },
  { id: "T-4", title: "修复外接屏闪烁排查", assignee: "张三", tag: "排障", column: "doing" },
  { id: "T-5", title: "项目列表分页", assignee: "赵六", tag: "前端", column: "done" },
  { id: "T-6", title: "技术栈页面", assignee: "钱七", tag: "文档", column: "done" },
];

const tasks = ref<Task[]>(seedTasks());
const draggingId = ref<string | null>(null);
const overColumn = ref<ColumnId | null>(null);
const overTaskId = ref<string | null>(null);
const addingTo = ref<ColumnId | null>(null);
const newTitle = ref<string>("");

/**
 * 取某列的任务
 *
 * @param column - 列标识
 *
 * @returns 该列任务列表
 */
const tasksOf = (column: ColumnId): Task[] => tasks.value.filter((task) => task.column === column);

/**
 * 开始拖拽
 *
 * @param task - 被拖拽的任务
 * @param event - 拖拽事件
 */
const onDragStart = (task: Task, event: DragEvent): void => {
  draggingId.value = task.id;
  event.dataTransfer?.setData("text/plain", task.id);
  if (event.dataTransfer !== null) event.dataTransfer.effectAllowed = "move";
};

/**
 * 结束拖拽，清理状态
 */
const onDragEnd = (): void => {
  draggingId.value = null;
  overColumn.value = null;
  overTaskId.value = null;
};

/**
 * 拖入某列（列背景）
 *
 * @param column - 目标列
 */
const onDragOver = (column: ColumnId): void => {
  overColumn.value = column;
  overTaskId.value = null;
};

/**
 * 离开某列
 *
 * @param column - 离开的列
 */
const onDragLeave = (column: ColumnId): void => {
  if (overColumn.value === column) overColumn.value = null;
};

/**
 * 拖到某张卡片上：用于同列排序与跨列插入
 *
 * @param task - 目标卡片
 */
const onDragOverCard = (task: Task): void => {
  overColumn.value = task.column;
  overTaskId.value = task.id;
};

/**
 * 把任务移动到目标列，并插入到指定卡片之前
 *
 * @param taskId - 被移动的任务 id
 * @param column - 目标列
 * @param beforeId - 插入到该任务之前；null 表示追加到列尾
 */
const moveTask = (taskId: string, column: ColumnId, beforeId: string | null): void => {
  const list = [...tasks.value];
  const fromIndex = list.findIndex((item) => item.id === taskId);
  if (fromIndex === -1) return;

  const [task] = list.splice(fromIndex, 1);
  task.column = column;

  let insertAt = list.length;
  if (beforeId !== null) {
    const beforeIndex = list.findIndex((item) => item.id === beforeId);
    if (beforeIndex !== -1) insertAt = beforeIndex;
  } else {
    for (let index = list.length - 1; index >= 0; index -= 1) {
      if (list[index].column === column) {
        insertAt = index + 1;
        break;
      }
    }
  }

  list.splice(insertAt, 0, task);
  tasks.value = list;
};

/**
 * 在列背景上放下任务：追加到列尾
 *
 * @param column - 目标列
 * @param event - 放置事件
 */
const onDrop = (column: ColumnId, event: DragEvent): void => {
  const taskId = event.dataTransfer?.getData("text/plain") || draggingId.value;
  if (taskId === null || taskId === "") return;
  moveTask(taskId, column, null);
  onDragEnd();
};

/**
 * 在某张卡片上放下任务：插入到它之前
 *
 * @param task - 目标卡片
 * @param event - 放置事件
 */
const onDropOnCard = (task: Task, event: DragEvent): void => {
  const taskId = event.dataTransfer?.getData("text/plain") || draggingId.value;
  if (taskId === null || taskId === "" || taskId === task.id) return;
  moveTask(taskId, task.column, task.id);
  onDragEnd();
};

/**
 * 打开新增任务输入框
 *
 * @param column - 目标列
 */
const startAdd = (column: ColumnId): void => {
  addingTo.value = column;
  newTitle.value = "";
};

/**
 * 取消新增
 */
const cancelAdd = (): void => {
  addingTo.value = null;
  newTitle.value = "";
};

/**
 * 提交新增任务
 */
const submitAdd = (): void => {
  if (addingTo.value === null || newTitle.value.trim() === "") return;
  const column = addingTo.value;
  tasks.value = [
    ...tasks.value,
    {
      id: `T-${Date.now()}`,
      title: newTitle.value.trim(),
      assignee: "未分配",
      tag: "新任务",
      column,
    },
  ];
  cancelAdd();
};

/**
 * 重置看板
 */
const resetBoard = (): void => {
  tasks.value = seedTasks();
  toast("看板已重置");
};

/**
 * 列内任务数量
 *
 * @param column - 列标识
 *
 * @returns 数量
 */
const countOf = (column: ColumnId): number => tasksOf(column).length;
</script>

<template>
  <div class="flex w-full flex-1 flex-col gap-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-3xl font-semibold tracking-[-0.03em]">看板</h1>
        <p class="text-muted-foreground mt-1 text-sm leading-relaxed">
          使用原生 HTML5 拖拽实现跨列移动，不需要额外拖拽库。
        </p>
      </div>
      <Button variant="outline" size="sm" @click="resetBoard">
        <RotateCcw />
        重置看板
      </Button>
    </div>

    <div class="grid gap-4 md:grid-cols-3">
      <section
        v-for="column in COLUMNS"
        :key="column.id"
        :class="[
          'bg-card/60 flex min-h-80 flex-col gap-3 rounded-xl border p-3 transition-colors',
          overColumn === column.id ? 'border-primary/50 bg-accent/40' : '',
        ]"
        @dragover.prevent="onDragOver(column.id)"
        @dragleave="onDragLeave(column.id)"
        @drop.prevent="onDrop(column.id, $event)"
      >
        <header class="flex items-start justify-between gap-2">
          <div>
            <div class="flex items-center gap-2">
              <h2 class="text-sm font-medium">{{ column.title }}</h2>
              <span class="text-muted-foreground font-mono text-[10px]">{{ countOf(column.id) }}</span>
            </div>
            <p class="text-muted-foreground mt-0.5 text-[11px]">{{ column.hint }}</p>
          </div>
          <Button variant="ghost" size="icon-sm" :aria-label="`在${column.title}新增任务`" @click="startAdd(column.id)">
            <Plus />
          </Button>
        </header>

        <div class="flex flex-1 flex-col gap-2">
          <article
            v-for="task in tasksOf(column.id)"
            :key="task.id"
            draggable="true"
            :class="[
              'bg-background group cursor-grab rounded-lg border p-3 shadow-xs transition-all active:cursor-grabbing',
              draggingId === task.id ? 'opacity-40' : '',
              overTaskId === task.id && draggingId !== task.id ? 'ring-primary/50 ring-2' : '',
            ]"
            @dragstart="onDragStart(task, $event)"
            @dragend="onDragEnd"
            @dragover.prevent.stop="onDragOverCard(task)"
            @drop.prevent.stop="onDropOnCard(task, $event)"
          >
            <div class="flex items-start gap-2">
              <GripVertical
                class="text-muted-foreground mt-0.5 size-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
              />
              <div class="min-w-0 flex-1">
                <p class="text-sm leading-snug">{{ task.title }}</p>
                <div class="mt-2 flex items-center gap-2">
                  <Badge variant="outline" class="text-[10px]">{{ task.tag }}</Badge>
                  <span class="text-muted-foreground text-[11px]">{{ task.assignee }}</span>
                </div>
              </div>
            </div>
          </article>

          <div v-if="addingTo === column.id" class="space-y-2 rounded-lg border border-dashed p-2">
            <Input
              v-model="newTitle"
              :placeholder="`在「${column.title}」新增任务`"
              autofocus
              @keydown.enter.prevent="submitAdd"
              @keydown.esc="cancelAdd"
            />
            <div class="flex justify-end gap-2">
              <Button variant="ghost" size="sm" @click="cancelAdd">取消</Button>
              <Button size="sm" @click="submitAdd">添加</Button>
            </div>
          </div>

          <p
            v-else-if="tasksOf(column.id).length === 0"
            class="text-muted-foreground rounded-lg border border-dashed p-4 text-center text-xs"
          >
            拖拽任务到这里
          </p>
        </div>
      </section>
    </div>
  </div>
</template>
