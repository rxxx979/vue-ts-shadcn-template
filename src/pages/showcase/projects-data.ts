import { ref } from "vue";

/**
 * 项目状态
 */
export type ProjectStatus = "active" | "paused" | "archived";

/**
 * 项目优先级
 */
export type ProjectPriority = "low" | "medium" | "high";

/**
 * 项目数据
 */
export interface Project {
  /**
   * 唯一标识
   */
  readonly id: string;
  /**
   * 项目名
   */
  name: string;
  /**
   * 负责人
   */
  owner: string;
  /**
   * 当前状态
   */
  status: ProjectStatus;
  /**
   * 优先级
   */
  priority: ProjectPriority;
  /**
   * 完成度（0–100）
   */
  progress: number;
  /**
   * 成员数
   */
  members: number;
  /**
   * 最近更新时间
   */
  updatedAt: string;
  /**
   * 项目说明
   */
  description: string;
}

/**
 * 状态显示名
 */
export const STATUS_LABELS: Readonly<Record<ProjectStatus, string>> = {
  active: "进行中",
  paused: "已暂停",
  archived: "已归档",
};

/**
 * 优先级显示名
 */
export const PRIORITY_LABELS: Readonly<Record<ProjectPriority, string>> = {
  low: "低",
  medium: "中",
  high: "高",
};

/**
 * 状态选项
 */
export const STATUS_OPTIONS: ReadonlyArray<{ readonly value: ProjectStatus; readonly label: string }> = [
  { value: "active", label: "进行中" },
  { value: "paused", label: "已暂停" },
  { value: "archived", label: "已归档" },
];

/**
 * 种子项目名
 */
const SEED_NAMES: readonly string[] = [
  "设计系统重构",
  "数据看板",
  "移动端适配",
  "权限中心",
  "通知服务",
  "支付网关",
  "搜索优化",
  "内容审核",
  "埋点采集",
  "多语言支持",
  "文件存储",
  "CI 流水线",
  "组件库文档",
  "性能监控",
  "灰度发布",
  "账号体系",
  "消息队列",
  "报表导出",
  "客服工作台",
  "运营后台",
];

/**
 * 负责人
 */
const OWNERS: readonly string[] = ["张三", "李四", "王五", "赵六", "钱七"];

/**
 * 按序号推导状态
 *
 * @param index - 项目序号
 *
 * @returns 项目状态
 */
const statusOf = (index: number): ProjectStatus => {
  if (index % 7 === 3) return "paused";
  if (index % 9 === 5) return "archived";
  return "active";
};

/**
 * 按序号推导优先级
 *
 * @param index - 项目序号
 *
 * @returns 项目优先级
 */
const priorityOf = (index: number): ProjectPriority => {
  if (index % 3 === 0) return "high";
  if (index % 3 === 1) return "medium";
  return "low";
};

/**
 * 生成种子数据（确定性，方便复现）
 *
 * @returns 种子项目列表
 */
const buildSeed = (): Project[] =>
  SEED_NAMES.map((name, index) => {
    const status = statusOf(index);
    const priority = priorityOf(index);
    return {
      id: `P-${String(1000 + index)}`,
      name,
      owner: OWNERS[index % OWNERS.length],
      status,
      priority,
      progress: (index * 17 + 20) % 100,
      members: (index % 6) + 2,
      updatedAt: `2026-12-${String((index % 28) + 1).padStart(2, "0")}`,
      description: `${name}相关的工作项，包含需求梳理、实现与验收。`,
    };
  });

/**
 * 项目列表（演示用会话内数据）
 */
export const projects = ref<Project[]>(buildSeed());

/**
 * 新增项目
 *
 * @param input - 项目名、负责人与状态
 *
 * @returns 新建的项目
 */
export const addProject = (input: {
  readonly name: string;
  readonly owner: string;
  readonly status: ProjectStatus;
}): Project => {
  const project: Project = {
    id: `P-${String(2000 + projects.value.length)}`,
    name: input.name,
    owner: input.owner,
    status: input.status,
    priority: "medium",
    progress: 0,
    members: 1,
    updatedAt: "2026-12-03",
    description: `${input.name}刚刚创建，还没有更多信息。`,
  };
  projects.value = [project, ...projects.value];
  return project;
};

/**
 * 按 id 查找项目
 *
 * @param id - 项目 id
 *
 * @returns 项目或 undefined
 */
export const findProject = (id: string): Project | undefined => projects.value.find((item) => item.id === id);
