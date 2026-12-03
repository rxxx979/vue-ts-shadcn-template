<script setup lang="ts">
import type { Component } from "vue";

import {
  ArrowUp,
  ArrowUpRight,
  Bookmark,
  Bot,
  Brain,
  Check,
  Circle,
  CircleCheck,
  CircleDot,
  CircleX,
  Clock,
  File,
  FileCode,
  FileText,
  Folder,
  FolderTree,
  Globe,
  ListChecks,
  Pencil,
  Play,
  Route,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
  Timer,
  X,
} from "@lucide/vue";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { toast } from "vue-sonner";

import { Badge } from "@/components/ui/badge";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import { CodeBlock, CodeBlockContent } from "@/components/ui/code-block";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Message, MessageContent, MessageHeader } from "@/components/ui/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
 * 任务步骤状态
 */
type StepStatus = "pending" | "running" | "done";

/**
 * 任务步骤
 */
interface AgentStep {
  /**
   * 唯一标识
   */
  readonly id: string;
  /**
   * 步骤描述
   */
  readonly label: string;
  /**
   * 图标类型
   */
  readonly kind: "search" | "read" | "edit";
  /**
   * 状态
   */
  status: StepStatus;
}

/**
 * 对话消息
 */
interface ChatMessage {
  /**
   * 唯一标识
   */
  readonly id: string;
  /**
   * 角色
   */
  readonly role: "user" | "assistant";
  /**
   * 文本内容
   */
  text: string;
  /**
   * 任务步骤
   */
  steps: AgentStep[];
  /**
   * 是否正在流式输出
   */
  streaming: boolean;
}

/**
 * 可选模型
 */
const MODELS: ReadonlyArray<{ readonly value: string; readonly label: string }> = [
  { value: "deepseek-v3", label: "DeepSeek V3" },
  { value: "gpt-5", label: "GPT-5" },
  { value: "claude-sonnet", label: "Claude Sonnet" },
];

/**
 * 示例问答
 */
const SUGGESTIONS: readonly string[] = [
  "把项目表格改成虚拟滚动",
  "解释一下 Trace 组件的作用",
  "为设置页补一个保存提示",
];

/**
 * 引用来源
 */
const SOURCES: ReadonlyArray<{ readonly title: string; readonly url: string }> = [
  { title: "TanStack Table v9 文档", url: "https://tanstack.com/table/latest" },
  { title: "Unovis Virtual 文档", url: "https://unovis.dev/docs" },
];

/**
 * 工具输出示例
 */
const BUILD_OUTPUT = `$ pnpm build
> vue-tsc -b && vite build
✓ 542 modules transformed
✓ built in 720ms`;

/**
 * 测试结果
 */
const TEST_OUTPUT = `✓ src/pages/Projects.vue (12 tests)
✓ src/lib/sse.ts (4 tests)
✗ src/lib/color.ts (1 test)
  · expected #6b7280, received #71717a`;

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
  { name: "Projects.vue", kind: "file", depth: 2 },
  { name: "components", kind: "folder", depth: 1 },
  { name: "trace", kind: "folder", depth: 2 },
];

/**
 * 引用来源
 */
const CITATIONS: ReadonlyArray<{ readonly index: number; readonly label: string; readonly url: string }> = [
  { index: 1, label: "TanStack Table 文档", url: "https://tanstack.com/table/latest" },
  { index: 2, label: "Unovis 文档", url: "https://unovis.dev/docs" },
];

const model = ref<string>("deepseek-v3");
const draft = ref<string>("");
const busy = ref<boolean>(false);
const confirmation = ref<"pending" | "approved" | "denied">("pending");

let streamTimer: ReturnType<typeof setInterval> | null = null;

/**
 * 初始对话
 *
 * @returns 初始消息列表
 */
