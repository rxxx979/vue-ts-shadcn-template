<script setup lang="ts">
import { ArrowLeft, CalendarDays, Users } from "@lucide/vue";
import { computed } from "vue";
import { RouterLink, useRoute } from "vue-router";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { PRIORITY_LABELS, STATUS_LABELS, findProject } from "@/pages/showcase/projects-data";

const route = useRoute();

/**
 * 当前项目 id
 */
const projectId = computed<string>(() => String(route.params.id ?? ""));

/**
 * 当前项目
 */
const project = computed(() => findProject(projectId.value));

/**
 * 活动记录（演示用，按项目 id 生成）
 */
const activities = computed<ReadonlyArray<{ readonly time: string; readonly text: string }>>(() => [
  { time: "12-03 10:20", text: "更新了需求文档" },
  { time: "12-02 18:05", text: "完成接口联调" },
  { time: "12-01 09:40", text: "创建项目并分配成员" },
]);
</script>

<template>
  <div class="flex w-full flex-1 flex-col gap-5">
    <div class="flex items-center gap-3">
      <Button variant="ghost" size="sm" as-child>
        <RouterLink to="/demo/projects">
          <ArrowLeft />
          返回列表
        </RouterLink>
      </Button>
    </div>

    <template v-if="project">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div class="flex items-center gap-2">
            <h1 class="text-3xl font-semibold tracking-[-0.03em]">{{ project.name }}</h1>
            <Badge>{{ STATUS_LABELS[project.status] }}</Badge>
            <Badge variant="outline">优先级 {{ PRIORITY_LABELS[project.priority] }}</Badge>
          </div>
          <p class="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed">{{ project.description }}</p>
        </div>
        <span class="text-muted-foreground font-mono text-[11px]">{{ project.id }}</span>
      </div>

      <div class="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>整体进度</CardDescription>
            <CardTitle class="text-2xl">{{ project.progress }}%</CardTitle>
          </CardHeader>
          <CardContent>
            <Progress :model-value="project.progress" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>负责人</CardDescription>
            <CardTitle class="text-xl">{{ project.owner }}</CardTitle>
          </CardHeader>
          <CardContent class="text-muted-foreground flex items-center gap-2 text-sm">
            <Users class="size-4" />
            {{ project.members }} 名成员
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>最近更新</CardDescription>
            <CardTitle class="font-mono text-xl">{{ project.updatedAt }}</CardTitle>
          </CardHeader>
          <CardContent class="text-muted-foreground flex items-center gap-2 text-sm">
            <CalendarDays class="size-4" />
            每周五同步进度
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>活动记录</CardTitle>
          <CardDescription>演示数据，展示详情页的常规信息结构。</CardDescription>
        </CardHeader>
        <CardContent class="space-y-3">
          <template v-for="(activity, index) in activities" :key="activity.time">
            <div class="flex items-center gap-3 text-sm">
              <span class="text-muted-foreground w-24 shrink-0 font-mono text-[11px]">{{ activity.time }}</span>
              <span>{{ activity.text }}</span>
            </div>
            <Separator v-if="index < activities.length - 1" />
          </template>
        </CardContent>
      </Card>
    </template>

    <div v-else class="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-dashed">
      <p class="text-muted-foreground text-sm">没有找到该项目（{{ projectId }}）</p>
      <Button variant="outline" size="sm" as-child>
        <RouterLink to="/demo/projects">返回项目列表</RouterLink>
      </Button>
    </div>
  </div>
</template>
