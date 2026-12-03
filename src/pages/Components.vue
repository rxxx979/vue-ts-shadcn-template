<script setup lang="ts">
import { Check, ChevronDown, Info, Mail, Plus, Trash2 } from "@lucide/vue";
import { ref } from "vue";
import { toast } from "vue-sonner";

import DemoCard from "@/components/showcase/DemoCard.vue";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/**
 * 表单示例状态
 */
const switchOn = ref<boolean>(true);
const agree = ref<boolean>(true);
const billing = ref<string>("monthly");
const volume = ref<number[]>([40]);
const plan = ref<string>("pro");
const formats = ref<string[]>(["bold"]);
const tab = ref<string>("account");
const email = ref<string>("hello@example.com");
const dialogOpen = ref<boolean>(false);
const sheetOpen = ref<boolean>(false);

/**
 * 表格示例数据
 */
const rows: ReadonlyArray<{ readonly name: string; readonly role: string; readonly status: string }> = [
  { name: "张三", role: "前端工程师", status: "在职" },
  { name: "李四", role: "设计师", status: "休假" },
  { name: "王五", role: "产品经理", status: "在职" },
];

/**
 * 弹出成功提示
 */
const showToast = (): void => {
  toast.success("已保存", { description: "组件示例的 toast 由 vue-sonner 提供。" });
};
</script>

