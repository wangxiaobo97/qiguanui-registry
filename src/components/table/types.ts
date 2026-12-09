/** 表格列配置。与 React 版的 columns 结构对齐，只是去掉单元格渲染函数。 */
export type TableColumn = {
  key: string;
  label: string;
  width?: string;
  align?: "left" | "right" | "center";
  sortable?: boolean;
  /** 固定列：true / "right" 固定右侧（操作列），"left" 固定左侧（编号/主名称列）。 */
  sticky?: boolean | "left" | "right";
};
