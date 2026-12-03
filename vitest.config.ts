import { fileURLToPath, URL } from "node:url";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vitest/config";

/**
 * 测试跑在 jsdom 上，不加载 Tailwind 插件 —— 断言的是行为与结构，
 * 样式回归靠文档站的 check-pages 与截图，不在这里重复一遍。
 *
 * 别名必须与 vite.config.ts 一致，否则组件内部的 @/ 解析不到。
 */
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.spec.ts"],
  },
});
