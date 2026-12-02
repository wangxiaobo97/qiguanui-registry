import { reactive } from "vue";

/**
 * Toast 的通知队列。
 *
 * 与 React 版同一套语义：一个模块级的队列 + 一个渲染器（Toaster），
 * 所以在任何地方 `toast.success("已保存")` 都能弹出来，不需要 prop 穿透。
 *
 * React 版用 useSyncExternalStore；Vue 这边用 reactive 数组，组件读它即自动
 * 追踪，省掉订阅层。
 *
 *   toast.success("已保存");
 *   toast.error("上传失败", { description: "文件超过 20MB。" });
 *   const id = toast("正在导出…", { duration: Infinity });
 *   toast.update(id, { title: "导出完成", status: "success", duration: 4000 });
 *   toast.dismiss(id);
 */

export type ToastId = string | number;
export type ToastStatus = "neutral" | "information" | "success" | "error";

export interface ToastAction {
  label: string;
  onClick?: () => void;
  variant?: "primary" | "secondary";
}

export interface ToastOptions {
  /** 复用同一个 id 会替换掉还在显示的那条。 */
  id?: ToastId;
  description?: string;
  status?: ToastStatus;
  /** 图标名，默认取状态图标。 */
  icon?: string;
  /** 消息下方的小按钮，点任意一个都会关掉这条。 */
  actions?: ToastAction[];
  /** 自动关闭的毫秒数；Infinity 表示一直留着。默认取 Toaster 的 5000。 */
  duration?: number;
  /** 是否显示关闭按钮，默认 true。 */
  dismissible?: boolean;
  /** 离场动画播完后调用。 */
  onDismiss?: () => void;
}

export interface ToastRecord extends ToastOptions {
  id: ToastId;
  title: string;
  dismissed: boolean;
}

const state = reactive<{ items: ToastRecord[] }>({ items: [] });
let nextId = 1;

/** 给 Toaster 用的只读队列。 */
export function useToastQueue() {
  return state;
}

function show(title: string, options: ToastOptions = {}): ToastId {
  const id = options.id ?? nextId++;
  const record: ToastRecord = { ...options, id, title, dismissed: false };
  const index = state.items.findIndex((item) => item.id === id);

  if (index >= 0) state.items[index] = record;
  else state.items.push(record);

  return id;
}

/** 真正把一条从队列里删掉（离场动画放完之后）。 */
export function removeToast(id: ToastId) {
  const index = state.items.findIndex((item) => item.id === id);
  if (index < 0) return;
  const [record] = state.items.splice(index, 1);
  record?.onDismiss?.();
}

/** 标记为离场：卡片消失由 TransitionGroup 播完，再走 removeToast。 */
export function dismissToast(id?: ToastId) {
  for (const item of state.items) {
    if (id === undefined || item.id === id) item.dismissed = true;
  }
}

export interface ToastFn {
  (title: string, options?: ToastOptions): ToastId;
  success: (title: string, options?: Omit<ToastOptions, "status">) => ToastId;
  error: (title: string, options?: Omit<ToastOptions, "status">) => ToastId;
  info: (title: string, options?: Omit<ToastOptions, "status">) => ToastId;
  update: (id: ToastId, options: ToastOptions & { title?: string }) => void;
  dismiss: (id?: ToastId) => void;
}

function showToast(title: string, options?: ToastOptions) {
  return show(title, options);
}

export const toast = showToast as ToastFn;

toast.success = (title, options) => show(title, { ...options, status: "success" });
toast.error = (title, options) => show(title, { ...options, status: "error" });
toast.info = (title, options) => show(title, { ...options, status: "information" });

/** 改一条还在显示的 toast；给新的 duration 会重新开始倒计时。 */
toast.update = (id, options) => {
  const current = state.items.find((item) => item.id === id && !item.dismissed);
  if (!current) return;
  const { title = current.title, ...rest } = options;
  show(title, { ...current, ...rest, id });
};

toast.dismiss = (id) => dismissToast(id);
