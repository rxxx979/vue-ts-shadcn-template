<script setup lang="ts">
import { ArrowDown, ArrowUp, ArrowUpDown, Plus, Search } from "@lucide/vue";
import { computed, ref } from "vue";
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
 * 可排序列
 */
type SortKey = "name" | "updatedAt";

/**
 * 每页条数
 */
const PAGE_SIZE = 8;

const search = ref<string>("");
const statusFilter = ref<string>("all");
const sortKey = ref<SortKey>("updatedAt");
const sortDesc = ref<boolean>(true);
const page = ref<number>(0);
const dialogOpen = ref<boolean>(false);
const newName = ref<string>("");
const newOwner = ref<string>("张三");
const newStatus = ref<ProjectStatus>("active");

/**
 * 过滤后的项目列表
 */
const filtered = computed<Project[]>(() => {
  const keyword = search.value.trim().toLowerCase();
  return projects.value.filter((project) => {
    const matchStatus = statusFilter.value === "all" || project.status === statusFilter.value;
    const matchKeyword =
      keyword === "" || project.name.toLowerCase().includes(keyword) || project.owner.toLowerCase().includes(keyword);
    return matchStatus && matchKeyword;
  });
});

/**
 * 排序后的项目列表
 */
const sorted = computed<Project[]>(() => {
  const items = [...filtered.value];
  items.sort((left, right) => {
    const compare =
      sortKey.value === "name" ? left.name.localeCompare(right.name) : left.updatedAt.localeCompare(right.updatedAt);
    return sortDesc.value ? -compare : compare;
  });
  return items;
});

/**
 * 总页数
 */
const pageCount = computed<number>(() => Math.max(1, Math.ceil(sorted.value.length / PAGE_SIZE)));

/**
 * 当前页数据
 */
const paged = computed<Project[]>(() => {
  const start = page.value * PAGE_SIZE;
  return sorted.value.slice(start, start + PAGE_SIZE);
});

/**
 * 切换排序：同一列翻转方向，换列则升序
 *
 * @param key - 排序列
 */
const toggleSort = (key: SortKey): void => {
  if (sortKey.value === key) {
    sortDesc.value = !sortDesc.value;
    return;
  }
  sortKey.value = key;
  sortDesc.value = false;
};

/**
 * 取列排序方向
 *
 * @param key - 排序列
 *
 * @returns Asc / desc / false
 */
const sortState = (key: SortKey): "asc" | "desc" | false => {
  if (sortKey.value !== key) return false;
  return sortDesc.value ? "desc" : "asc";
};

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
  page.value = 0;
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
          支持关键词搜索、状态筛选、按列排序与分页，数据来自会话内演示数据。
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
      <span class="text-muted-foreground ml-auto font-mono text-[11px]">{{ filtered.length }} 个项目</span>
    </div>

    <div class="overflow-hidden rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <button type="button" class="flex items-center gap-1" @click="toggleSort('name')">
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
              <button type="button" class="flex items-center gap-1" @click="toggleSort('updatedAt')">
                更新时间
                <ArrowUp v-if="sortState('updatedAt') === 'asc'" class="size-3" />
                <ArrowDown v-else-if="sortState('updatedAt') === 'desc'" class="size-3" />
                <ArrowUpDown v-else class="size-3 opacity-50" />
              </button>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="project in paged" :key="project.id" :class="rowClass(project)">
            <TableCell class="font-medium">
              <RouterLink :to="`/demo/projects/${project.id}`" class="hover:underline">{{ project.name }}</RouterLink>
            </TableCell>
            <TableCell class="text-muted-foreground">{{ project.owner }}</TableCell>
            <TableCell>
              <Badge :variant="statusVariant(project.status)">{{ STATUS_LABELS[project.status] }}</Badge>
            </TableCell>
            <TableCell>
              <Badge variant="outline">{{ PRIORITY_LABELS[project.priority] }}</Badge>
            </TableCell>
            <TableCell>
              <div class="flex items-center gap-2">
                <Progress :model-value="project.progress" class="h-1.5 w-24" />
                <span class="text-muted-foreground font-mono text-[10px]">{{ project.progress }}%</span>
              </div>
            </TableCell>
            <TableCell class="text-muted-foreground font-mono text-xs">{{ project.updatedAt }}</TableCell>
          </TableRow>
          <TableRow v-if="paged.length === 0">
            <TableCell colspan="6" class="text-muted-foreground h-24 text-center">没有匹配的项目</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <div class="flex items-center justify-between">
      <p class="text-muted-foreground font-mono text-[11px]">第 {{ page + 1 }} / {{ pageCount }} 页</p>
      <div class="flex gap-2">
        <Button variant="outline" size="sm" :disabled="page === 0" @click="page -= 1">上一页</Button>
        <Button variant="outline" size="sm" :disabled="page >= pageCount - 1" @click="page += 1">下一页</Button>
      </div>
    </div>
  </div>
</template>
