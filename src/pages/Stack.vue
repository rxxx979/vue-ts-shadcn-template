<script setup lang="ts">
import { Check, Copy } from "@lucide/vue";
import { computed, ref } from "vue";

import { Button } from "@/components/ui/button";
import packageJsonRaw from "~/package.json?raw";

/**
 * Package.json 中与本页相关的字段
 */
interface PackageManifest {
  readonly dependencies?: Readonly<Record<string, string>>;
  readonly devDependencies?: Readonly<Record<string, string>>;
}

/**
 * 依赖分类
 */
type Category = "core" | "ui" | "style" | "state" | "data" | "dev" | "other";

/**
 * 依赖元数据
 */
interface PackageMeta {
  readonly category: Category;
  readonly description: string;
  readonly docs?: string;
}

/**
 * 依赖条目
 */
interface PackageItem extends PackageMeta {
  readonly name: string;
  readonly version: string;
  readonly dev: boolean;
}

/**
 * 分类分组
 */
interface CategoryGroup {
  readonly id: Category;
  readonly label: string;
  readonly items: readonly PackageItem[];
}

/**
 * 判断是否为字符串映射
 *
 * @param value - 待判断值
 *
 * @returns 类型收窄结果
 */
const isStringRecord = (value: unknown): value is Record<string, string> => {
  if (typeof value !== "object" || value === null) return false;
  return Object.values(value).every((item) => typeof item === "string");
};

/**
 * 判断是否为 package.json 结构
 *
 * @param value - 待判断值
 *
 * @returns 类型收窄结果
 */
const isManifest = (value: unknown): value is PackageManifest => {
  if (typeof value !== "object" || value === null) return false;
  if ("dependencies" in value && !isStringRecord(value.dependencies)) return false;
  if ("devDependencies" in value && !isStringRecord(value.devDependencies)) return false;
  return true;
};

/**
 * 解析后的 package.json
 */
const parsedManifest: unknown = JSON.parse(packageJsonRaw);
const manifest: PackageManifest = isManifest(parsedManifest) ? parsedManifest : {};

const CATEGORY_ORDER: readonly Category[] = ["core", "ui", "style", "state", "data", "dev", "other"];

const CATEGORY_LABELS: Readonly<Record<Category, string>> = {
  core: "核心框架",
  ui: "界面与交互",
  style: "样式与字体",
  state: "状态与工具",
  data: "数据与内容",
  dev: "开发工具",
  other: "其他",
};

const CATEGORY_DESCRIPTIONS: Readonly<Record<Category, string>> = {
  core: "Vue 运行时、路由与构建入口",
  ui: "无头原语、图标与交互控件",
  style: "Tailwind、字体与视觉工具",
  state: "状态管理、组合式工具与校验",
  data: "图表、日期与代码高亮",
  dev: "构建、类型检查与格式化",
  other: "未分类依赖",
};

/**
 * 生成 npm 包主页地址
 *
 * @param name - 包名
 *
 * @returns 包主页 URL
 */
const npmUrl = (name: string): string => `https://www.npmjs.com/package/${name}`;

/**
 * 手工维护的依赖说明与分类；版本始终来自 package.json
 */
