<script setup lang="ts">
import {
  Bookmark,
  Bot,
  Brain,
  ChevronRight,
  CircleCheck,
  CircleX,
  Clock,
  File,
  FileCode,
  Folder,
  FolderTree,
  ListChecks,
  Play,
  Quote,
  Search,
  Timer,
} from "@lucide/vue";

import DemoCard from "@/components/showcase/DemoCard.vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CodeBlock, CodeBlockContent } from "@/components/ui/code-block";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";

/**
 * 基准测试输出
 */
const TEST_OUTPUT = `✓ src/pages/Projects.vue (12 tests)
✓ src/lib/sse.ts (4 tests)
✗ src/lib/color.ts (1 test)
  · expected #6b7280, received #71717a`;

/**
 * 终端输出
 */
const TERMINAL_OUTPUT = `$ pnpm typecheck
> vue-tsc -b --noEmit
✓ 542 modules checked in 4.2s`;

/**
 * 错误堆栈
 */
const STACK_TRACE = `TypeError: Cannot read properties of undefined
  at oklchToHex (src/lib/color.ts:42:18)
  at resolveChartColor (src/lib/color.ts:78:10)
  at palette (src/pages/Charts.vue:164:21)`;

/**
 * 上下文文件
 */
const CONTEXT_FILES: ReadonlyArray<{ readonly name: string; readonly tokens: string }> = [
  { name: "src/pages/Projects.vue", tokens: "1.2k" },
  { name: "src/pages/showcase/projects-data.ts", tokens: "0.8k" },
  { name: "src/router/routes.ts", tokens: "0.4k" },
];

/**
 * 文件树
 */
const FILE_TREE: ReadonlyArray<{
  readonly name: string;
  readonly kind: "folder" | "file";
  readonly depth: number;
}> = [
  { name: "src", kind: "folder", depth: 0 },
  { name: "pages", kind: "folder", depth: 1 },
  { name: "Ai.vue", kind: "file", depth: 2 },
  { name: "AiElements.vue", kind: "file", depth: 2 },
  { name: "components", kind: "folder", depth: 1 },
  { name: "trace", kind: "folder", depth: 2 },
];

/**
 * 引用来源
 */
const CITATIONS: ReadonlyArray<{ readonly index: number; readonly label: string; readonly url: string }> = [
  { index: 1, label: "shadcn-vue Trace 文档", url: "https://www.shadcn-vue.com/docs/components/trace" },
  { index: 2, label: "AI Elements 指南", url: "https://www.shadcn-vue.com/docs/ai-elements" },
];
</script>

