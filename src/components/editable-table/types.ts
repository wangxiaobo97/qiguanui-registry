export interface EditableColumn {
  key: string;
  label: string;
  type?: "text" | "number" | "select" | "readonly";
  width?: string;
  align?: "left" | "right" | "center";
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
  /** readonly 列的展示格式化函数，如小计金额计算。 */
  format?: (row: Record<string, unknown>) => string;
}
