<script setup lang="ts">
import { GalleryVerticalEnd, Search } from "@lucide/vue";
import { RouterLink } from "vue-router";

import ThemeMenu from "@/components/theme/ThemeMenu.vue";
import { Kbd } from "@/components/ui/kbd";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { useAppStore } from "@/stores/app";

import NavMain from "./NavMain.vue";

defineEmits<{
  "open-command": [];
}>();

const app = useAppStore();
</script>

<template>
  <Sidebar variant="inset" collapsible="icon">
    <SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            as-child
            size="lg"
            :tooltip="app.appName"
            class="group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:justify-center"
          >
            <RouterLink to="/">
              <div
                class="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg"
              >
                <GalleryVerticalEnd class="size-4" />
              </div>
              <div class="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span class="truncate font-semibold">{{ app.appName }}</span>
                <span v-if="app.appTagline" class="text-sidebar-foreground/70 truncate text-xs">{{
                  app.appTagline
                }}</span>
              </div>
            </RouterLink>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
      <button
        type="button"
        title="搜索 (⌘K)"
        aria-label="搜索"
        class="bg-sidebar-accent/50 hover:bg-sidebar-accent text-sidebar-foreground/70 hover:text-sidebar-foreground border-sidebar-border/60 flex h-8 w-full items-center gap-2 rounded-md border px-2 text-xs transition-colors group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:p-0"
        @click="$emit('open-command')"
      >
        <Search class="size-3.5 shrink-0" />
        <span class="truncate group-data-[collapsible=icon]:hidden">搜索</span>
        <Kbd class="ml-auto group-data-[collapsible=icon]:hidden">⌘K</Kbd>
      </button>
    </SidebarHeader>
    <SidebarContent>
      <SidebarGroup class="group-data-[collapsible=icon]:p-1">
        <NavMain />
      </SidebarGroup>
    </SidebarContent>
    <SidebarFooter v-if="app.showSidebarFooter">
      <SidebarMenu>
        <ThemeMenu />
      </SidebarMenu>
    </SidebarFooter>
    <SidebarRail />
  </Sidebar>
</template>
