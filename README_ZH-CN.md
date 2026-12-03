<h1 align="center">Vue Shadcn Admin Template</h1>

<p align="center">
  一个专注核心能力的 Vue 后台起点，包含运行时主题、<br />
  可折叠 App Shell 与 Command Palette。
</p>

<p align="center">
  <a href="./README.md">English</a> · 简体中文
</p>

<p align="center">
  <a href="./LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue.svg" /></a>
  <img alt="Vue 3" src="https://img.shields.io/badge/Vue-3-4FC08D?logo=vuedotjs&logoColor=white" />
  <img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" />
  <img alt="shadcn-vue" src="https://img.shields.io/badge/shadcn--vue-reka--nova-000000" />
</p>

<p align="center">
  <img src="./docs/preview.png" alt="Vue Shadcn Admin Template 预览" width="100%" />
</p>

## 分支

| 分支       | 用途                                       |
| ---------- | ------------------------------------------ |
| `main`     | 精简起点：App Shell + Home                 |
| `showcase` | 示例分支：在同一壳层上构建的额外页面与例子 |

新项目使用 `main`；需要查看完整示例时切换到 `showcase`。

## 包含内容

- **运行时主题** — 明暗/跟随系统、九种色板、自定义品牌色、界面色与强调色
- **布局控制** — 侧边栏位置、变体、折叠模式、宽度、顶栏样式与内容宽度
- **无主题闪烁** — 首帧前同步应用持久化主题，避免刷新时闪白
- **Command Palette** — 使用 `⌘K` 搜索页面与操作
- **外观面板** — 排版、圆角、边框强度、动效与布局，支持配置导入导出
- **响应式壳层** — 可折叠侧边栏、吸顶顶栏、inset 内容与页脚
- **KeepAlive** — 按路由选择是否缓存页面状态
- **错误边界** — 页面级与应用级 fallback，避免白屏
- **环境校验** — 应用名与 API 基础 URI 在启动时校验
- **完整组件集** — 68 个 shadcn-vue 组件开箱可用
- **严格工具链** — type-aware Oxlint、Oxfmt、Husky 与 lint-staged

## 技术栈

| 领域   | 选择                                        |
| ------ | ------------------------------------------- |
| 框架   | Vue 3.5 `<script setup>`、TypeScript 6      |
| 构建   | Vite 8                                      |
| 样式   | Tailwind CSS 4、`tw-animate-css`            |
| UI     | shadcn-vue（`reka-nova`）、Reka UI 无头组件 |
| 路由   | Vue Router 5                                |
| 状态   | Pinia 4 + `pinia-plugin-persistedstate`     |
| 工具库 | VueUse、Zod                                 |
| 质量   | Oxlint、Oxfmt、Husky、lint-staged           |

## 环境要求

- Node.js `^20.19.0 || >=22.12.0`
- pnpm 12+

## 快速开始

```bash
git clone git@github.com:rxxx979/vue-ts-shadcn-template.git
cd vue-ts-shadcn-template

pnpm install
cp .env.example .env
pnpm dev
```

打开 <http://localhost:5173>。

## 使用这个模板

```bash
npx tiged rxxx979/vue-ts-shadcn-template my-app
cd my-app
git init
cp .env.example .env
pnpm install
pnpm dev
```

`tiged` 只会复制文件，不会携带原仓库的 Git 历史，所以需要自己初始化仓库。

如果在 `git init` 之前执行了 `pnpm install`，Husky 的 prepare 步骤会被跳过。`git init` 之后运行：

```bash
pnpm prepare
```

## 环境变量

复制示例文件：

```bash
cp .env.example .env
```

| 变量                | 默认值         | 说明           |
| ------------------- | -------------- | -------------- |
| `VITE_APP_NAME`     | `Shadcn Admin` | 应用默认名称   |
| `VITE_API_BASE_URI` | `/api`         | 请求层基础 URI |

`.env` 已被 Git 忽略，仓库只提供 `.env.example`。

环境变量在启动时由 Zod 校验。应用名、主题与布局也可以在运行时通过外观面板修改，配置会持久化到 `localStorage`。

## 页面

模板只包含壳层和一个页面：

```text
/    Home
```

新增页面时，在 `src/router/routes.ts` 注册路由，并把页面放到 `src/pages/`。路由 `meta` 驱动侧边栏菜单与面包屑：

