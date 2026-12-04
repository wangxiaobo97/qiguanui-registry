/** 详情页头卡的数据形状。 */
export type DetailBadge = {
  label: string;
  color?: "lime" | "rose" | "yellow" | "cyan" | "blue" | "purple" | "neutral" | "gray" | "soft";
};

export type DetailStat = {
  label: string;
  /** 已经格式化好的值，卡不认识业务单位。 */
  value: string;
  /** 图标名，见 components/icon/icons.json。 */
  icon?: string;
};
