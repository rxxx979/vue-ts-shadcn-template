<script setup lang="ts">
import type {
  ColumnFiltersState,
  PaginationState,
  Row,
  RowSelectionState,
  SortingState,
  Updater,
} from "@tanstack/vue-table";
import type { VNode } from "vue";

/**
 * 列显隐状态（v9 未单独导出该别名）
 */
type VisibilityState = Record<string, boolean>;

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Columns3,
  GripVertical,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
} from "@lucide/vue";
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_equals,
  FlexRender,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_basic,
  tableFeatures,
  useTable,
} from "@tanstack/vue-table";
import { useVirtualizer } from "@tanstack/vue-virtual";
import { computed, h, ref, watch } from "vue";
import { RouterLink } from "vue-router";
import { toast } from "vue-sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PRIORITY_LABELS, STATUS_LABELS, STATUS_OPTIONS, addProject, projects } from "@/pages/showcase/projects-data";

import type { Project, ProjectStatus } from "@/pages/showcase/projects-data";

/**
 * TanStack Table 能力集合
 */
const TABLE_FEATURES = tableFeatures({
  columnFilteringFeature,
  columnVisibilityFeature,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: { equals: filterFn_equals },
  sortFns: { basic: sortFn_basic },
});

/**
 * 列显示名
 */
const COLUMN_LABELS: Readonly<Record<string, string>> = {
  name: "项目",
  owner: "负责人",
  status: "状态",
  priority: "优先级",
  progress: "进度",
  updatedAt: "更新时间",
};

/**
 * 每页条数
 */
const PAGE_SIZE = 50;

/**
 * 虚拟行高度
 */
const ROW_HEIGHT = 56;

const search = ref<string>("");
const statusFilter = ref<string>("all");
const sorting = ref<SortingState>([{ id: "updatedAt", desc: true }]);
const pagination = ref<PaginationState>({ pageIndex: 0, pageSize: PAGE_SIZE });
const rowSelection = ref<RowSelectionState>({});
const columnVisibility = ref<VisibilityState>({});
const manualSort = ref<boolean>(false);
const draggingId = ref<string | null>(null);
const scrollRef = ref<HTMLDivElement | null>(null);
const dialogOpen = ref<boolean>(false);
const newName = ref<string>("");
const newOwner = ref<string>("张三");
const newStatus = ref<ProjectStatus>("active");

/**
 * 状态列筛选
 */
const columnFilters = computed<ColumnFiltersState>(() =>
  statusFilter.value === "all" ? [] : [{ id: "status", value: statusFilter.value }],
);

const columnHelper = createColumnHelper<typeof TABLE_FEATURES, Project>();

/**
 * 表头全选状态
 *
 * @param table - 表格实例
 *
 * @returns 选中 / 半选 / 未选
 */
const selectionState = (table: {
  getIsAllPageRowsSelected: () => boolean;
  getIsSomePageRowsSelected: () => boolean;
}): boolean | "indeterminate" => {
  if (table.getIsAllPageRowsSelected()) return true;
  if (table.getIsSomePageRowsSelected()) return "indeterminate";
  return false;
};

/**
 * 排序方向图标
 *
 * @param direction - 排序方向
 *
 * @returns 图标节点
 */
const sortIcon = (direction: false | "asc" | "desc"): VNode => {
  if (direction === "asc") return h(ArrowUp, { class: "size-3" });
  if (direction === "desc") return h(ArrowDown, { class: "size-3" });
  return h(ArrowUpDown, { class: "size-3 opacity-50" });
};

/**
 * 行选择列
 */
const selectColumn = columnHelper.display({
  id: "select",
  header: ({ table }) => {
    const state = selectionState(table);
    return h(Checkbox, {
      modelValue: state,
      "aria-label": "选择当前页",
      "onUpdate:modelValue": (value: boolean | "indeterminate") => {
        table.toggleAllPageRowsSelected(value === true);
      },
    });
  },
  cell: ({ row }) =>
    h(Checkbox, {
      modelValue: row.getIsSelected(),
      "aria-label": `选择 ${row.original.name}`,
      "onUpdate:modelValue": (value: boolean | "indeterminate") => {
        row.toggleSelected(value === true);
      },
    }),
  enableSorting: false,
  enableHiding: false,
});