const initialMessages = (): ChatMessage[] => [
  {
    id: "m-1",
    role: "user",
    text: "帮我看一下项目列表页，确认表格是否已经支持虚拟滚动。",
    steps: [],
    streaming: false,
  },
  {
    id: "m-2",
    role: "assistant",
    text: "项目列表页已经接入 TanStack Table v9 与 @tanstack/vue-virtual，表格区域高度撑满内容区，滚动时只渲染可视行。",
    steps: [
      { id: "s-1", label: "搜索 Projects.vue", kind: "search", status: "done" },
      { id: "s-2", label: "读取表格配置", kind: "read", status: "done" },
      { id: "s-3", label: "确认虚拟滚动接入", kind: "edit", status: "done" },
    ],
    streaming: false,
  },
];

const messages = ref<ChatMessage[]>(initialMessages());

/**
 * 演示阶段（0–15）
 */
const stage = ref<number>(16);

/**
 * 演示最后阶段
 */
const DEMO_END = 15;

/**
 * 演示计时器
 */
let demoTimer: ReturnType<typeof setInterval> | null = null;

/**
 * 计划步骤
 */
const PLAN_STEPS: readonly string[] = ["读取表格配置", "启用虚拟滚动", "补加载骨架屏", "运行类型检查"];

/**
 * 当前阶段是否已到达
 *
 * @param value - 阶段序号
 *
 * @returns 是否可见
 */
const show = (value: number): boolean => stage.value >= value;

/**
 * 计划步骤状态
 *
 * @param index - 步骤序号
 *
 * @returns 状态
 */
const planStatus = (index: number): "running" | "pending" | undefined => {
  const done = Math.min(PLAN_STEPS.length, Math.max(0, stage.value - 3));
  if (index < done) return undefined;
  if (index === done) return "running";
  return "pending";
};

/**
 * 计划完成数
 */
const planDone = computed<number>(() => Math.min(PLAN_STEPS.length, Math.max(0, stage.value - 3)));

/**
 * 播放演示
 */
const startDemo = (): void => {
  if (demoTimer !== null) clearInterval(demoTimer);
  stage.value = 0;
  confirmation.value = "pending";
  messages.value = initialMessages();

  demoTimer = setInterval(() => {
    if (stage.value >= DEMO_END) {
      if (demoTimer !== null) clearInterval(demoTimer);
      demoTimer = null;
      return;
    }
    stage.value += 1;
  }, 800);
};

/**
 * 最近一条助手消息是否显示步骤
 */
const hasSteps = computed<boolean>(() => messages.value.some((message) => message.steps.length > 0));

/**
 * 追加一条用户消息
 *
 * @param text - 消息内容
 */
const appendUser = (text: string): void => {
  messages.value = [
    ...messages.value,
    { id: `u-${String(Date.now())}`, role: "user", text, steps: [], streaming: false },
  ];
};

/**
 * 创建一个流式助手消息
 *
 * @param id - 消息 id
 *
 * @returns 新消息
 */
const createAssistant = (id: string): ChatMessage => ({
  id,
  role: "assistant",
  text: "",
  steps: [
    { id: `${id}-1`, label: "分析需求", kind: "search", status: "running" },
    { id: `${id}-2`, label: "读取相关文件", kind: "read", status: "pending" },
    { id: `${id}-3`, label: "生成改动建议", kind: "edit", status: "pending" },
  ],
  streaming: true,
});

/**
 * 按索引更新步骤状态
 *
 * @param messageId - 消息 id
 * @param nextIndex - 进入 running 的步骤序号
 */
const advanceSteps = (messageId: string, nextIndex: number): void => {
  const message = messages.value.find((item) => item.id === messageId);
  if (message === undefined) return;
  for (const [index, step] of message.steps.entries()) {
    if (index < nextIndex) step.status = "done";
    else if (index === nextIndex) step.status = "running";
    else step.status = "pending";
  }
};

/**
 * 发送消息并模拟流式回复
 */
