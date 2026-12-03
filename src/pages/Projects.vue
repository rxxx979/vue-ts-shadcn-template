<script setup lang="ts">
import type { ColumnFiltersState, PaginationState, SortingState, Updater } from "@tanstack/vue-table";

import { ArrowDown, ArrowUp, ArrowUpDown, Plus, Search } from "@lucide/vue";
import {
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_equals,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_basic,
  tableFeatures,
  useTable,
} from "@tanstack/vue-table";
import { computed, ref, watch } from "vue";
import { RouterLink } from "vue-router";
import { toast } from "vue-sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: { equals: filterFn_equals },
  sortFns: { basic: sortFn_basic },
});

/**
 * 每页条数
 */
const PAGE_SIZE = 8;

const search = ref<string>("");
const statusFilter = ref<string>("all");
const sorting = ref<SortingState>([{ id: "updatedAt", desc: true }]);
const pagination = ref<PaginationState>({ pageIndex: 0, pageSize: PAGE_SIZE });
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
 * 列定义：排序与筛选都交给 TanStack Table
 */
const columns = columnHelper.columns([
  columnHelper.accessor("name", { header: "项目" }),
  columnHelper.accessor("owner", { header: "负责人", enableSorting: false }),
  columnHelper.accessor("status", { header: "状态", enableSorting: false, filterFn: "equals" }),
  columnHelper.accessor("priority", { header: "优先级", enableSorting: false }),
  columnHelper.accessor("progress", { header: "进度", enableSorting: false }),
  columnHelper.accessor("updatedAt", { header: "更新时间" }),
]);

/**
 * 受控状态：折成单个 computed，便于 Vue 适配器解包
 */
const tableState = computed(() => ({
  sorting: sorting.value,
  pagination: pagination.value,
  globalFilter: search.value,
  columnFilters: columnFilters.value,
}));

const table = useTable({
  features: TABLE_FEATURES,
  data: projects,
  columns,
  getRowId: (row: Project): string => row.id,
  state: tableState,
  onSortingChange: (updater: Updater<SortingState>) => {
    sorting.value = typeof updater === "function" ? updater(sorting.value) : updater;
  },
  onPaginationChange: (updater: Updater<PaginationState>) => {
    pagination.value = typeof updater === "function" ? updater(pagination.value) : updater;
  },
  globalFilterFn: (row, _columnId, filterValue) => {
    const keyword = String(filterValue).toLowerCase().trim();
    if (keyword === "") return true;
    return row.original.name.toLowerCase().includes(keyword) || row.original.owner.toLowerCase().includes(keyword);
  },
});

/**
 * 过滤后的总数（分页前）
 */
const filteredCount = computed<number>(() => table.getPrePaginatedRowModel().rows.length);

/**
 * 总页数
 */
const pageCount = computed<number>(() => Math.max(1, table.getPageCount()));

/**
 * 切换列排序
 *
 * @param id - 列 id
 */
const sortBy = (id: string): void => {
  table.getColumn(id)?.toggleSorting();
};

/**
 * 取列排序方向
 *
 * @param id - 列 id
 *
 * @returns Asc / desc / false
 */
const sortState = (id: string): "asc" | "desc" | false => table.getColumn(id)?.getIsSorted() ?? false;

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
 * 归档项目整体降透明度
 *
 * @param project - 项目
 *
 * @returns 行类名
 */
const rowClass = (project: Project): string => (project.status === "archived" ? "opacity-60" : "transform-none");
</script>

<template>
  <div class="flex w-full flex-1 flex-col gap-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-3xl font-semibold tracking-[-0.03em]">项目</h1>
        <p class="text-muted-foreground mt-1 text-sm leading-relaxed">
          使用 TanStack Table v9 管理排序、筛选与分页，列模型与 React 版本保持一致。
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
        <Input v-model="search" class="pl-8" placeholder="搜索项目或负责人" />
      </div>
      <Select v-model="statusFilter">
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
      <span class="text-muted-foreground ml-auto font-mono text-[11px]">{{ filteredCount }} 个项目</span>
    </div>

    <div class="overflow-hidden rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <button type="button" class="flex items-center gap-1" @click="sortBy('name')">
                项目
                <ArrowUp v-if="sortState('name') === 'asc'" class="size-3" />
                <ArrowDown v-else-if="sortState('name') === 'desc'" class="size-3" />
                <ArrowUpDown v-else class="size-3 opacity-50" />
              </button>
            </TableHead>
            <TableHead>负责人</TableHead>
            <TableHead>状态</TableHead>
            <TableHead>优先级</TableHead>
            <TableHead class="w-40">进度</TableHead>
            <TableHead>
              <button type="button" class="flex items-center gap-1" @click="sortBy('updatedAt')">
                更新时间
                <ArrowUp v-if="sortState('updatedAt') === 'asc'" class="size-3" />
                <ArrowDown v-else-if="sortState('updatedAt') === 'desc'" class="size-3" />
                <ArrowUpDown v-else class="size-3 opacity-50" />
              </button>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="row in table.getRowModel().rows" :key="row.id" :class="rowClass(row.original)">
            <TableCell class="font-medium">
              <RouterLink :to="`/demo/projects/${row.original.id}`" class="hover:underline">
                {{ row.original.name }}
              </RouterLink>
            </TableCell>
            <TableCell class="text-muted-foreground">{{ row.original.owner }}</TableCell>
            <TableCell>
              <Badge :variant="statusVariant(row.original.status)">{{ STATUS_LABELS[row.original.status] }}</Badge>
            </TableCell>
            <TableCell>
              <Badge variant="outline">{{ PRIORITY_LABELS[row.original.priority] }}</Badge>
            </TableCell>
            <TableCell>
              <div class="flex items-center gap-2">
                <Progress :model-value="row.original.progress" class="h-1.5 w-24" />
                <span class="text-muted-foreground font-mono text-[10px]">{{ row.original.progress }}%</span>
              </div>
            </TableCell>
            <TableCell class="text-muted-foreground font-mono text-xs">{{ row.original.updatedAt }}</TableCell>
          </TableRow>
          <TableRow v-if="table.getRowModel().rows.length === 0">
            <TableCell colspan="6" class="text-muted-foreground h-24 text-center">没有匹配的项目</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <div class="flex items-center justify-between">
      <p class="text-muted-foreground font-mono text-[11px]">第 {{ pagination.pageIndex + 1 }} / {{ pageCount }} 页</p>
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