/**
 * 排序表头
 *
 * @param label - 表头文案
 * @param column - 列对象
 *
 * @returns 表头节点
 */
const sortHeader = (
  label: string,
  column: { toggleSorting: () => void; getIsSorted: () => false | "asc" | "desc" },
): VNode => {
  const icon = sortIcon(column.getIsSorted());
  return h("button", { type: "button", class: "flex items-center gap-1", onClick: () => column.toggleSorting() }, [
    label,
    icon,
  ]);
};

/**
 * 列定义：排序、筛选、显隐都交给 TanStack Table
 */
const columns = columnHelper.columns([
  selectColumn,
  columnHelper.accessor("name", {
    header: ({ column }) => sortHeader("项目", column),
    enableHiding: false,
    cell: ({ row }) =>
      h(RouterLink, { to: `/demo/projects/${row.original.id}`, class: "hover:underline" }, () => row.original.name),
  }),
  columnHelper.accessor("owner", {
    header: "负责人",
    cell: ({ row }) => h("span", { class: "text-muted-foreground" }, row.original.owner),
  }),
  columnHelper.accessor("status", {
    header: "状态",
    filterFn: "equals",
    cell: ({ row }) =>
      h(Badge, { variant: statusVariant(row.original.status) }, () => STATUS_LABELS[row.original.status]),
  }),
  columnHelper.accessor("priority", {
    header: "优先级",
    cell: ({ row }) => h(Badge, { variant: "outline" }, () => PRIORITY_LABELS[row.original.priority]),
  }),
  columnHelper.accessor("progress", {
    header: "进度",
    cell: ({ row }) =>
      h("div", { class: "flex items-center gap-2" }, [
        h(Progress, { modelValue: row.original.progress, class: "h-1.5 w-24" }),
        h("span", { class: "text-muted-foreground font-mono text-[10px]" }, `${String(row.original.progress)}%`),
      ]),
  }),
  columnHelper.accessor("updatedAt", {
    header: ({ column }) => sortHeader("更新时间", column),
    cell: ({ row }) => h("span", { class: "text-muted-foreground font-mono text-xs" }, row.original.updatedAt),
  }),
  columnHelper.display({
    id: "actions",
    header: "",
    enableSorting: false,
    enableHiding: false,
    cell: ({ row }) =>
      h(
        DropdownMenu,
        {},
        {
          default: () => [
            h(DropdownMenuTrigger, { asChild: true }, () => [
              h(Button, { variant: "ghost", size: "icon-sm", "aria-label": "行操作" }, () => h(MoreHorizontal)),
            ]),
            h(DropdownMenuContent, { align: "end" }, () => [
              h(DropdownMenuItem, { onSelect: () => removeProject(row.original.id) }, () => [
                h(Trash2, { class: "size-4" }),
                "删除",
              ]),
            ]),
          ],
        },
      ),
  }),
]);

/**
 * 受控状态
 */
const tableState = computed(() => ({
  sorting: manualSort.value ? [] : sorting.value,
  pagination: manualSort.value ? { pageIndex: 0, pageSize: Math.max(projects.value.length, 1) } : pagination.value,
  globalFilter: manualSort.value ? "" : search.value,
  columnFilters: manualSort.value ? [] : columnFilters.value,
  rowSelection: rowSelection.value,
  columnVisibility: columnVisibility.value,
}));

const table = useTable({
  features: TABLE_FEATURES,
  data: projects,
  columns,
  getRowId: (row: Project): string => row.id,
  state: tableState,
  enableRowSelection: true,
  onSortingChange: (updater: Updater<SortingState>) => {
    sorting.value = typeof updater === "function" ? updater(sorting.value) : updater;
  },
  onPaginationChange: (updater: Updater<PaginationState>) => {
    pagination.value = typeof updater === "function" ? updater(pagination.value) : updater;
  },
  onRowSelectionChange: (updater: Updater<RowSelectionState>) => {
    rowSelection.value = typeof updater === "function" ? updater(rowSelection.value) : updater;
  },
  onColumnVisibilityChange: (updater: Updater<VisibilityState>) => {
    columnVisibility.value = typeof updater === "function" ? updater(columnVisibility.value) : updater;
  },
  globalFilterFn: (row, _columnId, filterValue) => {
    const keyword = String(filterValue).toLowerCase().trim();
    if (keyword === "") return true;
    return row.original.name.toLowerCase().includes(keyword) || row.original.owner.toLowerCase().includes(keyword);
  },
});

