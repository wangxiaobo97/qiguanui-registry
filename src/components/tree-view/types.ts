/** 树的一行：id 唯一且稳定，children 递归。 */
export type TreeNode = {
  id: string;
  label: string;
  /** 叶子默认文件图标，分支默认文件夹图标；传 null 不显示。 */
  icon?: string | null;
  /** 展开时替换的图标，比如打开的文件夹。 */
  expandedIcon?: string;
  /** 行尾的浅色附注，比如大小或数量。 */
  trailing?: string;
  disabled?: boolean;
  children?: TreeNode[];
};
