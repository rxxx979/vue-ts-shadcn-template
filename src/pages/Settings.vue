<script setup lang="ts">
import { Loader, Save } from "@lucide/vue";
import { promiseTimeout } from "@vueuse/core";
import { reactive, ref } from "vue";
import { toast } from "vue-sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

/**
 * 可选时区
 */
const TIMEZONES = ["Asia/Shanghai", "UTC", "America/New_York"] as const;

/**
 * 时区显示名
 */
const TIMEZONE_LABELS: Readonly<Record<(typeof TIMEZONES)[number], string>> = {
  "Asia/Shanghai": "上海 (UTC+8)",
  UTC: "UTC",
  "America/New_York": "纽约 (UTC-5)",
};

/**
 * 表单校验规则
 */
const settingsSchema = z.object({
  name: z.string().trim().min(2, "姓名至少 2 个字符"),
  email: z.email("邮箱格式不正确"),
  company: z.string().trim().min(1, "请填写公司"),
  timezone: z.enum(TIMEZONES),
  bio: z.string().max(200, "简介最多 200 个字符"),
});

/**
 * 表单数据
 */
type SettingsForm = z.infer<typeof settingsSchema>;

/**
 * 字段错误
 */
type FieldErrors = Partial<Record<keyof SettingsForm, string>>;

const form = reactive<SettingsForm>({
  name: "张三",
  email: "zhangsan@example.com",
  company: "Shadcn Studio",
  timezone: "Asia/Shanghai",
  bio: "负责前端基础设施与设计系统。",
});

const errors = ref<FieldErrors>({});
const busy = ref<boolean>(false);

/**
 * 提交表单：先做 Zod 校验，通过后模拟保存并提示
 */
const submit = async (): Promise<void> => {
  const result = settingsSchema.safeParse(form);
  if (!result.success) {
    const next: FieldErrors = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0];
      if (typeof field === "string" && !(field in next)) next[field as keyof SettingsForm] = issue.message;
    }
    errors.value = next;
    return;
  }

  errors.value = {};
  busy.value = true;
  await promiseTimeout(600);
  busy.value = false;
  toast.success("设置已保存", { description: `${result.data.name} · ${result.data.company}` });
};
</script>

<template>
  <div class="flex w-full max-w-4xl flex-col gap-5">
    <div>
      <h1 class="text-3xl font-semibold tracking-[-0.03em]">设置</h1>
      <p class="text-muted-foreground mt-1 text-sm leading-relaxed">
        工作区资料使用 Zod 校验，错误会直接标注在对应字段下方。
      </p>
    </div>

    <form class="bg-card/60 rounded-xl border p-5" novalidate @submit.prevent="submit">
      <div class="grid gap-5 sm:grid-cols-2">
        <div class="grid gap-2">
          <Label for="settings-name">姓名</Label>
          <Input id="settings-name" v-model="form.name" :aria-invalid="Boolean(errors.name)" />
          <p v-if="errors.name" class="text-destructive text-xs">{{ errors.name }}</p>
        </div>

        <div class="grid gap-2">
          <Label for="settings-email">邮箱</Label>
          <Input id="settings-email" v-model="form.email" type="email" :aria-invalid="Boolean(errors.email)" />
          <p v-if="errors.email" class="text-destructive text-xs">{{ errors.email }}</p>
        </div>

        <div class="grid gap-2">
          <Label for="settings-company">公司</Label>
          <Input id="settings-company" v-model="form.company" :aria-invalid="Boolean(errors.company)" />
          <p v-if="errors.company" class="text-destructive text-xs">{{ errors.company }}</p>
        </div>

        <div class="grid gap-2">
          <Label for="settings-timezone">时区</Label>
          <select
            id="settings-timezone"
            v-model="form.timezone"
            class="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 h-8 w-full rounded-lg border px-2.5 text-sm outline-none focus-visible:ring-3"
          >
            <option v-for="timezone in TIMEZONES" :key="timezone" :value="timezone">
              {{ TIMEZONE_LABELS[timezone] }}
            </option>
          </select>
        </div>
      </div>

      <div class="mt-5 grid gap-2">
        <Label for="settings-bio">简介</Label>
        <Textarea id="settings-bio" v-model="form.bio" :rows="4" :aria-invalid="Boolean(errors.bio)" />
        <p v-if="errors.bio" class="text-destructive text-xs">{{ errors.bio }}</p>
      </div>

      <div class="mt-6 flex items-center justify-end gap-3 border-t pt-4">
        <Button type="submit" :disabled="busy">
          <Loader v-if="busy" class="animate-spin" />
          <Save v-else />
          {{ busy ? "保存中…" : "保存设置" }}
        </Button>
      </div>
    </form>
  </div>
</template>