/**
 * 当前行模型
 */
const rows = computed<Array<Row<typeof TABLE_FEATURES, Project>>>(() => table.getRowModel().rows);

/**
 * 过滤后的总数
 */
const filteredCount = computed<number>(() => table.getPrePaginatedRowModel().rows.length);

/**
 * 总页数
 */
const pageCount = computed<number>(() => Math.max(1, table.getPageCount()));

/**
 * 可见列数
 */
const visibleColumnCount = computed<number>(() => table.getVisibleLeafColumns().length);

const virtualizer = useVirtualizer(
  computed(() => ({
    count: rows.value.length,
    getScrollElement: (): HTMLElement | null => scrollRef.value,
    estimateSize: (): number => ROW_HEIGHT,
    overscan: 8,
  })),
);

/**
 * 虚拟行
 */
const virtualRows = computed(() => virtualizer.value.getVirtualItems());

/**
 * 顶部占位高度
 */
const paddingTop = computed<number>(() => virtualRows.value[0]?.start ?? 0);

/**
 * 底部占位高度
 */
const paddingBottom = computed<number>(() => {
  const last = virtualRows.value.at(-1);
  if (last === undefined) return 0;
  return virtualizer.value.getTotalSize() - last.end;
});

/**
 * 状态徽章样式
 *
 * @param status - 项目状态
 *
 * @returns 徽章变体
 */
const statusVariant = (status: ProjectStatus): "default" | "secondary" | "outline" => {
  if (status === "active") return "default";
  if (status === "paused") return "secondary";
  return "outline";
};

/**
 * 删除项目
 *
 * @param id - 项目 id
 */
const removeProject = (id: string): void => {
  projects.value = projects.value.filter((project) => project.id !== id);
  toast.success("项目已删除");
};

/**
 * 拖拽开始
 *
 * @param id - 项目 id
 */
const onDragStart = (id: string): void => {
  draggingId.value = id;
};

/**
 * 手动排序：把拖拽项移动到目标位置
 *
 * @param targetId - 目标项目 id
 */
const onDropRow = (targetId: string): void => {
  const fromId = draggingId.value;
  draggingId.value = null;
  if (fromId === null || fromId === targetId) return;
  const list = [...projects.value];
  const fromIndex = list.findIndex((project) => project.id === fromId);
  const toIndex = list.findIndex((project) => project.id === targetId);
  if (fromIndex === -1 || toIndex === -1) return;
  const [moved] = list.splice(fromIndex, 1);
  list.splice(toIndex, 0, moved);
  projects.value = list;
};

watch([search, statusFilter], () => {
  pagination.value = { ...pagination.value, pageIndex: 0 };
});

/**
 * 提交新建项目
 */
const submitProject = (): void => {
  if (newName.value.trim() === "") {
    toast.error("请填写项目名");
    return;
  }
  addProject({ name: newName.value.trim(), owner: newOwner.value, status: newStatus.value });
  toast.success("项目已创建", { description: newName.value.trim() });
  newName.value = "";
  newStatus.value = "active";
  pagination.value = { ...pagination.value, pageIndex: 0 };
  dialogOpen.value = false;
};

/**
 * 切换手动排序
 */
const toggleManualSort = (): void => {
  manualSort.value = !manualSort.value;
  if (manualSort.value) toast("手动排序已开启，拖动行可调整顺序");
};
</script>

