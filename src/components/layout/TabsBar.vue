<script setup lang="ts">
import { RefreshCw, X } from "@lucide/vue";
import { computed, nextTick, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";

import { Button } from "@/components/ui/button";
import { useTabsStore } from "@/stores/tabs";

const route = useRoute();
const router = useRouter();
const tabsStore = useTabsStore();

const scroller = ref<HTMLElement | null>(null);
const dragging = ref<string | null>(null);
const menu = ref<{ x: number; y: number; path: string } | null>(null);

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
 * 菜单中的刷新：先关闭菜单再刷新
 *
 * @param path - 标签路径
 */
const refreshFromMenu = (path: string): void => {
  menu.value = null;
  void refresh(path);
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
 * 关闭全部可关闭标签
 */
const closeAll = (): void => {
  tabsStore.closeAll();
  const home = tabsStore.tabs.at(0);
  if (home !== undefined && route.path !== home.path) void router.push(home.path);
};

/**
 * 打开右键菜单
 *
 * @param event - 鼠标事件
 * @param path - 标签路径
 */
const openMenu = (event: MouseEvent, path: string): void => {
  event.preventDefault();
  menu.value = {
    x: Math.min(event.clientX, globalThis.innerWidth - 176),
    y: Math.min(event.clientY, globalThis.innerHeight - 160),
    path,
  };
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
    class="bg-background/80 flex shrink-0 items-center gap-1 border-b px-2 py-1.5"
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
            'group text-muted-foreground hover:bg-muted hover:text-foreground relative data-[active=true]:bg-primary data-[active=true]:text-primary-foreground data-[active=true]:shadow-sm data-[active=true]:border-primary data-[active=true]:hover:bg-primary/90 border-border/70 border flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-md px-3.5 text-xs font-medium transition-colors select-none',
            dragging === tab.path ? 'scale-95 cursor-grabbing opacity-40' : '',
          ]"
          @click="activate(tab.path)"
          @contextmenu="openMenu($event, tab.path)"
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
            class="hover:bg-primary-foreground/20 group-data-[active=false]:hover:bg-foreground/10 absolute top-1/2 right-1.5 flex size-4 -translate-y-1/2 translate-x-1 items-center justify-center rounded-sm opacity-0 transition-[opacity,transform] group-hover:translate-x-0 group-hover:opacity-100"
            :aria-label="`关闭 ${tab.title}`"
            @click.stop="close(tab.path)"
          >
            <X class="size-3" />
          </button>
        </div>
      </TransitionGroup>
    </div>

    <div class="flex shrink-0 items-center gap-0.5">
      <span class="text-muted-foreground mr-1 hidden font-mono text-[10px] sm:inline">{{ tabs.length }} 个标签</span>
      <Button variant="ghost" size="icon-sm" aria-label="刷新当前标签" title="刷新当前" @click="refresh(route.path)">
        <RefreshCw />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="关闭其他标签"
        title="关闭其他"
        :disabled="tabs.length <= 1"
        @click="closeOthers(route.path)"
      >
        <X class="size-3.5" />
      </Button>
    </div>

    <div v-if="menu !== null" class="fixed inset-0 z-50" @click="menu = null" @contextmenu.prevent="menu = null">
      <div
        class="bg-popover text-popover-foreground absolute w-44 rounded-md border p-1 shadow-md"
        :style="{ left: `${String(menu.x)}px`, top: `${String(menu.y)}px` }"
        @click.stop
      >
        <button
          type="button"
          class="hover:bg-accent w-full rounded-sm px-2 py-1.5 text-left text-xs"
          @click="refreshFromMenu(menu.path)"
        >
          刷新当前
        </button>
        <button
          type="button"
          class="hover:bg-accent w-full rounded-sm px-2 py-1.5 text-left text-xs"
          @click="
            closeOthers(menu.path);
            menu = null;
          "
        >
          关闭其他
        </button>
        <button
          type="button"
          class="hover:bg-accent w-full rounded-sm px-2 py-1.5 text-left text-xs"
          @click="
            closeAll();
            menu = null;
          "
        >
          关闭全部
        </button>
      </div>
    </div>
  </div>
</template>
