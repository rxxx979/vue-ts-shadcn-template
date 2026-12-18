<script setup lang="ts">
import UButton from "@nuxt/ui/components/Button.vue";
import UIcon from "@nuxt/ui/components/Icon.vue";
import { computed, nextTick, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";

import { useTabsStore } from "@/stores/tabs";

const route = useRoute();
const router = useRouter();
const tabsStore = useTabsStore();

const scroller = ref<HTMLElement | null>(null);
const dragging = ref<string | null>(null);

const tabs = computed(() => tabsStore.tabs);

tabsStore.syncTitles((path) => {
  const resolved = router.resolve(path);
  return { title: resolved.meta.title, name: resolved.name };
});

/**
 * 激活标签
 *
 * @param path - 标签路径
 */
const activate = (path: string): void => {
  tabsStore.setActive(path);
  if (path !== route.path) void router.push(path);
};

/**
 * 关闭标签，并在必要时切换到相邻标签
 *
 * @param path - 标签路径
 */
const close = (path: string): void => {
  const wasActive = route.path === path;
  const next = tabsStore.closeTab(path);
  if (next !== null && wasActive && next !== route.path) void router.push(next);
};

/**
 * 刷新标签对应页面
 *
 * @param path - 标签路径
 */
const refresh = async (path: string): Promise<void> => {
  if (path !== route.path) await router.push(path);
  tabsStore.refresh(path);
};

/**
 * 关闭其他标签
 *
 * @param path - 保留的标签
 */
const closeOthers = (path: string): void => {
  tabsStore.closeOthers(path);
  if (route.path !== path) void router.push(path);
};

/**
 * 在标签栏空白处放下：移动到末尾
 */
const onBarDrop = (): void => {
  const from = dragging.value;
  dragging.value = null;
  if (from === null) return;
  const last = tabs.value.at(-1);
  if (last === undefined || last.path === from) return;
  tabsStore.reorderTab(from, last.path, "after");
};

/**
 * 拖动经过标签时实时排挤换位
 *
 * @param event - 拖拽事件
 * @param targetPath - 悬停的标签路径
 */
const onDragEnter = (event: DragEvent, targetPath: string): void => {
  if (dragging.value === null || dragging.value === targetPath) return;
  const element = event.currentTarget;
  if (!(element instanceof HTMLElement)) return;
  const rect = element.getBoundingClientRect();
  const position = event.clientX > rect.left + rect.width / 2 ? "after" : "before";
  tabsStore.reorderTab(dragging.value, targetPath, position);
};

watch(
  () => route.fullPath,
  async () => {
    await nextTick();
    scroller.value?.querySelector<HTMLElement>('[data-tab][data-active="true"]')?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
  },
);
</script>

<template>
  <div
    class="bg-default/80 flex shrink-0 items-center gap-1 border-b border-default px-2 py-1.5"
    data-tabs-bar
    @dragover.prevent
    @drop.prevent="onBarDrop"
  >
    <div ref="scroller" class="no-scrollbar flex flex-1 items-center gap-1 overflow-x-auto">
      <TransitionGroup name="tab-move" tag="div" class="flex flex-1 items-center gap-1">
        <div
          v-for="tab in tabs"
          :key="tab.path"
          data-tab
          :data-active="tab.path === route.path"
          :draggable="true"
          :class="[
            'group text-muted hover:bg-elevated hover:text-default data-[active=true]:bg-primary data-[active=true]:text-inverted data-[active=true]:border-primary relative flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-default px-3.5 text-xs font-medium transition-colors select-none',
            dragging === tab.path ? 'scale-95 cursor-grabbing opacity-40' : '',
          ]"
          @click="activate(tab.path)"
          @dragstart="dragging = tab.path"
          @dragenter.prevent="onDragEnter($event, tab.path)"
          @dragover.prevent
          @drop.prevent.stop="dragging = null"
          @dragend="dragging = null"
        >
          <span
            :class="[
              'max-w-44 truncate transition-transform duration-150',
              tab.affix ? '' : 'group-hover:-translate-x-2',
            ]"
          >
            {{ tab.title }}
          </span>
          <button
            v-if="!tab.affix"
            type="button"
            class="hover:bg-inverted/20 absolute top-1/2 right-1.5 flex size-4 -translate-y-1/2 translate-x-1 items-center justify-center rounded-sm opacity-0 transition-[opacity,transform] group-hover:translate-x-0 group-hover:opacity-100"
            :aria-label="`关闭 ${tab.title}`"
            @click.stop="close(tab.path)"
          >
            <UIcon name="i-lucide-x" class="size-3" />
          </button>
        </div>
      </TransitionGroup>
    </div>

    <div class="flex shrink-0 items-center gap-0.5">
      <span class="text-muted mr-1 hidden font-mono text-[10px] sm:inline">{{ tabs.length }} 个标签</span>
      <UButton
        icon="i-lucide-refresh-cw"
        color="neutral"
        variant="ghost"
        size="sm"
        square
        aria-label="刷新当前标签"
        title="刷新当前"
        @click="refresh(route.path)"
      />
      <UButton
        icon="i-lucide-x"
        color="neutral"
        variant="ghost"
        size="sm"
        square
        aria-label="关闭其他标签"
        title="关闭其他"
        :disabled="tabs.length <= 1"
        @click="closeOthers(route.path)"
      />
    </div>
  </div>
</template>