<template>
  <div class="flex w-full flex-1 flex-col gap-6">
    <div>
      <h1 class="text-3xl font-semibold tracking-[-0.03em]">AI 组件</h1>
      <p class="text-muted-foreground mt-1 text-sm leading-relaxed">
        shadcn-vue AI Elements 的 pattern 组合：Chain of Thought、Reasoning、Queue、Subagent、Checkpoint、Terminal、Test
        Results、Context、File Tree、Inline Citation、Stack Trace。
      </p>
    </div>

    <section class="grid gap-4 lg:grid-cols-2">
      <DemoCard class="self-start" title="Chain of Thought" description="把「研究了几步」折叠成一行，展开是每一步">
        <Trace class="w-full">
          <TraceCollapsible default-open :unmount-on-hide="false">
            <TraceCollapsibleTrigger>
              <TraceLine status="running">
                <TraceIcon>
                  <Brain />
                </TraceIcon>
                <TraceTitle>研究了 3 个步骤</TraceTitle>
                <TraceDescription>12s</TraceDescription>
              </TraceLine>
            </TraceCollapsibleTrigger>
            <TraceCollapsibleContent>
              <Trace>
                <TraceLine>
                  <TraceIcon><Search /></TraceIcon>
                  <TraceTitle>搜索了 TanStack Table 文档</TraceTitle>
                </TraceLine>
                <TraceLine>
                  <TraceIcon><FileCode /></TraceIcon>
                  <TraceTitle>阅读了 Projects.vue</TraceTitle>
                </TraceLine>
                <TraceLine>
                  <TraceIcon><CircleCheck /></TraceIcon>
                  <TraceTitle>总结了虚拟滚动方案</TraceTitle>
                </TraceLine>
              </Trace>
            </TraceCollapsibleContent>
          </TraceCollapsible>
        </Trace>
      </DemoCard>

      <DemoCard class="self-start" title="Reasoning" description="展示模型的推理摘要与耗时">
        <Trace class="w-full">
          <TraceCollapsible default-open :unmount-on-hide="false">
            <TraceCollapsibleTrigger>
              <TraceLine>
                <TraceIcon><Timer /></TraceIcon>
                <TraceTitle>思考了 4 秒</TraceTitle>
              </TraceLine>
            </TraceCollapsibleTrigger>
            <TraceCollapsibleContent>
              <p class="text-muted-foreground text-sm leading-relaxed">
                表格已经有 TanStack Table 的分页与排序，虚拟滚动需要固定行高并把 scroll 容器交给
                `useVirtualizer`；同时要处理空状态与加载占位。
              </p>
            </TraceCollapsibleContent>
          </TraceCollapsible>
        </Trace>
      </DemoCard>

      <DemoCard class="self-start" title="Queue" description="等待执行的步骤按顺序排队">
        <div class="w-full space-y-2">
          <div class="flex items-center gap-2">
            <Badge variant="secondary" class="gap-1 text-[10px]">
              <Clock class="size-3" />
              2 个等待中
            </Badge>
          </div>
          <Trace>
            <TraceLine status="pending">
              <TraceIcon><Clock /></TraceIcon>
              <TraceTitle>生成迁移脚本</TraceTitle>
            </TraceLine>
            <TraceLine status="pending">
              <TraceIcon><Clock /></TraceIcon>
              <TraceTitle>运行类型检查</TraceTitle>
            </TraceLine>
          </Trace>
        </div>
      </DemoCard>

      <DemoCard class="self-start" title="Subagent" description="主代理把子任务交给子代理执行">
        <Trace class="w-full">
          <TraceCollapsible default-open :unmount-on-hide="false">
            <TraceCollapsibleTrigger>
              <TraceLine>
                <TraceIcon><Bot /></TraceIcon>
                <TraceTitle>委派给子代理：表格重构</TraceTitle>
              </TraceLine>
            </TraceCollapsibleTrigger>
            <TraceCollapsibleContent>
              <Trace>
                <TraceLine>
                  <TraceIcon><CircleCheck /></TraceIcon>
                  <TraceTitle>分析表格依赖</TraceTitle>
                </TraceLine>
                <TraceLine status="running">
                  <TraceIcon><ListChecks /></TraceIcon>
                  <TraceTitle>迁移虚拟滚动配置</TraceTitle>
                </TraceLine>
              </Trace>
            </TraceCollapsibleContent>
          </TraceCollapsible>
        </Trace>
      </DemoCard>

      <DemoCard class="self-start" title="Checkpoint" description="关键节点可保存并恢复">
        <Trace class="w-full">
          <TraceLine>
            <TraceIcon><Bookmark /></TraceIcon>
            <TraceTitle>已保存检查点：表格虚拟滚动</TraceTitle>
            <Button variant="outline" size="sm" class="ml-auto">
              <Play />
              恢复
            </Button>
          </TraceLine>
        </Trace>
      </DemoCard>

      <DemoCard class="self-start" title="Terminal" description="命令执行过程与输出">
        <Trace class="w-full">
          <TraceCollapsible :unmount-on-hide="false">
            <TraceCollapsibleTrigger>
              <TraceLine>
                <TraceIcon><ChevronRight /></TraceIcon>
                <TraceTitle>pnpm typecheck</TraceTitle>
              </TraceLine>
            </TraceCollapsibleTrigger>
            <TraceCollapsibleContent>
              <CodeBlock size="sm">
                <CodeBlockContent wrap>{{ TERMINAL_OUTPUT }}</CodeBlockContent>
              </CodeBlock>
            </TraceCollapsibleContent>
          </TraceCollapsible>
        </Trace>
      </DemoCard>

      <DemoCard class="self-start" title="Test Results" description="测试通过 / 失败结果">
        <div class="w-full space-y-2">
          <Trace>
            <TraceLine>
              <TraceIcon><CircleCheck /></TraceIcon>
              <TraceTitle>通过 16 个测试</TraceTitle>
            </TraceLine>
            <TraceLine status="error">
              <TraceIcon><CircleX /></TraceIcon>
              <TraceTitle>失败 1 个测试</TraceTitle>
            </TraceLine>
          </Trace>
          <CodeBlock size="sm">
            <CodeBlockContent wrap class="max-h-40">{{ TEST_OUTPUT }}</CodeBlockContent>
          </CodeBlock>
        </div>
      </DemoCard>

      <DemoCard class="self-start" title="Context" description="本轮对话引用的文件与 token 用量">
        <Trace class="w-full">
          <TraceCollapsible :unmount-on-hide="false">
            <TraceCollapsibleTrigger>
              <TraceLine>
                <TraceIcon><FolderTree /></TraceIcon>
                <TraceTitle>上下文 · 3 个文件</TraceTitle>
                <TraceDescription>2.4k tokens</TraceDescription>
              </TraceLine>
            </TraceCollapsibleTrigger>
            <TraceCollapsibleContent>
              <Trace>
                <TraceLine v-for="file in CONTEXT_FILES" :key="file.name">
                  <TraceIcon><FileCode /></TraceIcon>
                  <TraceTitle>{{ file.name }}</TraceTitle>
                  <TraceDescription>{{ file.tokens }}</TraceDescription>
                </TraceLine>
              </Trace>
            </TraceCollapsibleContent>
          </TraceCollapsible>
        </Trace>
      </DemoCard>

      <DemoCard class="self-start" title="File Tree" description="目录结构展示">
        <ul class="w-full font-mono text-xs">
          <li
            v-for="entry in FILE_TREE"
            :key="entry.name"
            class="text-muted-foreground flex items-center gap-1.5 py-0.5"
            :style="{ paddingLeft: `${String(entry.depth * 14)}px` }"
          >
            <Folder v-if="entry.kind === 'folder'" class="size-3.5" />
            <File v-else class="size-3.5" />
            {{ entry.name }}
          </li>
        </ul>
      </DemoCard>

      <DemoCard class="self-start" title="Inline Citation" description="正文中的引用角标">
        <p class="text-sm leading-relaxed">
          Trace 是 AI Elements 的基础组件，所有 pattern 都由它组合而来
          <a
            v-for="citation in CITATIONS"
            :key="citation.url"
            :href="citation.url"
            target="_blank"
            rel="noreferrer"
            class="bg-muted ml-0.5 inline-flex size-4 items-center justify-center rounded-full align-super text-[10px] no-underline"
            :aria-label="citation.label"
          >
            {{ citation.index }}
          </a>
          ，因此可以保持统一的交互与视觉。
        </p>
        <div class="mt-2 flex items-center gap-2 text-xs">
          <Quote class="text-muted-foreground size-3.5" />
          <span class="text-muted-foreground">引用自官方文档</span>
        </div>
      </DemoCard>

      <DemoCard class="self-start" title="Stack Trace" description="错误堆栈展示">
        <CodeBlock size="sm" class="w-full">
          <CodeBlockContent wrap class="text-destructive max-h-40">{{ STACK_TRACE }}</CodeBlockContent>
        </CodeBlock>
      </DemoCard>
    </section>
  </div>
</template>
