import { createApp } from "vue";
import App from "./App.vue";
import "./styles/main.css";

/**
 * 暗色只在文档站生效，且要在挂载前定下来 —— 放在 DocsShell 的 onMounted 里会先
 * 画一帧亮色再翻成暗色，深色底上白闪一下很刺眼。
 *
 * 模板页与台账页固定亮色（它们是逐像素对照设计稿的基准），所以这里只认 view=docs。
 */
const view = new URLSearchParams(window.location.search).get("view");
if (view === "docs" && localStorage.getItem("qiguanui-theme") === "dark") {
  document.documentElement.classList.add("dark");
}

createApp(App).mount("#app");