<template>
  <div class="flex min-h-0 w-full flex-1 flex-col gap-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-3xl font-semibold tracking-[-0.03em]">项目</h1>
        <p class="text-muted-foreground mt-1 text-sm leading-relaxed">
          TanStack Table v9：排序、筛选、分页、行选择、列显隐、手动排序与虚拟滚动。
        </p>
      </div>
      <Dialog v-model:open="dialogOpen">
        <DialogTrigger as-child>
          <Button>
            <Plus />
            新建项目
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>新建项目</DialogTitle>
            <DialogDescription>填写基本信息，创建后会出现在列表顶部。</DialogDescription>
          </DialogHeader>
          <div class="grid gap-4 py-2">
            <div class="grid gap-2">
              <Label for="project-name">项目名</Label>
              <Input id="project-name" v-model="newName" placeholder="例如：设计系统重构" />
            </div>
            <div class="grid gap-2">
              <Label for="project-owner">负责人</Label>
              <Input id="project-owner" v-model="newOwner" />
            </div>
            <div class="grid gap-2">
              <Label for="project-status">状态</Label>
              <Select v-model="newStatus">
                <SelectTrigger id="project-status" class="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="option in STATUS_OPTIONS" :key="option.value" :value="option.value">
                    {{ option.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" @click="dialogOpen = false">取消</Button>
            <Button @click="submitProject">创建</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <div class="relative w-64">
        <Search class="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
        <Input v-model="search" class="pl-8" placeholder="搜索项目或负责人" :disabled="manualSort" />
      </div>
      <Select v-model="statusFilter" :disabled="manualSort">
        <SelectTrigger class="w-36">
          <SelectValue placeholder="全部状态" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">全部状态</SelectItem>
          <SelectItem v-for="option in STATUS_OPTIONS" :key="option.value" :value="option.value">
            {{ option.label }}
          </SelectItem>
        </SelectContent>
      </Select>
      <Button :variant="manualSort ? 'default' : 'outline'" size="sm" @click="toggleManualSort">
        <GripVertical />
        {{ manualSort ? "完成排序" : "手动排序" }}
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <Button variant="outline" size="sm">
            <Columns3 />
            列
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="w-40">
          <DropdownMenuLabel>显示的列</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            v-for="column in table.getAllLeafColumns().filter((item) => item.getCanHide())"
            :key="column.id"
            @select="column.toggleVisibility()"
          >
            <Checkbox :model-value="column.getIsVisible()" class="pointer-events-none" />
            {{ COLUMN_LABELS[column.id] ?? column.id }}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <span class="text-muted-foreground ml-auto font-mono text-[11px]">{{ filteredCount }} 个项目</span>
    </div>

    <div ref="scrollRef" class="min-h-[320px] flex-1 overflow-auto rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id">
            <TableHead v-for="header in headerGroup.headers" :key="header.id">
              <FlexRender :header="header" />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-if="paddingTop > 0">
            <TableCell :colspan="visibleColumnCount" :style="{ height: `${String(paddingTop)}px`, padding: 0 }" />
          </TableRow>
          <TableRow
            v-for="virtualRow in virtualRows"
            :key="rows[virtualRow.index].id"
            :draggable="manualSort"
            :class="[
              'h-14',
              draggingId === rows[virtualRow.index].original.id ? 'opacity-40' : '',
              manualSort ? 'cursor-grab' : '',
            ]"
            @dragstart="onDragStart(rows[virtualRow.index].original.id)"
            @dragover.prevent
            @drop.prevent="onDropRow(rows[virtualRow.index].original.id)"
          >
            <TableCell v-for="cell in rows[virtualRow.index].getVisibleCells()" :key="cell.id">
              <div class="flex items-center gap-2">
                <GripVertical
                  v-if="manualSort && cell.column.id === 'select'"
                  class="text-muted-foreground size-3.5 shrink-0"
                />
                <FlexRender :cell="cell" />
              </div>
            </TableCell>
          </TableRow>
          <TableRow v-if="paddingBottom > 0">
            <TableCell :colspan="visibleColumnCount" :style="{ height: `${String(paddingBottom)}px`, padding: 0 }" />
          </TableRow>
          <TableRow v-if="rows.length === 0">
            <TableCell :colspan="visibleColumnCount" class="text-muted-foreground h-24 text-center">
              没有匹配的项目
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <div v-if="!manualSort" class="flex items-center justify-between">
      <p class="text-muted-foreground font-mono text-[11px]">
        第 {{ pagination.pageIndex + 1 }} / {{ pageCount }} 页 · 每页 {{ pagination.pageSize }} 条
      </p>
      <div class="flex gap-2">
        <Button variant="outline" size="sm" :disabled="!table.getCanPreviousPage()" @click="table.previousPage()">
          上一页
        </Button>
        <Button variant="outline" size="sm" :disabled="!table.getCanNextPage()" @click="table.nextPage()">
          下一页
        </Button>
      </div>
    </div>
  </div>
</template>
