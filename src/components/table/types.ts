export type TableDensity = "compact" | "default" | "comfortable";

/** 表格列配置。与 React 版的 columns 结构对齐，只是去掉单元格渲染函数。 */
export type TableColumn = {
  key: string;
  label: string;
  width?: string;
  align?: "left" | "right" | "center";
  sortable?: boolean;
  /** 自定义排序取值器（不传时按 `row[key]` 自动识别数字 / 日期 / 中文排序）。 */
  sortBy?: (row: Record<string, unknown>) => string | number;
  /** 固定列：true / "right" 固定右侧（操作列），"left" 固定左侧（编号/主名称列）。 */
  sticky?: boolean | "left" | "right";
  /** 默认隐藏该列（用户仍可在列设置中勾选显示）。 */
  hidden?: boolean;
  /** 锁定列：不允许隐藏（如多选列或操作列）。 */
  locked?: boolean;
  /** 拖拽调整列宽时的最小像素宽，默认 64。 */
  minWidth?: number;
};
