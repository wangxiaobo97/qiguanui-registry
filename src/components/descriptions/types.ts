export interface DescriptionItem {
  /** 唯一标识，同时用作 #value-<key> 插槽名。 */
  key?: string;
  label: string;
  value?: string | number;
  /** 占几列（1–4），默认 1。 */
  span?: 1 | 2 | 3 | 4;
  /** 是否显示一键复制按钮（合同号、税号、银行账号等常用）。 */
  copyable?: boolean;
  /** 等宽数字/编码排版。 */
  mono?: boolean;
}
