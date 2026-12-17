import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/reka-ui") || id.includes("node_modules/@floating-ui")) {
            return "vendor-reka";
          }
          if (id.includes("node_modules/@internationalized/date")) {
            return "vendor-date";
          }
        },
      },
    },
  },
  server: {
    port: 5175,
  },
});
