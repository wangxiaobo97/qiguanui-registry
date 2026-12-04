import { ref } from "vue";

/**
 * 全站外观开关。
 *
 * 亮/暗偏好整站共用一份：文档站侧栏底部和模板页侧栏底部是同一个开关的两种入口，
 * 各记一个 key 只会让人在两个页面之间来回看到忽明忽暗。
 *
 * 默认亮色，不跟随系统 —— 设计系统第一眼该给人看的是亮色那一版，暗色是它的
 * 第二形态，不是默认形态。
 *
 * 模板缩略图脚本截图前会把偏好重置成亮色：预览图需要一致的基准。
 */
const KEY = "qiguanui-theme";

export const isDark = ref(false);

function paint(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
}

export function initTheme() {
  try {
    isDark.value = window.localStorage.getItem(KEY) === "dark";
  } catch {
    /* 隐私模式下 localStorage 会抛异常，按亮色处理即可 */
  }
}

export function applyTheme() {
  paint(isDark.value);
}

export function toggleTheme() {
  isDark.value = !isDark.value;
  try {
    window.localStorage.setItem(KEY, isDark.value ? "dark" : "light");
  } catch {
    /* 存不了不影响本次切换 */
  }
  paint(isDark.value);
}
