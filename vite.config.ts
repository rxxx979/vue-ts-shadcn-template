import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";
import { resolve } from "node:path";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: "serve",
  },
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "src"),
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
