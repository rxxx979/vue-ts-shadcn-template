<script setup lang="ts">
import { Search } from "@lucide/vue";
import { computed } from "vue";
import { RouterLink, useRoute } from "vue-router";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useAppStore } from "@/stores/app";
import { useLayoutStore } from "@/stores/layout";

defineEmits<{
  "open-command": [];
}>();

const route = useRoute();
const app = useAppStore();
const layout = useLayoutStore();

interface Crumb {
  readonly label: string;
  readonly path: string;
}

/**
 * 由已匹配路由的 meta.breadcrumb 组装面包屑
 */
const crumbs = computed<Crumb[]>(() =>
  route.matched
    .filter((record) => typeof record.meta.breadcrumb === "string")
    .map((record) => ({ label: String(record.meta.breadcrumb), path: record.path })),
);

/**
 * 顶栏材质
 */
const headerClass = computed<string>(() => (layout.headerStyle === "glass" ? "glass-header" : "bg-background"));

/**
 * 面包屑链接样式
 */
const crumbLinkClass = "text-muted-foreground hover:text-foreground text-xs";
</script>

<template>
  <header
    :class="[
      'sticky top-0 z-10 flex h-(--header-height) shrink-0 items-center gap-2 px-3 transition-shadow after:pointer-events-none after:absolute after:right-0 after:bottom-0 after:left-0 after:h-px after:bg-linear-to-r after:from-border/70 after:via-border/40 after:to-transparent md:rounded-t-xl',
      headerClass,
    ]"
  >
    <SidebarTrigger class="-ml-1" />
    <template v-if="app.showBreadcrumb">
      <div class="bg-border h-4 w-px" />
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem v-for="(crumb, index) in crumbs" :key="crumb.path">
            <BreadcrumbSeparator v-if="index > 0" />
            <BreadcrumbPage v-if="index === crumbs.length - 1" class="text-xs">{{ crumb.label }}</BreadcrumbPage>
            <BreadcrumbLink v-else as-child>
              <RouterLink :to="crumb.path" :class="crumbLinkClass">{{ crumb.label }}</RouterLink>
            </BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </template>
    <div class="ml-auto flex items-center gap-1">
      <Button
        variant="ghost"
        size="icon-sm"
        class="text-muted-foreground md:hidden"
        aria-label="打开命令面板"
        @click="$emit('open-command')"
      >
        <Search />
      </Button>
    </div>
  </header>
</template>
