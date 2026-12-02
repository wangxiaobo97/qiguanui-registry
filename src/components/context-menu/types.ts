/** 右键菜单的节点树：既是数据，也是 ContextMenuList 的递归输入。 */
export type MenuNode = {
  id?: string;
  label?: string;
  icon?: string;
  /** 行尾的快捷键提示，比如 ⌘C。 */
  shortcut?: string;
  /** danger 用于删除这类不可逆动作。 */
  variant?: "default" | "danger";
  disabled?: boolean;
  /** 在这一项之前画一条分隔线。 */
  separator?: boolean;
  /** separator 单独成行；label 是分组标题。 */
  type?: "item" | "separator" | "label";
  children?: MenuNode[];
};
