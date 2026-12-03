import type { Plugin } from "vite";

import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";
import { resolve } from "node:path";
import { defineConfig } from "vite";

/**
 * 开发环境的演示 SSE 端点：每秒推送一条计数事件
 *
 * 仅用于 showcase 的流式演示，生产构建不会提供该接口。
 *
 * @returns Vite 插件
 */
const demoSsePlugin = (): Plugin => ({
  name: "demo-sse",
  configureServer(server): void {
    server.middlewares.use("/api/demo-stream", (request, response) => {
      response.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      });
      response.write("retry: 2000\n\n");

      let sequence = 0;
      const timer = setInterval(() => {
        sequence += 1;
        const payload = JSON.stringify({
          seq: sequence,
          level: sequence % 4 === 0 ? "warn" : "info",
          message: `服务端事件 #${sequence}`,
          at: new Date().toISOString(),
        });
        response.write(`id: ${sequence}\nevent: tick\ndata: ${payload}\n\n`);
      }, 1000);

      request.on("close", () => {
        clearInterval(timer);
      });
    });
  },
});

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: "serve",
  },
  plugins: [vue(), tailwindcss(), demoSsePlugin()],
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "src"),
      "~": resolve(import.meta.dirname, "."),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // 按依赖域拆分第三方包，利用长效缓存
        advancedChunks: {
          groups: [
            { name: "vendor-vue", test: /node_modules\/(?:vue|@vue|vue-router|pinia|pinia-plugin-persistedstate)\// },
            { name: "vendor-highlight", test: /node_modules\/(?:shiki|@shikijs)\// },
            { name: "vendor-charts", test: /node_modules\/@unovis\// },
            { name: "vendor-table", test: /node_modules\/@tanstack\// },
            { name: "vendor-reka", test: /node_modules\/reka-ui\// },
            { name: "vendor-icons", test: /node_modules\/@lucide\// },
            {
              name: "vendor-ui",
              test: /node_modules\/(?:class-variance-authority|cn|vue-sonner|embla-carousel-vue|vue-input-otp|@internationalized)\//,
            },
            { name: "vendor-data", test: /node_modules\/(?:zod|@vueuse)\// },
          ],
        },
      },
    },
  },
});