const send = (): void => {
  const value = draft.value.trim();
  if (value === "" || busy.value) return;

  if (demoTimer !== null) {
    clearInterval(demoTimer);
    demoTimer = null;
  }
  stage.value = DEMO_END;

  appendUser(value);
  draft.value = "";

  const id = `a-${String(Date.now())}`;
  const assistant = createAssistant(id);
  messages.value = [...messages.value, assistant];
  busy.value = true;

  const answer =
    "我会先定位相关组件，再确认数据规模与渲染方式，最后给出最小改动方案：保持现有 TanStack Table 配置，只在表格容器上启用虚拟滚动，并补充加载骨架屏。需要我直接创建这个改动吗？";
  const chunks = answer.match(/.{1,4}/g) ?? [];
  let index = 0;

  streamTimer = setInterval(() => {
    const target = messages.value.find((item) => item.id === id);
    if (target === undefined) {
      if (streamTimer !== null) clearInterval(streamTimer);
      return;
    }

    if (index % 6 === 0) advanceSteps(id, Math.min(2, Math.floor(index / 6)));
    target.text += chunks[index] ?? "";
    index += 1;

    if (index >= chunks.length) {
      if (streamTimer !== null) clearInterval(streamTimer);
      streamTimer = null;
      target.streaming = false;
      advanceSteps(id, 3);
      for (const step of target.steps) step.status = "done";
      busy.value = false;
    }
  }, 90);
};

/**
 * 点击建议词
 *
 * @param text - 建议内容
 */
const useSuggestion = (text: string): void => {
  draft.value = text;
};

/**
 * 允许工具执行
 */
const approve = (): void => {
  confirmation.value = "approved";
  toast.success("已允许执行", { description: "更新 src/pages/Projects.vue" });
};

/**
 * 拒绝工具执行
 */
const deny = (): void => {
  confirmation.value = "denied";
  toast("已拒绝执行");
};

/**
 * Trace 步骤状态
 *
 * @param step - 步骤
 *
 * @returns Running / pending / undefined
 */
const traceStatus = (step: AgentStep): "running" | "pending" | undefined => {
  if (step.status === "running") return "running";
  if (step.status === "pending") return "pending";
  return undefined;
};

/**
 * 步骤图标
 *
 * @param kind - 步骤类型
 *
 * @returns 图标组件
 */
const stepIcon = (kind: AgentStep["kind"]): Component => {
  if (kind === "read") return FileText;
  if (kind === "edit") return Pencil;
  return Search;
};

onMounted(() => {
  startDemo();
});

onBeforeUnmount(() => {
  if (streamTimer !== null) clearInterval(streamTimer);
  if (demoTimer !== null) clearInterval(demoTimer);
});
</script>

