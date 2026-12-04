/** 通知中心的一条。 */
export type NotificationItem = {
  id: string;
  title: string;
  /** 列表里显示两行，详情由使用方的 `#detail` 插槽渲染。 */
  body?: string;
  /** 相对时间文案，如「2 分钟前」。组件不解析时间戳。 */
  time: string;
  unread?: boolean;
  /** 来源标签，如「规则引擎」。 */
  tag?: string;
  tagColor?: "lime" | "rose" | "yellow" | "cyan" | "blue" | "purple" | "neutral" | "gray" | "soft";
};
