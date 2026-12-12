<script setup lang="ts">
import { Check, Copy } from "@lucide/vue";
import { computed, ref } from "vue";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAppStore } from "@/stores/app";
import { useLayoutStore } from "@/stores/layout";
import { useThemeStore } from "@/stores/theme";

const theme = useThemeStore();
const layout = useLayoutStore();
const app = useAppStore();

const copyState = ref<"idle" | "done">("idle");
const importOpen = ref<boolean>(false);
const importText = ref<string>("");

/**
 * 导出当前完整配置
 */
const exportConfig = computed<string>(() =>
  JSON.stringify(
    {
      theme: theme.snapshot(),
      layout: layout.snapshot(),
      app: app.snapshot(),
    },
    null,
    2,
  ),
);

/**
 * 复制配置到剪贴板
 */
const copyConfig = async (): Promise<void> => {
  try {
    await navigator.clipboard.writeText(exportConfig.value);
    copyState.value = "done";
    globalThis.setTimeout(() => {
      copyState.value = "idle";
    }, 1500);
  } catch {
    copyState.value = "idle";
  }
};

/**
 * 导入配置：分别交给三个 store 校验补全
 */
const importConfig = (): void => {
  try {
    const parsed: unknown = JSON.parse(importText.value);
    if (typeof parsed !== "object" || parsed === null) return;
    const payload = parsed as { theme?: unknown; layout?: unknown; app?: unknown };
    theme.importConfig(payload.theme);
    layout.importConfig(payload.layout);
    app.importConfig(payload.app);
    importOpen.value = false;
  } catch {
    // 非法 JSON 时保留对话框，等待用户修正
  }
};
</script>

<template>
  <div class="flex flex-col gap-6">
    <section class="space-y-3">
      <h3 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">品牌</h3>
      <div class="space-y-1.5">
        <Label for="app-name">应用名称</Label>
        <Input
          id="app-name"
          :model-value="app.appName"
          :maxlength="40"
          @update:model-value="app.setAppName(String($event))"
        />
      </div>
      <div class="space-y-1.5">
        <Label for="app-tagline">副标题</Label>
        <Input
          id="app-tagline"
          :model-value="app.appTagline"
          :maxlength="60"
          placeholder="留空则隐藏"
          @update:model-value="app.setAppTagline(String($event))"
        />
      </div>
    </section>

    <div class="flex flex-col gap-6">
      <section class="space-y-3">
        <h3 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">配置</h3>
        <div class="flex items-center gap-2">
          <Button variant="outline" size="sm" @click="copyConfig">
            <Check v-if="copyState === 'done'" />
            <Copy v-else />
            {{ copyState === "done" ? "已复制" : "复制配置" }}
          </Button>
          <Button variant="ghost" size="sm" @click="importOpen = true">导入配置</Button>
        </div>
      </section>

      <section class="space-y-3">
        <h3 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">重置</h3>
        <div class="flex items-center gap-2">
          <Button variant="outline" size="sm" @click="theme.reset()">恢复默认主题</Button>
          <Button variant="ghost" size="sm" @click="layout.resetLayout()">恢复默认布局</Button>
        </div>
      </section>
    </div>
  </div>

  <Dialog v-model:open="importOpen">
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>导入配置</DialogTitle>
        <DialogDescription>粘贴此前导出的 JSON，主题、布局与应用设置会一并覆盖。</DialogDescription>
      </DialogHeader>
      <Textarea v-model="importText" rows="10" placeholder='{"theme": {...}, "layout": {...}, "app": {...}}' />
      <DialogFooter>
        <Button variant="outline" @click="importOpen = false">取消</Button>
        <Button @click="importConfig">导入</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