<template>
  <div class="flex min-h-0 w-full flex-1 flex-col gap-4">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-3xl font-semibold tracking-[-0.03em]">AI 对话</h1>
        <p class="text-muted-foreground mt-1 text-sm leading-relaxed">
          基于 shadcn-vue AI Elements 的完整 agent 回合：「重新演示」会按时间顺序播放思考、计划、工具调用、测试与确认。
        </p>
      </div>
      <div class="flex items-center gap-2">
        <Button variant="outline" size="sm" @click="startDemo">
          <Play />
          重新演示
        </Button>
        <Badge variant="outline" class="gap-1">
          <Sparkles class="size-3" />
          演示模式
        </Badge>
        <Select v-model="model">
          <SelectTrigger class="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="item in MODELS" :key="item.value" :value="item.value">
              {{ item.label }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>

    <div class="min-h-0 flex-1 overflow-hidden rounded-xl border bg-card/60">
      <MessageScrollerProvider auto-scroll>
        <MessageScroller>
          <MessageScrollerViewport>
            <MessageScrollerContent class="gap-6 p-4">
              <MessageScrollerItem
                v-for="message in messages"
                :key="message.id"
                :message-id="message.id"
                :scroll-anchor="message.role === 'user'"
              >
                <Message :align="message.role === 'user' ? 'end' : 'start'">
                  <MessageContent>
                    <MessageHeader v-if="message.role === 'assistant'" class="text-xs font-medium">
                      助手
                      <Badge v-if="message.streaming" variant="secondary" class="ml-2 text-[10px]">生成中</Badge>
                    </MessageHeader>

                    <Trace v-if="message.id === 'm-2' && show(1)" class="agent-step mb-2">
                      <TraceCollapsible :unmount-on-hide="false">
                        <TraceCollapsibleTrigger>
                          <TraceLine>
                            <TraceIcon>
                              <Timer />
                            </TraceIcon>
                            <TraceTitle>思考了 4 秒</TraceTitle>
                          </TraceLine>
                        </TraceCollapsibleTrigger>
                        <TraceCollapsibleContent>
                          <p class="text-muted-foreground text-sm leading-relaxed">
                            表格已有分页与排序，虚拟滚动需要固定行高并把滚动容器交给
                            useVirtualizer，同时补上空状态与加载占位。
                          </p>
                        </TraceCollapsibleContent>
                      </TraceCollapsible>
                    </Trace>

                    <Trace v-if="message.id === 'm-2' && show(2)" class="agent-step mb-2">
                      <TraceCollapsible :unmount-on-hide="false">
                        <TraceCollapsibleTrigger>
                          <TraceLine>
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
                              <TraceTitle>搜索 TanStack Table 文档</TraceTitle>
                            </TraceLine>
                            <TraceLine>
                              <TraceIcon><FileCode /></TraceIcon>
                              <TraceTitle>阅读 Projects.vue</TraceTitle>
                            </TraceLine>
                            <TraceLine>
                              <TraceIcon><CircleCheck /></TraceIcon>
                              <TraceTitle>总结虚拟滚动方案</TraceTitle>
                            </TraceLine>
                          </Trace>
                        </TraceCollapsibleContent>
                      </TraceCollapsible>
                    </Trace>

                    <Trace v-if="message.id === 'm-2' && show(3)" class="agent-step mb-2">
                      <TraceCollapsible default-open :unmount-on-hide="false">
                        <TraceCollapsibleTrigger>
                          <TraceLine :status="planDone >= PLAN_STEPS.length ? undefined : 'running'">
                            <TraceIcon>
                              <Route />
                            </TraceIcon>
                            <TraceTitle>计划：改造项目表格</TraceTitle>
                            <TraceDescription>{{ planDone }} of {{ PLAN_STEPS.length }} done</TraceDescription>
                          </TraceLine>
                        </TraceCollapsibleTrigger>
                        <TraceCollapsibleContent>
                          <Trace>
                            <TraceLine
                              v-for="(step, index) in PLAN_STEPS"
                              :key="step"
                              class="agent-step"
                              :style="{ animationDelay: `${String(index * 80)}ms` }"
                              :status="planStatus(index)"
                            >
                              <TraceIcon>
                                <CircleCheck v-if="planStatus(index) === undefined" />
                                <CircleDot v-else-if="planStatus(index) === 'running'" />
                                <Circle v-else />
                              </TraceIcon>
                              <TraceTitle>{{ step }}</TraceTitle>
                            </TraceLine>
                          </Trace>
                        </TraceCollapsibleContent>
                      </TraceCollapsible>
                    </Trace>

                    <Trace
                      v-if="message.steps.length > 0 && (message.role === 'user' || message.id !== 'm-2' || show(4))"
                      class="mb-2"
                    >
                      <TraceCollapsible :default-open="message.streaming" :unmount-on-hide="false">
                        <TraceCollapsibleTrigger>
                          <TraceLine :status="message.streaming ? 'running' : undefined">
                            <TraceTitle>
                              {{ message.streaming ? "正在处理任务" : `完成了 ${message.steps.length} 个步骤` }}
                            </TraceTitle>
                          </TraceLine>
                        </TraceCollapsibleTrigger>
                        <TraceCollapsibleContent>
                          <Trace>
                            <TraceLine v-for="step in message.steps" :key="step.id" :status="traceStatus(step)">
                              <TraceIcon>
                                <component :is="stepIcon(step.kind)" />
                              </TraceIcon>
                              <TraceTitle>{{ step.label }}</TraceTitle>
                            </TraceLine>
                          </Trace>
                        </TraceCollapsibleContent>
                      </TraceCollapsible>
                    </Trace>

                    <Bubble
                      v-if="message.role === 'user' || show(5)"
                      :class="message.id === 'm-2' ? 'agent-step' : ''"
                      :align="message.role === 'user' ? 'end' : 'start'"
                      :variant="message.role === 'user' ? 'muted' : 'ghost'"
                    >
                      <BubbleContent>
                        {{ message.text }}
                        <template v-if="message.id === 'm-2'">
                          <a
                            v-for="citation in CITATIONS"
                            :key="citation.url"
                            :href="citation.url"
                            target="_blank"
                            rel="noreferrer"
                            class="bg-muted mx-0.5 inline-flex size-4 items-center justify-center rounded-full align-super text-[10px] no-underline"
                            :aria-label="citation.label"
                            >{{ citation.index }}</a
                          >
                        </template>
                        <span v-if="message.streaming" class="ml-0.5 inline-block animate-pulse">▍</span>
                      </BubbleContent>
                    </Bubble>

                    <template v-if="message.role === 'assistant' && message.id === 'm-2'">
                      <Trace v-if="show(6)" class="agent-step mb-2">
                        <TraceCollapsible :unmount-on-hide="false">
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

                      <Trace v-if="show(7)" class="agent-step mb-2">
                        <TraceLine status="pending">
                          <TraceIcon><Clock /></TraceIcon>
                          <TraceTitle>队列：生成迁移脚本</TraceTitle>
                        </TraceLine>
                        <TraceLine status="pending">
                          <TraceIcon><Clock /></TraceIcon>
                          <TraceTitle>队列：运行类型检查</TraceTitle>
                        </TraceLine>
                      </Trace>

                      <Trace v-if="show(8)" class="agent-step mb-2">
                        <TraceCollapsible :unmount-on-hide="false">
                          <TraceCollapsibleTrigger>
                            <TraceLine>
                              <TraceIcon>
                                <Terminal />
                              </TraceIcon>
                              <TraceTitle>运行 pnpm build</TraceTitle>
                            </TraceLine>
                          </TraceCollapsibleTrigger>
                          <TraceCollapsibleContent>
                            <CodeBlock size="sm">
                              <CodeBlockContent wrap class="max-h-64">{{ BUILD_OUTPUT }}</CodeBlockContent>
                            </CodeBlock>
                          </TraceCollapsibleContent>
                        </TraceCollapsible>
                      </Trace>

                      <Trace v-if="show(9)" class="agent-step mb-2">
                        <TraceCollapsible :unmount-on-hide="false">
                          <TraceCollapsibleTrigger>
                            <TraceLine>
                              <TraceIcon>
                                <Globe />
                              </TraceIcon>
                              <TraceTitle>使用了 {{ SOURCES.length }} 个来源</TraceTitle>
                            </TraceLine>
                          </TraceCollapsibleTrigger>
                          <TraceCollapsibleContent>
                            <Trace>
                              <a
                                v-for="source in SOURCES"
                                :key="source.url"
                                :href="source.url"
                                target="_blank"
                                rel="noreferrer"
                              >
                                <TraceLine>
                                  <TraceIcon>
                                    <Globe />
                                  </TraceIcon>
                                  <TraceTitle>{{ source.title }}</TraceTitle>
                                  <TraceIcon>
                                    <ArrowUpRight />
                                  </TraceIcon>
                                </TraceLine>
                              </a>
                            </Trace>
                          </TraceCollapsibleContent>
                        </TraceCollapsible>
                      </Trace>

                      <Trace v-if="show(10)" class="agent-step mb-2">
                        <TraceCollapsible :unmount-on-hide="false">
                          <TraceCollapsibleTrigger>
                            <TraceLine status="error">
                              <TraceIcon><CircleX /></TraceIcon>
                              <TraceTitle>测试：16 通过 · 1 失败</TraceTitle>
                            </TraceLine>
                          </TraceCollapsibleTrigger>
                          <TraceCollapsibleContent>
                            <CodeBlock size="sm">
                              <CodeBlockContent wrap class="max-h-48">{{ TEST_OUTPUT }}</CodeBlockContent>
                            </CodeBlock>
                          </TraceCollapsibleContent>
                        </TraceCollapsible>
                      </Trace>

                      <Trace v-if="show(11)" class="agent-step mb-2">
                        <TraceCollapsible :unmount-on-hide="false">
                          <TraceCollapsibleTrigger>
                            <TraceLine>
                              <TraceIcon><Terminal /></TraceIcon>
                              <TraceTitle>错误堆栈：color.ts</TraceTitle>
                            </TraceLine>
                          </TraceCollapsibleTrigger>
                          <TraceCollapsibleContent>
                            <CodeBlock size="sm">
                              <CodeBlockContent wrap class="text-destructive max-h-48">{{
                                STACK_TRACE
                              }}</CodeBlockContent>
                            </CodeBlock>
                          </TraceCollapsibleContent>
                        </TraceCollapsible>
                      </Trace>

                      <Trace v-if="show(12)" class="agent-step mb-2">
                        <TraceCollapsible :unmount-on-hide="false">
                          <TraceCollapsibleTrigger>
                            <TraceLine>
                              <TraceIcon><FolderTree /></TraceIcon>
                              <TraceTitle>上下文 · {{ CONTEXT_FILES.length }} 个文件</TraceTitle>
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
                            <ul class="mt-2 font-mono text-xs">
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
                          </TraceCollapsibleContent>
                        </TraceCollapsible>
                      </Trace>

                      <Trace v-if="show(13)" class="agent-step mb-2">
                        <TraceLine>
                          <TraceIcon><Bookmark /></TraceIcon>
                          <TraceTitle>已保存检查点：表格虚拟滚动</TraceTitle>
                          <Button variant="outline" size="sm" class="ml-auto">
                            <Play />
                            恢复
                          </Button>
                        </TraceLine>
                      </Trace>

                      <Item v-if="show(14)" variant="outline" size="sm" class="agent-step mt-2">
                        <ItemMedia variant="icon">
                          <ShieldCheck />
                        </ItemMedia>
                        <ItemContent>
                          <ItemTitle>允许执行这个改动吗？</ItemTitle>
                          <ItemDescription>将修改 src/pages/Projects.vue，为表格容器启用虚拟滚动。</ItemDescription>
                        </ItemContent>
                        <ItemActions v-if="confirmation === 'pending'">
                          <Button variant="outline" size="sm" @click="deny">
                            <X />
                            拒绝
                          </Button>
                          <Button size="sm" @click="approve">
                            <Check />
                            允许
                          </Button>
                        </ItemActions>
                        <ItemActions v-else>
                          <Badge :variant="confirmation === 'approved' ? 'default' : 'outline'">
                            {{ confirmation === "approved" ? "已允许" : "已拒绝" }}
                          </Badge>
                        </ItemActions>
                      </Item>

                      <Trace v-if="confirmation === 'approved' && show(15)" class="agent-step mt-2">
                        <TraceLine>
                          <TraceIcon>
                            <Pencil />
                          </TraceIcon>
                          <TraceTitle>已更新 src/pages/Projects.vue</TraceTitle>
                        </TraceLine>
                      </Trace>
                    </template>
                  </MessageContent>
                </Message>
              </MessageScrollerItem>
              <div v-if="hasSteps === false" class="h-24" />
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>
    </div>

    <div class="space-y-3">
      <div v-if="messages.length <= 2" class="flex flex-wrap gap-2">
        <Button
          v-for="suggestion in SUGGESTIONS"
          :key="suggestion"
          variant="outline"
          size="sm"
          @click="useSuggestion(suggestion)"
        >
          {{ suggestion }}
        </Button>
      </div>

      <InputGroup>
        <InputGroupTextarea
          v-model="draft"
          placeholder="给助手发消息，Enter 发送，Shift + Enter 换行"
          rows="1"
          class="max-h-32 min-h-11 py-3"
          @keydown.enter.exact.prevent="send"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            variant="default"
            size="icon-sm"
            aria-label="发送"
            :disabled="busy || draft.trim() === ''"
            @click="send"
          >
            <ArrowUp />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <p class="text-muted-foreground text-center text-[11px]">
        当前模型：{{ MODELS.find((item) => item.value === model)?.label }} · 内容仅用于界面演示
      </p>
    </div>
  </div>
</template>
