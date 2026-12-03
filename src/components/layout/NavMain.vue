<script setup lang="ts">
import { RouterLink, useRoute } from "vue-router";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { navigationSections } from "@/router/navigation";

const route = useRoute();

/**
 * 判断导航项是否为当前路由
 *
 * @param path - 导航项路径
 *
 * @returns 是否激活
 */
const isActive = (path: string): boolean => route.path === path;
</script>

<template>
  <SidebarGroup
    v-for="(section, index) in navigationSections"
    :key="section.label ?? index"
    class="group-data-[collapsible=icon]:p-1"
  >
    <SidebarGroupLabel v-if="section.label">{{ section.label }}</SidebarGroupLabel>
    <SidebarMenu>
      <SidebarMenuItem v-for="entry in section.items" :key="entry.path">
        <SidebarMenuButton
          as-child
          :is-active="isActive(entry.path)"
          :tooltip="entry.title"
          class="group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:data-active:bg-sidebar-primary group-data-[collapsible=icon]:data-active:text-sidebar-primary-foreground"
        >
          <RouterLink :to="entry.path">
            <component :is="entry.icon" v-if="entry.icon" />
            <span class="group-data-[collapsible=icon]:hidden">{{ entry.title }}</span>
          </RouterLink>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  </SidebarGroup>
</template>
