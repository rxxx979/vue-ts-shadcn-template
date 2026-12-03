<script setup lang="ts">
import { Check, Copy } from "@lucide/vue";
import { usePreferredDark } from "@vueuse/core";
import { computed, ref, watch } from "vue";

import { Button } from "@/components/ui/button";
import { CODE_LANGUAGES, CODE_LANGUAGE_LABELS, highlightCode } from "@/lib/highlighter";
import { useThemeStore } from "@/stores/theme";

import type { CodeLanguage } from "@/lib/highlighter";

/**
 * 示例代码
 */
const SAMPLES: Readonly<Record<CodeLanguage, string>> = {
  ts: `import { ref } from "vue";

interface Project {
  readonly id: string;
  readonly name: string;
}

export const useProjects = () => {
  const projects = ref<Project[]>([]);

  const add = (project: Project): void => {
    projects.value = [project, ...projects.value];
  };

  return { projects, add };
};
`,
  vue: `<script setup lang="ts">
import { ref } from "vue";

const count = ref<number>(0);
\u003C/script>

<template>
  <button type="button" @click="count += 1">
    点击了 {{ count }} 次
  </button>
</template>
`,
  css: `:root {
  --surface-h: 250;
  --surface-c: 0.0045;
  --background: oklch(0.999 calc(var(--surface-c) * 0.25) var(--surface-h));
}

.dark {
  --background: oklch(0.145 calc(var(--surface-c) * 0.5) var(--surface-h));
}
`,
  bash: `pnpm install
cp .env.example .env
pnpm dev

# 类型检查 + 构建
pnpm build
`,
  json: `{
  "name": "vue-ts-shadcn-template",
  "version": "1.1.3",
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc -b && vite build"
  }
}
`,
};

const active = ref<CodeLanguage>("ts");
const rendered = ref<string>("");
const copied = ref<boolean>(false);

const theme = useThemeStore();
const systemDark = usePreferredDark();

/**
 * 当前是否为暗色
 */
const dark = computed<boolean>(() => theme.mode === "dark" || (theme.mode === "system" && systemDark.value));

/**
 * 当前显示的代码
 */
const source = computed<string>(() => SAMPLES[active.value]);

/**
 * 重新渲染高亮 HTML
 */
const render = async (): Promise<void> => {
  rendered.value = await highlightCode(source.value, active.value, dark.value);
};

watch([active, dark], render, { immediate: true });

/**
 * 复制代码到剪贴板
 */
const copy = async (): Promise<void> => {
  try {
    await navigator.clipboard.writeText(source.value);
    copied.value = true;
    globalThis.setTimeout(() => {
      copied.value = false;
    }, 1500);
  } catch {
    copied.value = false;
  }
};
</script>

<template>
  <div class="flex w-full flex-1 flex-col gap-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-3xl font-semibold tracking-[-0.03em]">代码高亮</h1>
        <p class="text-muted-foreground mt-1 text-sm leading-relaxed">
          使用 Shiki 在运行时高亮代码，跟随主题的明暗模式切换。
        </p>
      </div>
      <Button variant="outline" size="sm" @click="copy">
        <Check v-if="copied" />
        <Copy v-else />
        {{ copied ? "已复制" : "复制代码" }}
      </Button>
    </div>

    <div class="flex flex-wrap gap-1.5">
      <Button
        v-for="language in CODE_LANGUAGES"
        :key="language"
        size="sm"
        :variant="active === language ? 'default' : 'outline'"
        @click="active = language"
      >
        {{ CODE_LANGUAGE_LABELS[language] }}
      </Button>
    </div>

    <div class="bg-card/60 overflow-hidden rounded-xl border">
      <div class="text-muted-foreground flex items-center justify-between border-b px-4 py-2 font-mono text-[11px]">
        <span>{{ CODE_LANGUAGE_LABELS[active] }}</span>
        <span>{{ source.split("\n").length }} 行</span>
      </div>
      <div class="overflow-x-auto p-4 text-[13px] leading-relaxed" v-html="rendered" />
    </div>
  </div>
</template>