```ts
{
  path: "list",
  name: "ListPage",
  component: () => import("@/pages/ListPage.vue"),
  meta: { title: "列表", breadcrumb: "列表", keepAlive: true },
}
```

## 脚本

| 命令               | 说明                   |
| ------------------ | ---------------------- |
| `pnpm dev`         | 启动开发服务器         |
| `pnpm build`       | 类型检查并构建生产产物 |
| `pnpm preview`     | 预览生产构建           |
| `pnpm lint`        | 运行 Oxlint            |
| `pnpm lint:fix`    | 运行 Oxlint 并自动修复 |
| `pnpm fmt`         | 使用 Oxfmt 格式化      |
| `pnpm fmt:check`   | 检查格式               |
| `pnpm lint:staged` | 手动运行 lint-staged   |

## 目录结构

```text
src/
├── App.vue
├── main.ts
├── router/
│   ├── routes.ts
│   ├── index.ts
│   └── navigation.ts
├── pages/
│   ├── Home.vue
│   └── NotFound.vue
├── components/
│   ├── layout/
│   ├── theme/
│   ├── ui/
│   └── ErrorBoundary.vue
├── composables/
├── lib/
├── stores/
└── styles/
```

- `pages/` — 路由级页面
- `components/layout/` — 应用壳层、侧边栏、顶栏、页脚与命令面板
- `components/theme/` — 主题菜单、外观抽屉与设置面板
- `components/ui/` — shadcn-vue registry 组件（尽量保持上游原样，便于 CLI 更新）
- `lib/` — 请求、主题模型、环境变量与存储工具
- `stores/` — 主题、布局与应用设置的持久化 Pinia store
- `router/routes.ts` — 路由表与页面元信息

## 主题系统

主题、布局和应用设置拆分为三个持久化 Pinia store：

- `stores/theme.ts` — 模式、色板、颜色、字体、圆角、动效
- `stores/layout.ts` — 侧边栏位置/变体/宽度、顶栏样式、内容宽度、背景纹理
- `stores/app.ts` — 应用名称、副标题与界面可见性

外观面板写入这些 store，并实时更新 CSS 变量。持久化由 `pinia-plugin-persistedstate` 完成，配合带版本号的序列化器与跨标签页同步。

`index.html` 中的同步脚本会在首帧前读取持久化主题，避免刷新时出现错误的主题闪烁。

## KeepAlive

页面通过 `meta.keepAlive: true` 主动开启缓存。缓存按组件名匹配，因此路由 `name` 必须与页面组件名一致（通常就是文件名）。需要刷新数据时，在页面内使用 `onActivated`。

## 请求层

`src/lib/request.ts` 提供类型安全的 fetch 封装：

```ts
import { request } from "@/lib/request";

const projects = await request<Project[]>("/projects", {
  query: { page: 1, pageSize: 20 },
});
```

它处理基础 URI、query 序列化、JSON body、`Result` 解包与 `ApiError`。

## 错误处理

- `components/ErrorBoundary.vue` 捕获渲染错误，并提供随路由重置的能力
- `components/layout/PageError.vue` 保留 Layout 外壳并提供重试
- `components/layout/RootError.vue` 处理应用级错误
- `app.config.errorHandler` 与 `router.onError` 记录组件树之外的异常
- 环境变量在应用渲染前校验

## Git Hooks

- `.husky/pre-commit` 执行 `pnpm exec lint-staged`
- 暂存的 JS/TS/Vue 文件：`oxlint --fix` + `oxfmt --write`
- 暂存的 JSON/CSS/Markdown：`oxfmt --write`

没有 Git 仓库时，`prepare` 会跳过 Husky 安装。`git init` 后运行 `pnpm prepare` 即可。

## 贡献

欢迎提交 Issue 和 Pull Request。

提交 PR 前请先运行：

```bash
pnpm lint
pnpm build
```

保持改动聚焦，并遵循现有的视觉语言。

## License

[MIT](./LICENSE) © 2026 [rxxx979](https://github.com/rxxx979)

## 致谢

使用 [Vue](https://vuejs.org)、[Vite](https://vite.dev)、[Tailwind CSS](https://tailwindcss.com)、[shadcn-vue](https://www.shadcn-vue.com)、[Reka UI](https://reka-ui.com)、[Pinia](https://pinia.vuejs.org)、[VueUse](https://vueuse.org) 和 [Geist](https://vercel.com/font) 构建。
