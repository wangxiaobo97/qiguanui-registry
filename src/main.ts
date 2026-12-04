import { createApp } from "vue";
import App from "./App.vue";
import { applyTheme, initTheme } from "./lib/theme";
import "./styles/main.css";

/**
 * 上色必须在挂载前完成 —— 放到外壳的 onMounted 里会先画一帧亮色再翻成暗色，
 * 深色底上白闪一下很刺眼。
 *
 * 文档站与模板页共用同一份偏好（`qiguanui-theme`）：它们是同一个产品的两个面，
 * 从文档切到模板不该换一身皮。
 */
initTheme();
applyTheme();

createApp(App).mount("#app");