const PACKAGE_META: Readonly<Record<string, PackageMeta>> = {
  vue: { category: "core", description: "渐进式 UI 框架", docs: "https://vuejs.org" },
  "vue-router": { category: "core", description: "官方路由", docs: "https://router.vuejs.org" },
  pinia: { category: "state", description: "官方状态管理", docs: "https://pinia.vuejs.org" },
  "pinia-plugin-persistedstate": {
    category: "state",
    description: "Pinia 持久化插件",
    docs: npmUrl("pinia-plugin-persistedstate"),
  },
  "@vueuse/core": { category: "state", description: "组合式工具函数集合", docs: "https://vueuse.org" },
  zod: { category: "state", description: "运行时 schema 校验", docs: "https://zod.dev" },
  "vee-validate": { category: "state", description: "表单校验", docs: "https://vee-validate.logaretm.com" },
  "reka-ui": { category: "ui", description: "无样式、可访问的组件原语", docs: "https://reka-ui.com" },
  "@lucide/vue": { category: "ui", description: "线性图标集", docs: "https://lucide.dev/icons" },
  "vue-sonner": { category: "ui", description: "轻量 toast 通知", docs: npmUrl("vue-sonner") },
  "vue-input-otp": { category: "ui", description: "一次性验证码输入框", docs: npmUrl("vue-input-otp") },
  "embla-carousel-vue": { category: "ui", description: "轻量轮播引擎", docs: "https://www.embla-carousel.com" },
  tailwindcss: { category: "style", description: "原子化 CSS 框架", docs: "https://tailwindcss.com" },
  "@tailwindcss/vite": { category: "style", description: "Tailwind 的 Vite 插件", docs: "https://tailwindcss.com" },
  "tw-animate-css": { category: "style", description: "Tailwind 动画工具类", docs: npmUrl("tw-animate-css") },
  "class-variance-authority": { category: "style", description: "组件变体组合工具", docs: "https://cva.style" },
  cn: { category: "style", description: "类名合并工具", docs: npmUrl("cn") },
  "@fontsource-variable/geist": {
    category: "style",
    description: "Geist 可变字体",
    docs: "https://fontsource.org/fonts/geist",
  },
  shiki: { category: "data", description: "代码高亮引擎", docs: "https://shiki.style" },
  "@unovis/vue": { category: "data", description: "图表与可视化", docs: "https://unovis.dev" },
  "@unovis/ts": { category: "data", description: "Unovis 的 TS 运行时", docs: "https://unovis.dev" },
  "@internationalized/date": {
    category: "data",
    description: "国际化日期处理",
    docs: npmUrl("@internationalized/date"),
  },
  vite: { category: "dev", description: "前端构建工具", docs: "https://vite.dev" },
  "@vitejs/plugin-vue": { category: "dev", description: "Vite 的 Vue 插件", docs: "https://vite.dev/plugins" },
  "vue-tsc": { category: "dev", description: "Vue 单文件组件类型检查", docs: npmUrl("vue-tsc") },
  typescript: { category: "dev", description: "JavaScript 类型系统", docs: "https://www.typescriptlang.org" },
  oxlint: { category: "dev", description: "高性能 Lint", docs: "https://oxc.rs/docs/guide/usage/linter" },
  oxfmt: { category: "dev", description: "代码格式化工具", docs: "https://oxc.rs/docs/guide/usage/formatter" },
  husky: { category: "dev", description: "Git hooks 管理", docs: "https://typicode.github.io/husky" },
  "lint-staged": { category: "dev", description: "只对暂存文件执行检查", docs: npmUrl("lint-staged") },
  "shadcn-vue": { category: "dev", description: "组件注册表命令行工具", docs: "https://www.shadcn-vue.com" },
  "@types/node": { category: "dev", description: "Node.js 类型定义", docs: npmUrl("@types/node") },
  "@vue/tsconfig": { category: "dev", description: "Vue 官方 TS 配置", docs: npmUrl("@vue/tsconfig") },
  pnpm: { category: "dev", description: "包管理器", docs: "https://pnpm.io" },
};

/**
 * 取依赖元数据，未登记的包归入 other
 *
 * @param name - 包名
 * @param dev - 是否为开发依赖
 *
 * @returns 依赖元数据
 */
const metaFor = (name: string, dev: boolean): PackageMeta =>
  PACKAGE_META[name] ?? { category: dev ? "dev" : "other", description: "项目依赖", docs: npmUrl(name) };

/**
 * 构造依赖条目
 *
 * @param name - 包名
 * @param version - 版本范围
 * @param dev - 是否为开发依赖
 *
 * @returns 依赖条目
 */
const toPackage = (name: string, version: string, dev: boolean): PackageItem => {
  const meta = metaFor(name, dev);
  return { name, version, dev, category: meta.category, description: meta.description, docs: meta.docs };
};

/**
 * 全部依赖（运行时 + 开发）
 */
const ALL_ITEMS: readonly PackageItem[] = [
  ...Object.entries(manifest.dependencies ?? {}).map(([name, version]) => toPackage(name, version, false)),
  ...Object.entries(manifest.devDependencies ?? {}).map(([name, version]) => toPackage(name, version, true)),
];

/**
 * 运行时依赖数
 */
const runtimeCount = computed<number>(() => ALL_ITEMS.filter((item) => !item.dev).length);

/**
 * 开发依赖数
 */
const devCount = computed<number>(() => ALL_ITEMS.length - runtimeCount.value);

/**
 * 按分类聚合的分组
 */
