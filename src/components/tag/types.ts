/**
 * Tag 族的共享类型。
 *
 * 单独成文件是因为 `<script setup>` 里不能做 ES 导出 —— 把接口写在 SFC 里
 * 另一个文件就没法引用它。
 */

export type TagSize = "medium" | "small";
export type TagSelectionMode = "none" | "single" | "multiple";

export type TagColor =
  | "lime"
  | "rose"
  | "yellow"
  | "cyan"
  | "blue"
  | "purple"
  | "neutral"
  | "gray"
  | "soft";

/** TagGroup 通过 provide 交给 Tag 的上下文。 */
export interface TagGroupContext {
  readonly size: TagSize;
  readonly selectionMode: TagSelectionMode;
  readonly removable: boolean;
  selected: (id: string) => boolean;
  toggle: (id: string) => void;
  remove: (id: string) => void;
  /** 当前挂载的标签 id，用于方向键与空状态判断。 */
  order: string[];
  register: (id: string) => void;
  unregister: (id: string) => void;
  focusAt: (id: string, delta: number) => void;
}
