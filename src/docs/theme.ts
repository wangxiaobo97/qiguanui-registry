import { ref } from "vue";

/**
 * 文档站的外观开关。
 *
 * 只作用于文档站（DocsShell 挂载时加、卸载时撤）：模板页与客户台账是拿来
 * 逐像素对照设计稿的，必须固定亮色 —— 否则截图脚本会跟着上一次的选择变暗，
 * 缩略图与视觉验收就没有基准了。
 *
 * 选择存在 localStorage，下次进文档站还是上次那个。默认亮色，不跟随系统：
 * 一个设计系统文档站第一眼该给人看的是亮色那一版。
 */
const KEY = "qiguanui-theme";

export const isDark = ref(false);

function paint(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
}

export function initTheme() {
  isDark.value = localStorage.getItem(KEY) === "dark";
}

export function applyTheme() {
  paint(isDark.value);
}

export function clearTheme() {
  paint(false);
}

export function toggleTheme() {
  isDark.value = !isDark.value;
  localStorage.setItem(KEY, isDark.value ? "dark" : "light");
  paint(isDark.value);
}
