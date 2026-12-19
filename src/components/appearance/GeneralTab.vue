<script setup lang="ts">
import UButton from "@nuxt/ui/components/Button.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import UModal from "@nuxt/ui/components/Modal.vue";
import USwitch from "@nuxt/ui/components/Switch.vue";
import UTextarea from "@nuxt/ui/components/Textarea.vue";
import { computed, ref } from "vue";

import { useAppStore } from "@/stores/app";
import { useAppearanceStore } from "@/stores/appearance";
import { useLayoutStore } from "@/stores/layout";

const app = useAppStore();
const appearance = useAppearanceStore();
const layout = useLayoutStore();

const importOpen = ref(false);
const importText = ref("");
const importError = ref("");
const copied = ref(false);

const exportConfig = computed<string>(() =>
  JSON.stringify({ appearance: appearance.snapshot(), layout: layout.snapshot(), app: app.snapshot() }, null, 2),
);

const onAppNameChange = (value: string | number | undefined): void => {
  app.setAppName(String(value ?? ""));
};

const onAppTaglineChange = (value: string | number | undefined): void => {
  app.setAppTagline(String(value ?? ""));
};

/**
 * 复制导出的完整配置
 */
const copyConfig = async (): Promise<void> => {
  try {
    await navigator.clipboard.writeText(exportConfig.value);
    copied.value = true;
    globalThis.setTimeout(() => {
      copied.value = false;
    }, 1500);
  } catch {
    copied.value = false;
  }
};

/**
 * 导入 JSON 配置，只覆盖 payload 中存在的部分
 */
const importConfig = (): void => {
  try {
    const parsed: unknown = JSON.parse(importText.value);
    if (typeof parsed !== "object" || parsed === null) {
      importError.value = "配置必须是 JSON 对象";
      return;
    }
    if ("appearance" in parsed) appearance.importConfig(parsed.appearance);
    if ("layout" in parsed) layout.importConfig(parsed.layout);
    if ("app" in parsed) app.importConfig(parsed.app);
    importOpen.value = false;
    importText.value = "";
    importError.value = "";
  } catch {
    importError.value = "JSON 格式无效";
  }
};
</script>

<template>
  <div class="flex flex-col gap-7">
    <section class="space-y-4">
      <h3 class="text-muted text-xs font-semibold">品牌</h3>
      <div>
        <label class="text-muted mb-1.5 block text-xs" for="appearance-app-name">应用名称</label>
        <UInput
          id="appearance-app-name"
          class="w-full"
          name="app-name"
          autocomplete="off"
          :model-value="app.appName"
          @update:model-value="onAppNameChange"
        />
      </div>
      <div>
        <label class="text-muted mb-1.5 block text-xs" for="appearance-app-tagline">副标题</label>
        <UInput
          id="appearance-app-tagline"
          class="w-full"
          name="app-tagline"
          autocomplete="off"
          :model-value="app.appTagline"
          @update:model-value="onAppTaglineChange"
        />
      </div>
    </section>

    <section class="space-y-4">
      <h3 class="text-muted text-xs font-semibold">界面区块</h3>
      <div class="flex items-center justify-between">
        <span class="text-sm">顶栏面包屑</span>
        <USwitch
          aria-label="顶栏面包屑"
          :model-value="app.showBreadcrumb"
          @update:model-value="(value) => app.setShowBreadcrumb(Boolean(value))"
        />
      </div>
      <div class="flex items-center justify-between">
        <span class="text-sm">页面标签栏</span>
        <USwitch
          aria-label="页面标签栏"
          :model-value="app.showTabs"
          @update:model-value="(value) => app.setShowTabs(Boolean(value))"
        />
      </div>
      <div class="flex items-center justify-between">
        <span class="text-sm">页面页脚</span>
        <USwitch
          aria-label="页面页脚"
          :model-value="app.showFooter"
          @update:model-value="(value) => app.setShowFooter(Boolean(value))"
        />
      </div>
      <div class="flex items-center justify-between">
        <span class="text-sm">侧边栏底部块</span>
        <USwitch
          aria-label="侧边栏底部块"
          :model-value="app.showSidebarFooter"
          @update:model-value="(value) => app.setShowSidebarFooter(Boolean(value))"
        />
      </div>
    </section>

    <section class="space-y-3">
      <h3 class="text-muted text-xs font-semibold">配置</h3>
      <div class="flex flex-wrap gap-2">
        <UButton
          size="sm"
          color="neutral"
          variant="outline"
          icon="i-lucide-clipboard-copy"
          :label="copied ? '已复制' : '导出配置'"
          @click="copyConfig"
        />
        <UButton
          size="sm"
          color="neutral"
          variant="outline"
          icon="i-lucide-upload"
          label="导入配置"
          @click="
            importOpen = true;
            importError = '';
          "
        />
      </div>
    </section>

    <section class="space-y-3">
      <h3 class="text-muted text-xs font-semibold">重置</h3>
      <div class="flex flex-wrap gap-2">
        <UButton size="xs" color="neutral" variant="outline" label="恢复默认外观" @click="appearance.reset()" />
        <UButton size="xs" color="neutral" variant="outline" label="恢复默认布局" @click="layout.resetLayout()" />
        <UButton size="xs" color="neutral" variant="outline" label="恢复默认应用" @click="app.resetApp()" />
      </div>
    </section>

    <UModal v-model:open="importOpen" title="导入配置">
      <template #body>
        <div class="space-y-2">
          <UTextarea
            v-model="importText"
            :rows="10"
            class="w-full font-mono text-xs"
            aria-label="配置 JSON"
            name="config-json"
            autocomplete="off"
            spellcheck="false"
            placeholder='{"appearance": {...}, "layout": {...}, "app": {...}}'
          />
          <p v-if="importError" class="text-error text-xs" role="alert">{{ importError }}</p>
        </div>
      </template>
      <template #footer>
        <div class="flex w-full justify-end gap-2">
          <UButton color="neutral" variant="outline" label="取消" @click="importOpen = false" />
          <UButton label="导入" @click="importConfig" />
        </div>
      </template>
    </UModal>
  </div>
</template>