const groups = computed<CategoryGroup[]>(() =>
  CATEGORY_ORDER.map((id) => ({
    id,
    label: CATEGORY_LABELS[id],
    items: ALL_ITEMS.filter((item) => item.category === id),
  })).filter((group) => group.items.length > 0),
);

const copied = ref<boolean>(false);

/**
 * 复制安装命令到剪贴板
 *
 * @returns 复制完成后的 Promise
 */
const copyAll = async (): Promise<void> => {
  const runtime = ALL_ITEMS.filter((item) => !item.dev).map((item) => item.name);
  const dev = ALL_ITEMS.filter((item) => item.dev).map((item) => item.name);

  try {
    await navigator.clipboard.writeText(`pnpm add ${runtime.join(" ")}\npnpm add -D ${dev.join(" ")}`);
    copied.value = true;
    globalThis.setTimeout(() => {
      copied.value = false;
    }, 1400);
  } catch {
    copied.value = false;
  }
};

/**
 * 去掉版本范围前缀
 *
 * @param version - 版本范围
 *
 * @returns 纯版本号
 */
const trimRange = (version: string): string => version.replace(/^[~^]/, "");
</script>

<template>
  <div class="flex w-full flex-1 flex-col gap-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 class="text-3xl font-semibold tracking-[-0.03em]">技术栈</h1>
        <p class="text-muted-foreground font-mono text-[11px]">
          {{ ALL_ITEMS.length }} 个依赖 · {{ runtimeCount }} 运行时 · {{ devCount }} 开发 · pnpm
        </p>
      </div>
      <Button variant="outline" size="sm" @click="copyAll">
        <Check v-if="copied" />
        <Copy v-else />
        {{ copied ? "已复制" : "复制安装命令" }}
      </Button>
    </div>

    <div class="lg:divide-border grid grid-cols-2 gap-y-5 border-y py-5 sm:grid-cols-3 lg:grid-cols-6 lg:divide-x">
      <a
        v-for="(group, index) in groups"
        :key="group.id"
        :href="`#stack-${group.id}`"
        class="group flex flex-col gap-0.5 px-4 lg:px-5 lg:first:pl-0"
      >
        <span :class="['font-mono text-[9px]', group.id === 'core' ? 'text-primary' : 'text-muted-foreground']">
          {{ String(index + 1).padStart(2, "0") }}
        </span>
        <span class="group-hover:text-foreground text-sm font-medium transition-colors">{{ group.label }}</span>
        <span class="text-muted-foreground font-mono text-[10px]">{{ group.items.length }} 个</span>
      </a>
    </div>

    <div>
      <section
        v-for="(group, index) in groups"
        :id="`stack-${group.id}`"
        :key="group.id"
        :class="['scroll-mt-20 border-t py-6 first:border-t-0 sm:py-7', group.id === 'dev' ? 'border-dashed' : '']"
      >
        <div class="flex items-baseline gap-3">
          <span
            :class="[
              'w-5 shrink-0 font-mono text-[10px]',
              group.id === 'core' ? 'text-primary' : 'text-muted-foreground',
            ]"
          >
            {{ String(index + 1).padStart(2, "0") }}
          </span>
          <h2 class="text-lg font-semibold tracking-tight">{{ group.label }}</h2>
          <span class="text-muted-foreground ml-auto shrink-0 font-mono text-[10px]">{{ group.items.length }}</span>
        </div>

        <p class="text-muted-foreground mt-1 pl-8 text-xs leading-relaxed">{{ CATEGORY_DESCRIPTIONS[group.id] }}</p>

        <div class="mt-4 grid gap-x-8 gap-y-1 pl-8 sm:grid-cols-2 lg:grid-cols-3">
          <a
            v-for="item in group.items"
            :key="item.name"
            :href="item.docs ?? npmUrl(item.name)"
            target="_blank"
            rel="noreferrer"
            :aria-label="`打开 ${item.name} 文档`"
            :title="item.description"
            class="group hover:border-border border-b border-transparent py-1.5 transition-colors"
          >
            <div class="flex items-baseline justify-between gap-3">
              <span class="group-hover:text-foreground truncate font-mono text-sm">{{ item.name }}</span>
              <span class="text-muted-foreground shrink-0 font-mono text-[10px]">{{ trimRange(item.version) }}</span>
            </div>
          </a>
        </div>
      </section>
    </div>
  </div>
</template>
