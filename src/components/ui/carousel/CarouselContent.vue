<script setup lang="ts">
import { cn } from "cn";

import { useCarousel } from "./useCarousel";

import type { WithClassAsProps } from "./interface";

defineOptions({
  inheritAttrs: false,
});

const props = defineProps<WithClassAsProps>();

const { carouselRef, orientation } = useCarousel();

/**
 * 把内容容器挂到 embla 的根节点引用上
 *
 * @param element - 模板中挂载的 DOM 元素
 */
const setContentRef = (element: unknown): void => {
  carouselRef.value = element instanceof HTMLElement ? element : undefined;
};
</script>

<template>
  <div :ref="setContentRef" data-slot="carousel-content" class="overflow-hidden">
    <div :class="cn('flex', orientation === 'horizontal' ? '-ml-4' : '-mt-4 flex-col', props.class)" v-bind="$attrs">
      <slot />
    </div>
  </div>
</template>
