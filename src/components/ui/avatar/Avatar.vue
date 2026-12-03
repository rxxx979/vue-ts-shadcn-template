<script setup lang="ts">
import type { HTMLAttributes } from "vue";

import { cn } from "cn";
import { AvatarRoot } from "reka-ui";

import { avatarVariants } from ".";

import type { AvatarVariants } from ".";

const props = defineProps<{
  class?: HTMLAttributes["class"];
  size?: AvatarVariants["size"];
}>();
</script>

<template>
  <AvatarRoot data-slot="avatar" :data-size="size ?? 'default'" :class="cn(avatarVariants({ size }), props.class)">
    <slot />
  </AvatarRoot>
</template>