<template>
  <div class="flex w-full flex-1 flex-col gap-8">
    <div class="space-y-1">
      <h1 class="text-3xl font-semibold tracking-[-0.03em]">组件</h1>
      <p class="text-muted-foreground text-sm leading-relaxed">
        基于 shadcn-vue 的常用组件示例，全部来自 <code class="font-mono text-xs">src/components/ui</code>。
      </p>
    </div>

    <section class="space-y-3">
      <h2 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">基础</h2>
      <div class="grid gap-4 lg:grid-cols-3">
        <DemoCard title="Button" description="变体与尺寸">
          <Button>主要</Button>
          <Button variant="outline">描边</Button>
          <Button variant="secondary">次要</Button>
          <Button variant="ghost">幽灵</Button>
          <Button variant="destructive">危险</Button>
          <Button size="sm">小号</Button>
          <Button size="icon" aria-label="新增">
            <Plus />
          </Button>
        </DemoCard>

        <DemoCard title="Badge" description="状态标记">
          <Badge>默认</Badge>
          <Badge variant="secondary">次要</Badge>
          <Badge variant="outline">描边</Badge>
          <Badge variant="destructive">危险</Badge>
        </DemoCard>

        <DemoCard title="Avatar" description="头像与占位">
          <Avatar>
            <AvatarFallback>张</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback class="bg-primary text-primary-foreground">李</AvatarFallback>
          </Avatar>
          <Avatar class="size-8">
            <AvatarFallback>王</AvatarFallback>
          </Avatar>
        </DemoCard>

        <DemoCard title="Separator" description="分隔线">
          <div class="w-full space-y-3 text-sm">
            <p>上方内容</p>
            <Separator />
            <p class="text-muted-foreground">下方内容</p>
          </div>
        </DemoCard>

        <DemoCard title="Skeleton" description="加载占位">
          <div class="flex w-full items-center gap-3">
            <Skeleton class="size-10 rounded-full" />
            <div class="flex-1 space-y-2">
              <Skeleton class="h-3 w-2/3" />
              <Skeleton class="h-3 w-1/3" />
            </div>
          </div>
        </DemoCard>

        <DemoCard title="Progress" description="任务进度">
          <div class="w-full space-y-2">
            <Progress :model-value="62" />
            <p class="text-muted-foreground text-xs">62%</p>
          </div>
        </DemoCard>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">表单</h2>
      <div class="grid gap-4 lg:grid-cols-3">
        <DemoCard title="Input + Label" description="带说明与图标">
          <div class="w-full space-y-2">
            <Label for="demo-email">邮箱</Label>
            <div class="relative">
              <Mail class="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
              <Input id="demo-email" v-model="email" class="pl-8" />
            </div>
            <p class="text-muted-foreground text-xs">当前值：{{ email }}</p>
          </div>
        </DemoCard>

        <DemoCard title="Textarea" description="多行输入">
          <Textarea placeholder="写点什么…" :rows="3" class="w-full" />
        </DemoCard>

        <DemoCard title="Switch" description="开关状态">
          <div class="flex items-center gap-2">
            <Switch v-model="switchOn" />
            <span class="text-sm">{{ switchOn ? "已开启" : "已关闭" }}</span>
          </div>
        </DemoCard>

        <DemoCard title="Checkbox" description="多选">
          <div class="flex items-center gap-2">
            <Checkbox v-model="agree" />
            <Label>接收产品更新邮件</Label>
          </div>
        </DemoCard>

        <DemoCard title="Radio Group" description="单选账单周期">
          <RadioGroup v-model="billing" class="flex gap-4">
            <div class="flex items-center gap-2">
              <RadioGroupItem id="billing-monthly" value="monthly" />
              <Label for="billing-monthly">月付</Label>
            </div>
            <div class="flex items-center gap-2">
              <RadioGroupItem id="billing-yearly" value="yearly" />
              <Label for="billing-yearly">年付</Label>
            </div>
          </RadioGroup>
        </DemoCard>

        <DemoCard title="Slider" description="拖动调节音量">
          <div class="w-full space-y-2">
            <Slider v-model="volume" :max="100" :step="1" />
            <p class="text-muted-foreground text-xs">音量：{{ volume[0] }}</p>
          </div>
        </DemoCard>

        <DemoCard title="Select" description="下拉选择">
          <Select v-model="plan">
            <SelectTrigger class="w-40">
              <SelectValue placeholder="选择套餐" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="free">免费版</SelectItem>
              <SelectItem value="pro">专业版</SelectItem>
              <SelectItem value="team">团队版</SelectItem>
            </SelectContent>
          </Select>
        </DemoCard>

        <DemoCard title="Toggle Group" description="多选按钮组">
          <ToggleGroup v-model="formats" type="multiple">
            <ToggleGroupItem value="bold" aria-label="加粗">B</ToggleGroupItem>
            <ToggleGroupItem value="italic" aria-label="斜体">I</ToggleGroupItem>
            <ToggleGroupItem value="underline" aria-label="下划线">U</ToggleGroupItem>
          </ToggleGroup>
        </DemoCard>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">反馈</h2>
      <div class="grid gap-4 lg:grid-cols-3">
        <DemoCard title="Alert" description="提示信息">
          <Alert class="w-full">
            <Info />
            <AlertTitle>提示</AlertTitle>
            <AlertDescription>这是一条普通提示，可用于说明或警告。</AlertDescription>
          </Alert>
        </DemoCard>

        <DemoCard title="Toast" description="临时通知">
          <Button variant="outline" @click="showToast">显示 Toast</Button>
        </DemoCard>

        <DemoCard title="Alert Dialog" description="二次确认">
          <AlertDialog>
            <AlertDialogTrigger as-child>
              <Button variant="destructive">
                <Trash2 />
                删除项目
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>确认删除？</AlertDialogTitle>
                <AlertDialogDescription>该操作不可撤销，项目数据会被永久移除。</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>取消</AlertDialogCancel>
                <AlertDialogAction @click="showToast">确认删除</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </DemoCard>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">导航与布局</h2>
      <div class="grid gap-4 lg:grid-cols-2">
        <DemoCard title="Tabs" description="内容切换">
          <Tabs v-model="tab" class="w-full">
            <TabsList>
              <TabsTrigger value="account">账号</TabsTrigger>
              <TabsTrigger value="billing">账单</TabsTrigger>
            </TabsList>
            <TabsContent value="account" class="text-muted-foreground text-sm">账号设置内容。</TabsContent>
            <TabsContent value="billing" class="text-muted-foreground text-sm">账单与发票内容。</TabsContent>
          </Tabs>
        </DemoCard>

        <DemoCard title="Accordion" description="折叠面板">
          <Accordion type="single" collapsible class="w-full">
            <AccordionItem value="one">
              <AccordionTrigger>支持哪些主题？</AccordionTrigger>
              <AccordionContent>内置九种色板，也支持自定义品牌色。</AccordionContent>
            </AccordionItem>
            <AccordionItem value="two">
              <AccordionTrigger>配置会保存吗？</AccordionTrigger>
              <AccordionContent>主题、布局与应用设置都会持久化到 localStorage。</AccordionContent>
            </AccordionItem>
          </Accordion>
        </DemoCard>

        <DemoCard title="Collapsible" description="可展开区块">
          <Collapsible class="w-full">
            <CollapsibleTrigger as-child>
              <Button variant="outline" class="w-full justify-between">
                高级选项
                <ChevronDown />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent class="text-muted-foreground pt-2 text-sm">
              这里是默认隐藏的高级选项内容。
            </CollapsibleContent>
          </Collapsible>
        </DemoCard>

        <DemoCard title="Breadcrumb" description="层级导航">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#">首页</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href="#">项目</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>详情</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </DemoCard>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">数据展示</h2>
      <div class="grid gap-4 lg:grid-cols-2">
        <DemoCard title="Table" description="基础表格">
          <Table class="w-full">
            <TableHeader>
              <TableRow>
                <TableHead>姓名</TableHead>
                <TableHead>角色</TableHead>
                <TableHead class="text-right">状态</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in rows" :key="row.name">
                <TableCell>{{ row.name }}</TableCell>
                <TableCell>{{ row.role }}</TableCell>
                <TableCell class="text-right">
                  <Badge variant="secondary">{{ row.status }}</Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </DemoCard>

        <DemoCard title="Card" description="信息卡片">
          <Card class="w-full">
            <CardHeader>
              <CardTitle>团队周报</CardTitle>
              <CardDescription>第 49 周 · 12 月 1 日至 12 月 7 日</CardDescription>
            </CardHeader>
            <CardContent class="text-muted-foreground text-sm">
              本周完成主题系统重构与布局控制，下周进入示例页开发。
            </CardContent>
          </Card>
        </DemoCard>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">覆盖层</h2>
      <div class="grid gap-4 lg:grid-cols-3">
        <DemoCard title="Dialog" description="模态对话框">
          <Dialog v-model:open="dialogOpen">
            <DialogTrigger as-child>
              <Button variant="outline">打开对话框</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>对话框标题</DialogTitle>
                <DialogDescription>这是一个受控的模态对话框示例。</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" @click="dialogOpen = false">关闭</Button>
                <Button @click="dialogOpen = false">确认</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </DemoCard>

        <DemoCard title="Sheet" description="侧边抽屉">
          <Sheet v-model:open="sheetOpen">
            <SheetTrigger as-child>
              <Button variant="outline">打开抽屉</Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>抽屉标题</SheetTitle>
                <SheetDescription>抽屉从右侧滑入，适合详情与设置。</SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>
        </DemoCard>

        <DemoCard title="Popover + Tooltip" description="浮层提示">
          <Popover>
            <PopoverTrigger as-child>
              <Button variant="outline">Popover</Button>
            </PopoverTrigger>
            <PopoverContent class="text-sm">这是点击触发的浮层。</PopoverContent>
          </Popover>
          <Tooltip>
            <TooltipTrigger as-child>
              <Button variant="ghost" size="icon" aria-label="提示">
                <Info />
              </Button>
            </TooltipTrigger>
            <TooltipContent>这是悬停提示</TooltipContent>
          </Tooltip>
        </DemoCard>

        <DemoCard title="Dropdown Menu" description="下拉菜单">
          <DropdownMenu>
            <DropdownMenuTrigger as-child>
              <Button variant="outline">
                操作
                <ChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>项目</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem @select="showToast">
                <Check />
                标记完成
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" @select="showToast">
                <Trash2 />
                归档项目
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </DemoCard>
      </div>
    </section>
  </div>
</template>
