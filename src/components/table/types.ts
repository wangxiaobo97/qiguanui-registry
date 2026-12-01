/** 表格列配置。与 React 版的 columns 结构对齐，只是去掉单元格渲染函数。 */
export type TableColumn = {
  key: string;
  label: string;
  width?: string;
  align?: "left" | "right" | "center";
  sortable?: boolean;
  /** 固定在右侧（操作列）。 */
  sticky?: boolean;
};
