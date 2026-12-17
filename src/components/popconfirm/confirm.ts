import { reactive } from "vue";

/**
 * 命令式二次确认：`await confirm({ title, description, variant: "danger" })`
 *
 * 与 `toast` 同源设计：模块级响应式状态 + 根部挂载一次 `<ConfirmDialog />`，
 * 业务代码里直接 `if (await confirm.danger("确认删除？"))` 即可，无需手写布尔开关。
 */
export interface ConfirmOptions {
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "primary" | "danger";
  icon?: string;
}

interface ConfirmState {
  open: boolean;
  options: Required<Pick<ConfirmOptions, "title" | "confirmText" | "cancelText" | "variant">> &
    Pick<ConfirmOptions, "description" | "icon">;
  resolver: ((accepted: boolean) => void) | null;
}

const state = reactive<ConfirmState>({
  open: false,
  options: {
    title: "",
    description: undefined,
    confirmText: "确定",
    cancelText: "取消",
    variant: "primary",
    icon: "QiCircleWarning",
  },
  resolver: null,
});

export function useConfirmState() {
  return state;
}

export function resolveConfirm(accepted: boolean) {
  const resolve = state.resolver;
  state.resolver = null;
  state.open = false;
  resolve?.(accepted);
}

function openConfirm(input: string | ConfirmOptions): Promise<boolean> {
  if (state.resolver) state.resolver(false);

  const opts: ConfirmOptions = typeof input === "string" ? { title: input } : input;
  state.options = {
    title: opts.title,
    description: opts.description,
    confirmText: opts.confirmText ?? "确定",
    cancelText: opts.cancelText ?? "取消",
    variant: opts.variant ?? "primary",
    icon: opts.icon ?? "QiCircleWarning",
  };
  state.open = true;

  return new Promise<boolean>((resolve) => {
    state.resolver = resolve;
  });
}

export interface ConfirmFn {
  (input: string | ConfirmOptions): Promise<boolean>;
  danger: (title: string, description?: string, confirmText?: string) => Promise<boolean>;
}

export const confirm = openConfirm as ConfirmFn;

confirm.danger = (title, description, confirmText = "确认删除") =>
  openConfirm({ title, description, confirmText, variant: "danger" });
